package main

import (
	"archive/tar"
	"bufio"
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

const goVersion = "go1.27.5"

// Wall-clock budget for one request, compile included. The program or test
// binary itself gets a shorter limit inside the sandbox.
const runBudget = 25 * time.Second

type executor interface {
	run(ctx context.Context, req runRequest) (runResult, error)
}

/* ------------------------------------------------------------------ */
/* Docker: one locked-down container per run                           */
/* ------------------------------------------------------------------ */

type dockerExecutor struct{ image string }

func (d *dockerExecutor) run(ctx context.Context, req runRequest) (runResult, error) {
	ctx, cancel := context.WithTimeout(ctx, runBudget)
	defer cancel()

	var archive bytes.Buffer
	if err := writeTar(&archive, req.Files); err != nil {
		return runResult{}, err
	}

	name := "ggu-run-" + randomID()
	race := "0"
	if req.Race {
		race = "1"
	}
	args := []string{
		"run", "--rm", "-i",
		"--name", name,
		"--network", "none",
		"--read-only",
		"--tmpfs", "/tmp:rw,exec,nosuid,nodev,size=768m",
		"--memory", "768m", "--memory-swap", "768m",
		"--cpus", "1",
		"--pids-limit", "256",
		"--ulimit", "nofile=256:256",
		"--ulimit", "fsize=67108864",
		"--cap-drop", "ALL",
		"--security-opt", "no-new-privileges",
		"--user", "65534:65534",
		"--stop-timeout", "1",
		d.image, "sandbox-run", req.Mode, race,
	}
	cmd := exec.Command("docker", args...)
	cmd.Stdin = &archive
	stdout := newCapped(maxOutput * 4) // -json test output is verbose; trimmed later
	stderr := newCapped(maxOutput)
	// Past the output cap there's nothing more worth waiting for.
	overflow := func() { go exec.Command("docker", "kill", name).Run() }
	stdout.onOverflow, stderr.onOverflow = overflow, overflow
	cmd.Stdout, cmd.Stderr = stdout, stderr
	if err := cmd.Start(); err != nil {
		return runResult{}, fmt.Errorf("docker run: %w", err)
	}
	done := make(chan error, 1)
	go func() { done <- cmd.Wait() }()

	var timedOut bool
	select {
	case err := <-done:
		_ = err
	case <-ctx.Done():
		timedOut = true
		_ = exec.Command("docker", "kill", name).Run()
		<-done
	}
	return collect(req.Mode, cmd.ProcessState.ExitCode(), timedOut, stdout, stderr), nil
}

/* ------------------------------------------------------------------ */
/* Local: same protocol, no isolation. For development only.           */
/* ------------------------------------------------------------------ */

type localExecutor struct{}

func (localExecutor) run(ctx context.Context, req runRequest) (runResult, error) {
	ctx, cancel := context.WithTimeout(ctx, runBudget)
	defer cancel()
	dir, err := os.MkdirTemp("", "ggu-local-")
	if err != nil {
		return runResult{}, err
	}
	defer os.RemoveAll(dir)
	for name, src := range req.Files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(src), 0o600); err != nil {
			return runResult{}, err
		}
	}
	gomod := "module play\n\ngo 1.27\n"
	if err := os.WriteFile(filepath.Join(dir, "go.mod"), []byte(gomod), 0o600); err != nil {
		return runResult{}, err
	}

	stdout, stderr := newCapped(maxOutput*4), newCapped(maxOutput)
	var cmd *exec.Cmd
	if req.Mode == "test" {
		args := []string{"test", "-json", "-count=1", "-timeout=10s"}
		if req.Race {
			args = append(args, "-race")
		}
		cmd = exec.CommandContext(ctx, "go", append(args, ".")...)
	} else {
		build := exec.CommandContext(ctx, "go", "build", "-o", filepath.Join(dir, "prog"), ".")
		build.Dir = dir
		build.Stderr = stderr
		if err := build.Run(); err != nil {
			r := collect(req.Mode, 100, ctx.Err() != nil, stdout, stderr)
			return r, nil
		}
		cmd = exec.CommandContext(ctx, filepath.Join(dir, "prog"))
	}
	cmd.Dir = dir
	cmd.Env = append(os.Environ(), "GOFLAGS=-mod=mod")
	cmd.Stdout, cmd.Stderr = stdout, stderr
	_ = cmd.Run()
	code := -1
	if cmd.ProcessState != nil {
		code = cmd.ProcessState.ExitCode()
	}
	return collect(req.Mode, code, ctx.Err() != nil, stdout, stderr), nil
}

/* ------------------------------------------------------------------ */
/* Turning raw output into a result                                     */
/* ------------------------------------------------------------------ */

