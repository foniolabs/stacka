import { useSyncExternalStore } from "react";
import type { QuestionId } from "./sandbox/questions";

/** What this visitor has done so far. Kept only in their own browser. */
export type Progress = {
  /** Whether the first guess on each question was right. */
  guesses: Partial<Record<QuestionId, boolean>>;
  /** Best finished game of "Run the fund". */
  best?: { earned: number; trust: number };
};

const KEY = "stacka-playground";
const EMPTY: Progress = { guesses: {} };
const listeners = new Set<() => void>();
let cached: Progress | null = null;

const read = (): Progress => {
  if (cached) return cached;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cached = saved && typeof saved.guesses === "object" && saved.guesses ? (saved as Progress) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
};
const write = (next: Progress) => {
  cached = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private window: keep it for this visit */ }
  listeners.forEach((l) => l());
};

export const recordGuess = (id: QuestionId, right: boolean) => {
  const p = read();
  if (p.guesses[id] === undefined) write({ ...p, guesses: { ...p.guesses, [id]: right } });
};
/** More trust beats more money. */
export const recordRun = (earned: number, trust: number) => {
  const p = read();
  if (!p.best || trust > p.best.trust || (trust === p.best.trust && earned > p.best.earned)) write({ ...p, best: { earned, trust } });
};
export const clearProgress = () => write(EMPTY);

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
