"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight, FastForward, Moon, RotateCcw, Trophy } from "lucide-react";
import { Engine, Event, PEOPLE, PersonId, SAVERS, Snapshot, dateOf, explainEvents, naira, snapshot, waitDays } from "@/lib/research/sandbox/engine";
import { STORIES, type Story } from "@/lib/research/sandbox/stories";
import Board from "./game/Board";
import Dock from "./game/Dock";

type Entry = { id: number; ok: boolean; title: string; lines: string[] };
type Flight = { id: number; from: { x: number; y: number }; to: { x: number; y: number }; label: string };
type Mission = { story: Story; done: number };

const BADGES = "stacka-missions";

/** Money that left one place and arrived in another, worked out from the before and after pictures. */
function movements(a: Snapshot, b: Snapshot): { from: string; to: string; amount: number }[] {
  const n = (v: bigint) => Number(v) / 1e18;
  const match = (deltas: [string, number][]) => {
    const out = deltas.filter(([, d]) => d < -0.5).map(([k, d]) => ({ k, left: -d }));
    const flows: { from: string; to: string; amount: number }[] = [];
    for (const [to, d] of deltas.filter(([, d]) => d > 0.5)) {
      let need = d;
      for (const s of out) {
        const take = Math.min(need, s.left);
        if (take > 0.5) { flows.push({ from: s.k, to, amount: take }); s.left -= take; need -= take; }
      }
      // cash the market maker adds comes from outside the table
      if (need > 0.5 && to === "maker") flows.push({ from: "trustee", to, amount: need });
    }
    return flows;
  };
  const cash = match([
    ...SAVERS.map((s): [string, number] => [`pocket:${s}`, n(b.people[s].pocket) - n(a.people[s].pocket)]),
    ["fund", n(b.fundCash) - n(a.fundCash)],
    ["invest", n(b.invested) - n(a.invested)],
    ["maker", n(b.makerCash) - n(a.makerCash)],
  ]);
  if (cash.length) return cash;
  // no cash moved: fund units sent from one saver to another
  return match(SAVERS.map((s): [string, number] => [`units:${s}`, n(b.people[s].units) - n(a.people[s].units)]));
}

