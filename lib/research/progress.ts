import { useSyncExternalStore } from "react";
import type { GameId } from "./sandbox/games";
import type { QuestionId } from "./sandbox/questions";

export type Win = { earned: number; trust: number };
/** What this visitor has done so far. Kept only in their own browser. */
export type Progress = {
  /** Whether the first guess on each question was right. */
  guesses: Partial<Record<QuestionId, boolean>>;
  /** Best win on each level of each game. */
  wins: Partial<Record<GameId, (Win | null)[]>>;
};

const KEY = "stacka-playground";
const EMPTY: Progress = { guesses: {}, wins: {} };
const listeners = new Set<() => void>();
let cached: Progress | null = null;

const read = (): Progress => {
  if (cached) return cached;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cached = { guesses: saved?.guesses ?? {}, wins: saved?.wins ?? {} };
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
export const recordWin = (game: GameId, level: number, win: Win) => {
  const p = read();
  const list = [...(p.wins[game] ?? [])];
  const old = list[level];
  if (old && (old.trust > win.trust || (old.trust === win.trust && old.earned >= win.earned))) return;
  for (let i = 0; i < level; i++) list[i] ??= null;
  list[level] = win;
  write({ ...p, wins: { ...p.wins, [game]: list } });
};
export const clearProgress = () => write(EMPTY);

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
