# Go runner

The service behind the book's playground. It compiles and runs untrusted Go
code, one throwaway container per request, and reports structured results.

```
browser ──POST /v1/run──▶ runner (this binary) ──docker run──▶ sandbox container
                              │                                  go test -json / go build + run
                              └── rate limit, concurrency cap, output cap, wall-clock kill
```

## Run it

```bash
# 1. Build the sandbox image (pinned to go1.27.5, warm build cache inside)
docker build -t ggu-sandbox:go1.27.5 runner/sandbox
#    behind a TLS-intercepting proxy, add: --secret id=ca,src=/path/to/ca.crt

# 2. Start the API
cd runner && go run . -addr :8088 -origins http://localhost:3000
#    or: docker compose up runner   (mounts the Docker socket)

# 3. Point the site at it
NEXT_PUBLIC_RUNNER_URL=http://localhost:8088 bun run dev
```

For quick local hacking without Docker there is `-sandbox=local`. It runs
code directly on your machine with no isolation at all. Never expose it.

## API

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| POST | `/v1/run` | `{"mode":"run"\|"test","race":bool,"files":{"kata.go":"…"}}` | `exitCode, stdout, stderr, tests[], durationMs, timedOut, truncated, buildFailed` |
| POST | `/v1/fmt` | `{"source":"…"}` | `{"formatted":"…"}` or `{"error":"…"}` |
| GET | `/v1/version` | | `{"go":"go1.27.5"}` |
| GET | `/healthz` | | `ok` |

Files must match `^[a-z][a-z0-9_]{0,40}\.go$`, at most 8 per request, 64 KB
per body. `mode: "test"` runs `go test -json` and returns one entry per test
and subtest. The only third-party module available is `golang.org/x/sync`.

## The sandbox

Every run gets a fresh container that is removed when it exits.

| Limit | Value | How |
| --- | --- | --- |
| Network | none | `--network none` |
| Filesystem | read-only root, 768 MB tmpfs at `/tmp` | `--read-only`, `--tmpfs` |
| User | nobody (65534), no capabilities, no privilege escalation | `--user`, `--cap-drop ALL`, `no-new-privileges` |
| CPU | 1 core | `--cpus 1` |
| Memory | 768 MB, no swap | `--memory`, `--memory-swap` |
| Processes | 256 | `--pids-limit` |
| Open files / file size | 256 / 64 MB | `--ulimit` |
| Program run time | 10 s (`go test -timeout` 10 s) | `timeout -s KILL` inside |
| Whole request | 25 s, compile included | `docker kill` from the runner |
| Output | 64 KB per stream; container killed on overflow | capped writer |

The runner also enforces:

- **Rate limit**: 20 runs per minute per client IP (token bucket, `-rate`).
  Behind a reverse proxy, have the proxy set `X-Real-IP`.
- **Concurrency**: at most `-concurrency` runs at once (default: CPU count);
  extra requests wait up to 10 s, then get 503.
- **CORS**: only the origins in `-origins`.

`gofmt` runs in-process with `go/format`, which only parses and prints and
never executes code.

### Why the warm cache is copied

Compiling `fmt`, `net/http` and friends from scratch takes several seconds, and
again with `-race`. The image ships a build cache with them precompiled. Go's
cache must be writable, and sharing one writable cache between users would let
one run poison another's build, so each run copies the image's cache into its
own tmpfs. That costs a few hundred milliseconds. A typical test run finishes
in under a second.

## Threat model, honestly

Containers share the host kernel. This setup stops network access, fork bombs,
disk filling, memory exhaustion and runaway CPU. It does not defend against a
kernel exploit. For a public deployment, run the sandbox under gVisor
(`--runtime=runsc`) or inside a microVM such as Firecracker, and put the
runner on a host with nothing else on it. Mounting the Docker socket into the
runner container gives it control of the Docker daemon; the runner never
passes user input to Docker as anything but the stdin archive, but treat
that host as dedicated anyway.
