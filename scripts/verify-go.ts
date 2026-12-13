/**
 * Verifies every runnable snippet in the book against the pinned Go version.
 *
 *  - ```go run``` blocks in chapter MDX must compile, run, and print exactly
 *    the ```output``` block that follows them.
 *  - ```go build``` blocks must compile.
 *  - Every full Go file must already be gofmt-clean.
 *  - Predict exercises must print exactly their stated answer.
 *  - Fix and Build exercises: the starter must fail its tests, the solution
 *    must pass them (with -race where the exercise asks for it).
 *
 * Usage: bun scripts/verify-go.ts [chapter-prefix]
 */
import { readdirSync, readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import matter from "gray-matter";
import YAML from "yaml";

const GO = "go1.27.5";
const ROOT = join(import.meta.dir, "..");
const CH = join(ROOT, "content", "chapters");
const filter = process.argv[2] ?? "";
const env = { ...process.env, GOTOOLCHAIN: GO, GOFLAGS: "-mod=mod", CGO_ENABLED: process.env.CGO_ENABLED ?? "1" };

const ANN = /\s*\/\/ \[!ann\].*$/;
const NOTATION = /\s*\/\/ \[!code [^\]]+\]/g;
const clean = (s: string) => s.split("\n").map((l) => l.replace(ANN, "").replace(NOTATION, "")).join("\n");
const norm = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trim();

let failures = 0;
let checks = 0;

function fail(where: string, msg: string) {
  failures++;
  console.log(`\x1b[31m✗\x1b[0m ${where}\n${msg.split("\n").map((l) => "    " + l).join("\n")}`);
}

function sh(cmd: string, args: string[], cwd: string, timeout = 120_000) {
  const r = spawnSync(cmd, args, { cwd, env, encoding: "utf8", timeout });
  return { code: r.status ?? -1, out: (r.stdout ?? "") + (r.stderr ?? ""), stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function workspace(files: Record<string, string>, mod = "play") {
  const dir = mkdtempSync(join(tmpdir(), "ggu-"));
  writeFileSync(join(dir, "go.mod"), `module ${mod}\n\ngo 1.27\n`);
  for (const [name, src] of Object.entries(files)) {
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), src);
  }
  return dir;
}

function gofmtCheck(where: string, src: string) {
  if (!/^package \w+/m.test(src)) return;
  const dir = workspace({ "x.go": src });
  const r = sh("gofmt", ["-l", "x.go"], dir);
  const gf = r.code === 0 ? r : sh("go", ["fmt", "./..."], dir);
  if (gf.stdout.trim()) fail(where, "not gofmt-clean:\n" + sh("gofmt", ["-d", "x.go"], dir).stdout);
  rmSync(dir, { recursive: true, force: true });
}

const chapters = readdirSync(CH).filter((f) => f.endsWith(".mdx") && f.startsWith(filter)).sort();

