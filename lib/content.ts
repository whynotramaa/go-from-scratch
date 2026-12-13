import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import YAML from "yaml";

const ROOT = process.cwd();
const CHAPTER_DIR = path.join(ROOT, "content", "chapters");

export const GO_VERSION = "go1.27.5";

export const PARTS = [
  { id: "I", name: "Foundations", chapters: [1, 2, 3] },
  { id: "II", name: "Data and memory", chapters: [4, 5, 6] },
  { id: "III", name: "Abstraction", chapters: [7, 8, 9] },
  { id: "IV", name: "Concurrency", chapters: [10, 11] },
  { id: "V", name: "Craft", chapters: [12, 13, 14, 15] },
  { id: "VI", name: "Under the hood", chapters: [16, 17, 18] },
  { id: "VII", name: "Judgement", chapters: [19] },
] as const;

export type ChapterMeta = {
  slug: string;
  number: number;
  title: string;
  short: string;
  hook: string;
  accent: string;
  readTime: number;
  outcomes: string[];
  part: { id: string; name: string };
  sections: { id: string; title: string }[];
  exerciseCount: number;
};

export type Chapter = ChapterMeta & { body: string };

import { pad } from "./format";
export { pad };

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function partFor(n: number) {
  const p = PARTS.find((p) => (p.chapters as readonly number[]).includes(n))!;
  return { id: p.id, name: p.name };
}

function readChapterFile(file: string): Chapter {
  const raw = fs.readFileSync(path.join(CHAPTER_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.replace(/\.mdx$/, "");
  const sections = [...content.matchAll(/^## (.+)$/gm)].map((m) => ({
    id: slugify(m[1]),
    title: m[1].replace(/`/g, ""),
  }));
  return {
    slug,
    number: data.number,
    title: data.title,
    short: data.short ?? data.title,
    hook: data.hook,
    accent: data.accent,
    readTime: data.readTime,
    outcomes: data.outcomes ?? [],
    part: partFor(data.number),
    sections,
    exerciseCount: loadExercises(slug).length,
    body: content,
  };
}

let cache: Chapter[] | null = null;

export function allChapters(): Chapter[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files = fs
    .readdirSync(CHAPTER_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .sort();
  cache = files.map(readChapterFile).sort((a, b) => a.number - b.number);
  return cache;
}

export function chapterMetas(): ChapterMeta[] {
  return allChapters().map(({ body: _body, ...meta }) => meta);
}

export function getChapter(slug: string) {
  return allChapters().find((c) => c.slug === slug) ?? null;
}

/* ---------- exercises ---------- */

export type Exercise =
  | {
      kind: "predict";
      id: string;
      title: string;
      prompt: string;
      code: string;
      choices?: string[];
      answer: string;
      explanation: string;
      trap?: string;
      hints: string[];
    }
  | {
      kind: "fix" | "build";
      id: string;
      title: string;
      prompt: string;
      starter: string;
      tests: string;
      solution: string;
      explanation: string;
      race?: boolean;
      hints: string[];
    }
  | {
      kind: "recall";
      id: string;
      title: string;
      from: number;
      prompt: string;
      choices: string[];
      answer: number;
      explanation: string;
      hints: string[];
    };

const ORDER = { predict: 0, fix: 1, build: 2, recall: 3 } as const;

export function loadExercises(slug: string): Exercise[] {
  const dir = path.join(CHAPTER_DIR, slug, "exercises");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".yaml"))
    .sort()
    .map((f) => {
      const data = YAML.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      return {
        hints: [],
        ...data,
        id: `${slug}/${f.replace(/\.yaml$/, "")}`,
      } as Exercise;
    })
    .sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
}

/* ---------- glossary ---------- */

export type GlossaryEntry = { id: string; term: string; chapter: number; definition: string };

export function glossary(): GlossaryEntry[] {
  const file = path.join(ROOT, "content", "glossary.yaml");
  if (!fs.existsSync(file)) return [];
  const data = YAML.parse(fs.readFileSync(file, "utf8")) as Omit<GlossaryEntry, "id">[] &
    Record<string, unknown>;
  return Object.entries(data).map(([id, v]) => ({ id, ...(v as Omit<GlossaryEntry, "id">) }));
}

/* ---------- art ---------- */

export function artPath(n: number, crop: "tall" | "wide") {
  const rel = `/art/ch${pad(n)}-${crop}.webp`;
  return fs.existsSync(path.join(ROOT, "public", rel)) ? rel : null;
}

export function fontAvailable(file: string) {
  return fs.existsSync(path.join(ROOT, "public", "fonts", file));
}
