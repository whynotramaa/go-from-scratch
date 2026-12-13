"use client";

import { useSyncExternalStore } from "react";

/** Reading and exercise progress, kept in localStorage. */
export type Progress = {
  read: Record<string, number>; // slug -> timestamp finished
  passed: Record<string, number>; // exercise id -> timestamp passed
  drafts: Record<string, string>; // exercise id -> editor contents
};

const KEY = "ggu:progress:v1";
const EMPTY: Progress = { read: {}, passed: {}, drafts: {} };
const listeners = new Set<() => void>();
let state: Progress | null = null;

function load(): Progress {
  if (state) return state;
  if (typeof window === "undefined") return EMPTY;
  try {
    state = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    state = { ...EMPTY };
  }
  return state!;
}

function save(next: Progress) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: progress just won't persist */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

export function markRead(slug: string) {
  const p = load();
  if (p.read[slug]) return;
  save({ ...p, read: { ...p.read, [slug]: Date.now() } });
}

export function markPassed(id: string) {
  const p = load();
  if (p.passed[id]) return;
  save({ ...p, passed: { ...p.passed, [id]: Date.now() } });
  window.dispatchEvent(new CustomEvent("ggu:pass", { detail: id }));
}

export function saveDraft(id: string, code: string) {
  const p = load();
  save({ ...p, drafts: { ...p.drafts, [id]: code } });
}

export function passedIn(p: Progress, slug: string) {
  return Object.keys(p.passed).filter((id) => id.startsWith(slug + "/")).length;
}