export default function Sandbox() {
  const eng = useRef<Engine | null>(null);
  const line = useRef<Promise<unknown>>(Promise.resolve());
  const counter = useRef(0);
  const table = useRef<HTMLDivElement>(null);
  const moves = useRef<HTMLDivElement>(null);
  const last = useRef<Snapshot | null>(null);
  const reduce = useReducedMotion();

  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [version, setVersion] = useState(0);
  const [who, setWho] = useState<PersonId>("ada");
  const [feed, setFeed] = useState<Entry[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState("");
  const [mission, setMission] = useState<Mission | null>(null);
  const [badges, setBadges] = useState<string[]>([]);

  /** One thing at a time touches the contract. */
  const run = useCallback(<T,>(task: (e: Engine) => Promise<T>): Promise<T> => {
    const next = line.current.then(() => task(eng.current!));
    line.current = next.catch(() => undefined);
    return next;
  }, []);

  const log = useCallback((ok: boolean, title: string, lines: string[] = []) => {
    const id = ++counter.current;
    setFeed((f) => [{ id, ok, title, lines }, ...f].slice(0, 40));
  }, []);

  /** Send coins across the table to show where the money went. */
  const fly = useCallback((before: Snapshot, after: Snapshot) => {
    const box = table.current;
    if (!box || reduce) return;
    // coins are no use off screen: bring the table back first
    if (box.getBoundingClientRect().top < 60) box.scrollIntoView({ behavior: "smooth", block: "start" });
    const origin = box.getBoundingClientRect();
    const at = (key: string) => {
      const el = box.querySelector(`[data-station="${key}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 };
    };
    const next: Flight[] = [];
    for (const m of movements(before, after)) {
      const from = at(m.from);
      const to = at(m.to);
      if (from && to) next.push({ id: ++counter.current, from, to, label: naira(m.amount, 0).replace("₦", "") });
    }
    setFlights((f) => [...f, ...next]);
  }, [reduce]);

  const refresh = useCallback(async (animate = true) => {
    const after = await run(snapshot);
    if (animate && last.current) fly(last.current, after);
    last.current = after;
    setSnap(after);
    setVersion((v) => v + 1);
  }, [run, fly]);

  const fresh = useCallback(async () => {
    setBusy(true);
    try {
      eng.current = await Engine.create();
      last.current = null;
      setFeed([]); setMission(null); setFlights([]); setWho("ada");
      await refresh(false);
    } catch (e) {
      setFatal(e instanceof Error ? e.message : "The sandbox could not start in this browser.");
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  useEffect(() => {
    fresh();
    try { setBadges(JSON.parse(localStorage.getItem(BADGES) ?? "[]")); } catch { /* no saved badges */ }
  }, [fresh]);

  const perform = useCallback(async (title: string, from: PersonId, fn: string, args: unknown[]) => {
    setBusy(true);
    try {
      const r = await run((e) => e.send(PEOPLE[from].address, "fund", fn, args));
      if (r.ok) {
        const lines = await run((e) => explainEvents(e, r.events));
        log(true, title, lines);
      } else log(false, `${title}: not allowed`, [r.plain]);
      await refresh();
    } finally {
      setBusy(false);
    }
  }, [run, log, refresh]);

  const pass = useCallback(async (days: number, label: string) => {
    setBusy(true);
    try {
      const events: Event[] = await run((e) => waitDays(e, days));
      const lines = await run((e) => explainEvents(e, events));
      log(true, label, lines.length ? lines : ["Income built up. Nothing else was due."]);
      await refresh();
    } finally {
      setBusy(false);
    }
  }, [run, log, refresh]);

  const startMission = async (story: Story) => {
    setBusy(true);
    try {
      eng.current = await Engine.create();
      last.current = null;
      setFeed([]); setFlights([]);
      const setup = await run(story.setup);
      setMission({ story, done: 0 });
      setWho(story.start);
      log(true, `Mission started: ${story.title}`, setup);
      await refresh(false);
    } finally {
      setBusy(false);
    }
  };

  const playStep = async () => {
    if (!mission) return;
    const step = mission.story.steps[mission.done];
    setBusy(true);
    try {
      if (step.by !== "time") setWho(step.by);
      const lines = await run(step.run);
      log(true, step.title, lines);
      await refresh();
      const done = mission.done + 1;
      setMission({ ...mission, done });
      if (done === mission.story.steps.length && !badges.includes(mission.story.id)) {
        const next = [...badges, mission.story.id];
        setBadges(next);
        try { localStorage.setItem(BADGES, JSON.stringify(next)); } catch { /* private window */ }
      }
    } finally {
      setBusy(false);
    }
  };

  if (fatal) return <p role="alert" className="mx-auto max-w-3xl px-4 py-16 text-red-800">{fatal} Try the real test network version instead.</p>;
  if (!snap) return <p className="mx-auto max-w-3xl px-4 py-16 text-[var(--r-ink-3)]">Setting up the table…</p>;

  // on a narrow screen the moves sit below the table, so take the player to them
  const pick = (id: PersonId) => {
    setWho(id);
    if (window.innerWidth < 1024) moves.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const step = mission?.story.steps[mission.done];
  const latest = feed[0];
  const light = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#ecebe6] px-5 font-medium text-[#111] hover:bg-white disabled:opacity-50";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* missions */}
      <section aria-label="Missions">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="r-display text-2xl">Pick a mission, or just play</h2>
          <span className="inline-flex items-center gap-2 text-sm text-[var(--r-ink-3)]"><Trophy size={16} aria-hidden="true" />{badges.length} of {STORIES.length} complete</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {STORIES.map((s, i) => {
            const on = mission?.story.id === s.id;
            const won = badges.includes(s.id);
            return (
              <button key={s.id} disabled={busy} aria-pressed={on} onClick={() => startMission(s)}
                className={`cursor-pointer rounded-xl border-2 p-3 text-left transition-colors ${on ? "border-[var(--r-ink)] bg-white" : "border-[var(--r-line)] bg-white/70 hover:border-[var(--r-ink)]"}`}>
                <span className="flex items-center justify-between">
                  <span className="r-mono text-[var(--r-ink-3)]">Mission {i + 1}</span>
                  {won && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#1f6f4a] text-white"><Check size={13} aria-label="Complete" /></span>}
                </span>
                <span className="mt-1 block font-medium leading-snug">{s.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {mission && (
        <div className="sticky top-16 z-30 mt-3 rounded-2xl bg-[#151514] p-4 text-[#ecebe6] shadow-lg sm:p-5">
          <div className="flex gap-1.5" role="img" aria-label={`${mission.done} of ${mission.story.steps.length} moves made`}>
            {mission.story.steps.map((s, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < mission.done ? "bg-[#6fd0a0]" : "bg-white/20"}`} />)}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 basis-64">
              {step ? (
                <>
                  <p className="text-sm text-[#b9b7b1]">{mission.done === 0 ? mission.story.setupText : `Move ${mission.done + 1} of ${mission.story.steps.length}`}</p>
                  <p className="r-display mt-1 text-xl">{step.title}</p>
                  <p className="mt-1 text-sm text-[#b9b7b1]">{step.text}</p>
                </>
              ) : (
                <>
                  <p className="r-display flex items-center gap-2 text-xl"><Trophy size={20} aria-hidden="true" />Mission complete</p>
                  <p className="mt-1 text-sm text-[#d8d6d0]">{mission.story.lesson}</p>
                </>
              )}
            </div>
            {step ? (
              <button disabled={busy} onClick={playStep} className={light}>{step.button}<ChevronRight size={18} aria-hidden="true" /></button>
            ) : (
              <button onClick={() => setMission(null)} className={light}>Keep playing</button>
            )}
          </div>
        </div>
      )}

      {/* time */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--r-line)] bg-white px-4 py-3">
        <div>
          <p className="r-mono text-[var(--r-ink-3)]">Today</p>
          <motion.p key={snap.day} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="r-display text-xl">{dateOf(snap.day)}</motion.p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} className="r-btn r-btn-primary" onClick={() => pass(1, "The day ended")}><Moon size={16} aria-hidden="true" />End the day</button>
          <button disabled={busy} className="r-btn r-btn-ghost" onClick={() => pass(7, "A week passed")}><FastForward size={16} aria-hidden="true" />Week</button>
          <button disabled={busy} className="r-btn r-btn-ghost" onClick={() => pass(30, "A month passed")}><FastForward size={16} aria-hidden="true" />Month</button>
          <button disabled={busy} className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm text-[var(--r-ink-3)] hover:text-[var(--r-ink)]" onClick={fresh}><RotateCcw size={15} aria-hidden="true" />Start over</button>
        </div>
      </div>

      {/* the table */}
      <div ref={table} className={`relative mt-3 ${mission ? "scroll-mt-64" : "scroll-mt-24"}`}>
        <Board snap={snap} who={who} spotlight={step?.by ?? null} pick={pick} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {flights.map((f) => (
            <motion.div key={f.id} className="absolute left-0 top-0" initial={{ x: f.from.x, y: f.from.y, opacity: 0, scale: 0.6 }}
              animate={{ x: f.to.x, y: f.to.y, opacity: [0, 1, 1, 0], scale: 1 }} transition={{ duration: 1.3, ease: "easeInOut" }}
              onAnimationComplete={() => setFlights((all) => all.filter((x) => x.id !== f.id))}>
              <span className="flex w-max -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border-2 border-[#7a4a00] bg-[#ffd36b] px-3 py-1 text-sm font-semibold text-[#2b1b00] shadow-lg">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#7a4a00] text-xs text-white">₦</span>{f.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* what just happened */}
      <div aria-live="polite" className="mt-3">
        {latest && (
          <motion.div key={latest.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border px-4 py-3 ${latest.ok ? "border-[var(--r-line)] bg-white" : "border-red-300 bg-red-50 text-red-900"}`}>
            <p className="font-medium">{latest.title}</p>
            {latest.lines.map((l, i) => <p key={i} className="mt-1 text-sm">{l}</p>)}
          </motion.div>
        )}
      </div>

      <div ref={moves} className={`mt-3 ${mission ? "scroll-mt-72" : "scroll-mt-20"}`}>
        <Dock key={who} who={who} snap={snap} version={version} busy={busy} run={run} perform={perform} />
      </div>

      {feed.length > 1 && (
        <details className="mt-4 rounded-2xl border border-[var(--r-line)] bg-white/70 px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Everything so far ({feed.length})</summary>
          <ol className="mt-3 space-y-3 text-sm">
            {feed.slice(1).map((f) => (
              <li key={f.id} className="border-t border-[var(--r-line)] pt-2">
                <p className={f.ok ? "font-medium" : "font-medium text-red-800"}>{f.title}</p>
                {f.lines.map((l, i) => <p key={i} className="text-[var(--r-ink-3)]">{l}</p>)}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