for (const file of chapters) {
  const slug = file.replace(/\.mdx$/, "");
  const { content } = matter(readFileSync(join(CH, file), "utf8"));
  const fence = /```(\w+)([^\n]*)\n([\s\S]*?)```(?:\s*\n```output\n([\s\S]*?)```)?/g;
  let m: RegExpExecArray | null;
  let n = 0;
  let prev: { name: string; src: string } | null = null;
  const seen: Record<string, string> = {};
  while ((m = fence.exec(content))) {
    const [, lang, meta, body, output] = m;
    if (lang !== "go") continue;
    n++;
    const where = `${slug} block ${n}${/title="([^"]+)"/.exec(meta)?.[1] ? ` (${/title="([^"]+)"/.exec(meta)![1]})` : ""}`;
    const src = clean(body);
    const flags = meta.split(/\s+/);
    const title = /title="([^"]+)"/.exec(meta)?.[1] ?? "main.go";
    if (!flags.includes("nofmt")) gofmtCheck(where, src);
    if (flags.includes("test")) {
      checks++;
      const files: Record<string, string> = { [title]: src };
      const withName = flags.find((f) => f.startsWith("with="))?.slice(5);
      if (withName && seen[withName]) files[withName] = seen[withName];
      else if (prev) files[prev.name] = prev.src;
      const dir = workspace(files);
      const extra = flags.find((f) => f.startsWith("args="))?.slice(5).split(",") ?? ["-v"];
      const r = sh("go", ["test", "-count=1", "-timeout=60s", ...extra, "."], dir);
      if (r.code !== 0 && !flags.includes("fails")) fail(where, `go test exit ${r.code}\n${r.out}`);
      else if (output !== undefined) {
        const t = (s: string) => norm(s).replace(/^cpu: .*$/m, "cpu: X").replace(/\d+(\.\d+)?(ns|µs|ms|s)\b/g, "T").replace(/^(Benchmark[^\s-]+)(-\d+)?\s+\d+/gm, "$1 N").replace(/\d+(\.\d+)? ns\/op/g, "T ns/op").replace(/(\d+) B\/op/g, (_m, n: string) => `${Number(Number(n).toPrecision(3))} B/op`).replace(/[ \t]+/g, " ");
        if (t(r.out) !== t(output)) fail(where, `test output mismatch\n--- want\n${output}--- got\n${r.out}`);
      }
      rmSync(dir, { recursive: true, force: true });
    }
    seen[title] = src;
    if (!title.endsWith("_test.go")) prev = { name: title, src };
    if (flags.includes("run")) {
      checks++;
      const dir = workspace({ "main.go": src });
      const r = sh("go", ["run", ...(flags.includes("race") ? ["-race"] : []), "."], dir);
      const expectFail = flags.includes("fails");
      if (!expectFail && r.code !== 0 && !flags.includes("exit")) fail(where, `exit ${r.code}\n${r.out}`);
      else if (output !== undefined) {
        const got = flags.includes("stderr") ? r.out : r.stdout;
        if (norm(got) !== norm(output)) fail(where, `output mismatch\n--- want\n${output}--- got\n${got}`);
      }
      rmSync(dir, { recursive: true, force: true });
    } else if (flags.includes("build")) {
      checks++;
      const dir = workspace({ "x.go": src });
      const r = sh("go", ["vet", "."], dir);
      if (r.code !== 0) fail(where, r.out);
      rmSync(dir, { recursive: true, force: true });
    }
  }

  const exDir = join(CH, slug, "exercises");
  if (!existsSync(exDir)) continue;
  for (const f of readdirSync(exDir).filter((f) => f.endsWith(".yaml")).sort()) {
    const where = `${slug}/${f}`;
    const ex = YAML.parse(readFileSync(join(exDir, f), "utf8"));
    if (ex.kind === "predict") {
      if (ex.choices && !ex.choices.some((c: string) => norm(c) === norm(ex.answer))) fail(where, "predict answer is not one of the choices");
      if (ex.verify === false) continue;
      checks++;
      gofmtCheck(where, ex.code);
      const dir = workspace({ "main.go": ex.code });
      const r = sh("go", ["run", "."], dir);
      const got = ex.stream === "all" ? r.out : r.stdout;
      if (norm(got) !== norm(ex.answer)) fail(where, `predict answer mismatch\n--- want\n${ex.answer}--- got\n${r.out}`);
      if (ex.choices && !ex.choices.map(norm).includes(norm(ex.answer))) fail(where, "answer is not one of the choices");
      rmSync(dir, { recursive: true, force: true });
    } else if (ex.kind === "fix" || ex.kind === "build") {
      checks++;
      for (const [k, v] of [["starter", ex.starter], ["solution", ex.solution], ["tests", ex.tests]] as const) {
        if (k !== "starter") gofmtCheck(`${where} ${k}`, v);
      }
      const args = ["test", ...(ex.race ? ["-race"] : []), "-count=1", "-timeout=20s", "."];
      const s = workspace({ "kata.go": ex.starter, "kata_test.go": ex.tests });
      const rs = sh("go", args, s);
      if (rs.code === 0) fail(where, "starter already passes the tests");
      rmSync(s, { recursive: true, force: true });
      const d = workspace({ "kata.go": ex.solution, "kata_test.go": ex.tests });
      const rd = sh("go", args, d);
      if (rd.code !== 0) fail(where, `solution fails\n${rd.out}`);
      rmSync(d, { recursive: true, force: true });
    } else if (ex.kind === "recall") {
      if (typeof ex.answer !== "number" || !ex.choices?.[ex.answer]) fail(where, "recall answer index out of range");
    }
    for (const field of ["prompt", "explanation", "trap"]) {
      if (typeof ex[field] === "string" && ex[field].includes("—")) fail(where, `${field} contains an em dash`);
    }
  }
  if (content.includes("—")) fail(slug, "chapter contains an em dash");
}

console.log(`\n${checks} checks, ${failures ? `\x1b[31m${failures} failed\x1b[0m` : "\x1b[32mall passed\x1b[0m"} on ${GO}`);
process.exit(failures ? 1 : 0);
