# Go, Ground Up

An interactive book for learning Go, written for people who already think in
JavaScript or Python. It has 19 chapters, from the toolchain down to the
scheduler, with interactive diagrams and a playground of exercises at the end
of every chapter.

Every code sample in the book compiles, and every output shown is the real
output from Go 1.27.5. A script checks this (see [Verifying the book](#verifying-the-book)).

```
content/chapters/NN-slug.mdx          the chapter text
content/chapters/NN-slug/exercises/   predict, fix, build and recall exercises (YAML)
content/glossary.yaml                 terms linked from the text
components/diagrams/                  interactive SVG diagrams
components/playground/                the exercise playground (CodeMirror)
runner/                               the sandboxed Go runner behind "Run tests"
scripts/verify-go.ts                  compiles and runs every sample and exercise
```

## Running the site

You need [Bun](https://bun.sh).

```bash
bun install
bun run dev          # http://localhost:3000
bun run build        # production build
bun run lint         # type check
```

Reading works with no other setup. The **Run tests** buttons in the
playground need the Go runner.

## The Go runner

The runner is a small Go service that compiles and runs exercise code in a
throwaway, network-less Docker container for each request. Details, limits
and the API are in [runner/README.md](runner/README.md).

```bash
docker build -t ggu-sandbox:go1.27.5 runner/sandbox
cd runner && go run . -addr :8088 -origins http://localhost:3000
```

or with Docker Compose:

```bash
docker compose build sandbox && docker compose up runner
```

The site looks for the runner at `http://localhost:8088`. To point it
somewhere else, set `NEXT_PUBLIC_RUNNER_URL` when building:

```bash
NEXT_PUBLIC_RUNNER_URL=https://runner.example.com bun run build
```

If the runner can't be reached, the playground says so and everything else
still works: predict and recall exercises are checked in the browser.

## Deploying to GitHub Pages

`.github/workflows/pages.yml` builds a static export and publishes it on
every push. Setting `GITHUB_PAGES=true` switches `next.config.ts` to
`output: "export"` with the `/go-from-scratch` base path.

To turn it on once: in the repository, open **Settings → Pages**, set
**Source** to **GitHub Actions**, then re-run the workflow from the
**Actions** tab. A static host can't run Go, so on Pages the playground
shows the runner as offline unless `NEXT_PUBLIC_RUNNER_URL` points at a
runner you host.

To try the static export locally:

```bash
GITHUB_PAGES=true bun run build    # writes out/
```

## Verifying the book

```bash
bun run verify:go          # every chapter
bun run verify:go 07       # chapters whose file name starts with 07
```

It needs Go 1.27.5 (it runs with `GOTOOLCHAIN=go1.27.5`, so any recent `go`
will download it). For every chapter it:

- runs each ` ```go run ` block and compares its output with the
  ` ```output ` block after it, exactly
- runs `go vet` on ` ```go build ` blocks, and `gofmt` on everything not
  marked `nofmt`
- runs ` ```go test ` blocks against the source file before them (or the one
  named with `with=file.go`), normalising timings and benchmark counts
- runs every exercise's tests against its starter (which must fail) and its
  solution (which must pass), with `-race` where the exercise asks
- runs predict exercises and checks the answer is the real output and is one
  of the choices

Fence flags: `run`, `build`, `test`, `nofmt`, `fails` (non-zero exit
expected), `stderr` (compare combined output), `race`, `args=a,b`,
`with=file.go`. A predict exercise with `verify: false` is checked only for
having its answer among the choices.

## Art and icons

Every chapter has a print: a two-ink halftone of the scene the chapter opens
with, generated as SVG by `scripts/gen-art.ts` into `public/art/`. Edit a
scene there and run `bun scripts/gen-art.ts`.

Icons are Rune Icons in the duotone style, recoloured to follow the theme.
`scripts/gen-icons.ts` extracts the ones the site uses into
`components/icons.generated.ts`.

## Writing rules

- Plain English, short sentences, a concrete picture before the abstraction.
- No em dashes.
- Every claim about output is backed by a run on the pinned Go version.
- Icons come from Rune Icons (duotone), and never a sparkles icon. Diagrams are accessible: each has a text
  description and keyboard controls, and motion respects
  `prefers-reduced-motion`.
