"use client";

export type TestCase = { name: string; pass: boolean; output: string; elapsed: number };
export type RunResult = {
  exitCode: number;
  stdout: string;
  stderr: string;
  tests: TestCase[];
  durationMs: number;
  timedOut: boolean;
  truncated: boolean;
  buildFailed: boolean;
};

export const RUNNER_URL = process.env.NEXT_PUBLIC_RUNNER_URL ?? "http://localhost:8088";

export class RunnerOffline extends Error {}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${RUNNER_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new RunnerOffline("The Go runner isn't reachable.");
  }
  if (res.status === 429) throw new Error("Slow down a little: too many runs in a short time. Try again in a few seconds.");
  if (!res.ok) throw new Error((await res.text()) || `Runner error ${res.status}`);
  return res.json();
}

export function runTests(source: string, tests: string, race = false) {
  return post<RunResult>("/v1/run", {
    mode: "test",
    race,
    files: { "kata.go": source, "kata_test.go": tests },
  });
}

export function runProgram(source: string) {
  return post<RunResult>("/v1/run", { mode: "run", files: { "main.go": source } });
}

export function gofmt(source: string) {
  return post<{ formatted?: string; error?: string }>("/v1/fmt", { source });
}