// Exit code the sandbox script uses to say "compilation failed".
const buildFailedCode = 100

type testEvent struct {
	Action  string
	Package string
	Test    string
	Output  string
	Elapsed float64
}

func collect(mode string, code int, timedOut bool, stdout, stderr *capped) runResult {
	truncated := stdout.truncated || stderr.truncated
	// 137 is SIGKILL: the in-sandbox timeout, or our kill after the output cap.
	res := runResult{ExitCode: code, TimedOut: timedOut || (code == 137 && !truncated), Truncated: truncated}
	if mode == "run" {
		res.Stdout = trim(stdout.String())
		res.Stderr = trim(stderr.String())
		if code == buildFailedCode {
			res.BuildFailed = true
			res.ExitCode = 1
		}
		return res
	}

	// go test -json: rebuild per-test results and a readable transcript.
	outputs := map[string]*strings.Builder{}
	results := map[string]*testCase{}
	var order []string
	var transcript strings.Builder
	sc := bufio.NewScanner(strings.NewReader(stdout.String()))
	sc.Buffer(make([]byte, 1<<20), 1<<20)
	for sc.Scan() {
		var ev testEvent
		if err := json.Unmarshal(sc.Bytes(), &ev); err != nil {
			transcript.WriteString(sc.Text() + "\n")
			continue
		}
		switch ev.Action {
		case "build-output":
			res.BuildFailed = true
			transcript.WriteString(ev.Output)
		case "build-fail":
			res.BuildFailed = true
		case "output":
			if ev.Test != "" {
				if outputs[ev.Test] == nil {
					outputs[ev.Test] = &strings.Builder{}
				}
				if !strings.HasPrefix(strings.TrimSpace(ev.Output), "=== ") && !strings.HasPrefix(strings.TrimSpace(ev.Output), "--- ") {
					outputs[ev.Test].WriteString(ev.Output)
				}
			} else if !strings.HasPrefix(ev.Output, "ok ") && !strings.HasPrefix(ev.Output, "FAIL\t") && ev.Output != "PASS\n" && ev.Output != "FAIL\n" {
				transcript.WriteString(ev.Output)
			}
		case "pass", "fail":
			if ev.Test == "" {
				continue
			}
			if _, ok := results[ev.Test]; !ok {
				order = append(order, ev.Test)
			}
			results[ev.Test] = &testCase{Name: ev.Test, Pass: ev.Action == "pass", Elapsed: ev.Elapsed}
		}
	}
	// Parents first, then subtests, in the order they finished.
	sort.SliceStable(order, func(i, j int) bool {
		return strings.Count(order[i], "/") < strings.Count(order[j], "/") && strings.HasPrefix(order[j], order[i]+"/")
	})
	for _, name := range order {
		tc := results[name]
		if b := outputs[name]; b != nil {
			tc.Output = trim(b.String())
		}
		res.Tests = append(res.Tests, *tc)
	}
	res.Stdout = trim(transcript.String())
	res.Stderr = trim(stderr.String())
	if res.BuildFailed && res.ExitCode == 0 {
		res.ExitCode = 1
	}
	return res
}

func trim(s string) string {
	if len(s) > maxOutput {
		return s[:maxOutput]
	}
	return s
}

func writeTar(w io.Writer, files map[string]string) error {
	tw := tar.NewWriter(w)
	names := make([]string, 0, len(files))
	for n := range files {
		names = append(names, n)
	}
	sort.Strings(names)
	for _, n := range names {
		body := []byte(files[n])
		if err := tw.WriteHeader(&tar.Header{Name: n, Mode: 0o644, Size: int64(len(body)), ModTime: time.Unix(0, 0)}); err != nil {
			return err
		}
		if _, err := tw.Write(body); err != nil {
			return err
		}
	}
	return tw.Close()
}

func randomID() string {
	b := make([]byte, 8)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

// capped is an io.Writer that keeps at most limit bytes and silently drops
// the rest, so a program printing forever can't exhaust the runner's memory.
type capped struct {
	mu         sync.Mutex
	buf        bytes.Buffer
	limit      int
	truncated  bool
	onOverflow func()
}

func newCapped(limit int) *capped { return &capped{limit: limit} }

func (c *capped) Write(p []byte) (int, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	room := c.limit - c.buf.Len()
	if len(p) > room {
		if room > 0 {
			c.buf.Write(p[:room])
		}
		if !c.truncated && c.onOverflow != nil {
			c.onOverflow()
		}
		c.truncated = true
		return len(p), nil
	}
	return c.buf.Write(p)
}

func (c *capped) String() string {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.buf.String()
}
