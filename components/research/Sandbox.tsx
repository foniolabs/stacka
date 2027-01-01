"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine, Event, PEOPLE, PersonId, Snapshot, dateOf, explainEvents, snapshot, waitDays } from "@/lib/research/sandbox/engine";
import { STORIES, type Story } from "@/lib/research/sandbox/stories";
import Accounts from "./game/Accounts";
import Dock from "./game/Dock";
import Statement from "./game/Statement";
import { GUIDE } from "./game/guide";

type Entry = { id: number; day: number; ok: boolean; title: string; lines: string[] };
type Mission = { story: Story; done: number };

const BADGES = "stacka-missions";
const SEEN = "stacka-guide";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Sandbox() {
  const eng = useRef<Engine | null>(null);
  const line = useRef<Promise<unknown>>(Promise.resolve());
  const counter = useRef(0);
  const desk = useRef<HTMLDivElement>(null);
  const moves = useRef<HTMLDivElement>(null);
  const cases = useRef<HTMLElement>(null);
  const last = useRef<Snapshot | null>(null);

  const [snap, setSnap] = useState<Snapshot | null>(null);
  /** The books before the last entry, for the Change column. */
  const [prev, setPrev] = useState<Snapshot | null>(null);
  const [version, setVersion] = useState(0);
  const [who, setWho] = useState<PersonId>("amina");
  const [feed, setFeed] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState("");
  const [mission, setMission] = useState<Mission | null>(null);
  const [badges, setBadges] = useState<string[]>([]);
  /** Which step of the first walk-through the player is on; null when it is not showing. */
  const [coach, setCoach] = useState<number | null>(null);
  const coachAt = useRef<number | null>(null);

  const goCoach = useCallback((i: number | null) => {
    coachAt.current = i;
    setCoach(i);
    const next = i === null ? undefined : GUIDE[i];
    if (next && next.by !== "time") setWho(next.by);
    if (i === null || i >= GUIDE.length) {
      try { if (i !== null) localStorage.setItem(SEEN, "done"); } catch { /* private window */ }
    }
  }, []);

  const skipCoach = () => {
    try { localStorage.setItem(SEEN, "done"); } catch { /* private window */ }
    goCoach(null);
  };

  /** One thing at a time touches the contract. */
  const run = useCallback(<T,>(task: (e: Engine) => Promise<T>): Promise<T> => {
    const next = line.current.then(() => task(eng.current!));
    line.current = next.catch(() => undefined);
    return next;
  }, []);

  const log = useCallback((day: number, ok: boolean, title: string, lines: string[] = []) => {
    const id = ++counter.current;
    setFeed((f) => [{ id, day, ok, title, lines }, ...f].slice(0, 40));
  }, []);

  const refresh = useCallback(async () => {
    const after = await run(snapshot);
    setPrev(last.current);
    last.current = after;
    setSnap(after);
    setVersion((v) => v + 1);
    return after.day;
  }, [run]);

  const fresh = useCallback(async () => {
    setBusy(true);
    try {
      eng.current = await Engine.create();
      last.current = null;
      counter.current = 0;
      setFeed([]); setMission(null); setWho("amina");
      await refresh();
      let seen = false;
      try { seen = localStorage.getItem(SEEN) === "done"; } catch { /* private window */ }
      goCoach(seen ? null : 0);
    } catch (e) {
      setFatal(e instanceof Error ? e.message : "The sandbox could not start in this browser.");
    } finally {
      setBusy(false);
    }
  }, [refresh, goCoach]);

  const replayCoach = () => {
    try { localStorage.removeItem(SEEN); } catch { /* private window */ }
    fresh();
  };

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
        log(await refresh(), true, title, lines);
      } else log(await refresh(), false, title, [r.plain]);
      const i = coachAt.current;
      const want = i === null ? undefined : GUIDE[i];
      if (r.ok && want && want.by === from && "fn" in want && want.fn === fn) goCoach(i! + 1);
    } finally {
      setBusy(false);
    }
  }, [run, log, refresh, goCoach]);

  const pass = useCallback(async (days: number, label: string) => {
    setBusy(true);
    try {
      const events: Event[] = await run((e) => waitDays(e, days));
      const lines = await run((e) => explainEvents(e, events));
      log(await refresh(), true, label, lines.length ? lines : ["Income built up. Nothing else was due."]);
      const i = coachAt.current;
      const want = i === null ? undefined : GUIDE[i];
      if (want && want.by === "time" && days >= want.days) goCoach(i! + 1);
    } finally {
      setBusy(false);
    }
  }, [run, log, refresh, goCoach]);

  const startMission = async (story: Story) => {
    setBusy(true);
    goCoach(null);
    try {
      eng.current = await Engine.create();
      last.current = null;
      setFeed([]);
      const setup = await run(story.setup);
      setMission({ story, done: 0 });
      setWho(story.start);
      counter.current = 0;
      log(await refresh(), true, `Scenario opened: ${story.title}`, setup);
      desk.current?.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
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
      log(await refresh(), true, step.title, lines);
      const done = mission.done + 1;
      setMission({ ...mission, done });
      // move on to whoever acts next, so the player does not have to find them
      const after = mission.story.steps[done];
      if (after && after.by !== "time") setWho(after.by);
      if (done === mission.story.steps.length && !badges.includes(mission.story.id)) {
        const next = [...badges, mission.story.id];
        setBadges(next);
        try { localStorage.setItem(BADGES, JSON.stringify(next)); } catch { /* private window */ }
      }
    } finally {
      setBusy(false);
    }
  };

  if (fatal) return <p role="alert" className="mx-auto max-w-3xl px-4 py-16">{fatal} Try the real test network version instead.</p>;
  if (!snap) return <p className="mx-auto min-h-[60vh] max-w-6xl px-4 py-16 text-[var(--r-ink-3)] sm:px-6 lg:px-8">Opening the books…</p>;

  // on a narrow screen the instructions sit below the accounts, so take the reader to them
  const pick = (id: PersonId) => {
    setWho(id);
    if (window.innerWidth < 1024) moves.current?.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
  };
  const toScenarios = () => cases.current?.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });

  const step = mission?.story.steps[mission.done];
  const guide = coach === null ? undefined : GUIDE[coach];
  const latest = feed[0];
  const plain = "min-h-11 cursor-pointer text-sm underline underline-offset-4 hover:no-underline disabled:opacity-50";

  // one strip says what to do next, whether that is the walk-through, a scenario or nothing in particular
  const strip: { small: string; title: string; text: string; last?: string; main?: [string, () => void]; side?: [string, () => void] } = guide
    ? {
        small: `Walk-through, step ${coach! + 1} of ${GUIDE.length}`, title: guide.say, text: guide.why, last: coach! > 0 ? latest?.lines.at(-1) : undefined,
        main: [guide.button, () => guide.by === "time" ? pass(guide.days, guide.done) : perform(guide.done, guide.by, guide.fn, guide.args())],
        side: ["Skip", skipCoach],
      }
    : coach !== null
      ? { small: "Walk-through finished", title: "You have seen the basics", text: "Pick any account and give your own instructions, or open a scenario.", main: ["See the scenarios", () => { goCoach(null); toScenarios(); }], side: ["Close", () => goCoach(null)] }
      : mission && step
        ? { small: `${mission.story.title}, step ${mission.done + 1} of ${mission.story.steps.length}`, title: step.title, text: mission.done === 0 ? `${mission.story.setupText} ${step.text}` : step.text, last: mission.done > 0 ? latest?.lines.at(-1) : undefined, main: [step.button, playStep], side: ["Leave", () => setMission(null)] }
        : mission
          ? { small: `${mission.story.title}, finished`, title: "What this shows", text: mission.story.lesson, last: latest?.lines.at(-1), main: ["See the scenarios", () => { setMission(null); toScenarios(); }], side: ["Close", () => setMission(null)] }
          : { small: "Open desk", title: "Pick an account and give an instruction", text: "Then end the day and see what changed.", side: ["Show me how", replayCoach] };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div ref={desk} className="scroll-mt-20 rounded-2xl border border-[var(--r-ink)] bg-[#faf9f6]">
        {/* the day */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[var(--r-line)] px-4 py-3 sm:px-5">
          <p className="flex flex-wrap items-baseline gap-x-4">
            <span className="r-display text-xl tabular-nums">{dateOf(snap.day)}</span>
            <span role="status" className={`text-sm ${snap.paused ? "rounded-full bg-[var(--r-ink)] px-3 py-0.5 text-white" : "text-[var(--r-ink-3)]"}`}>
              {snap.paused ? `Fund paused until ${dateOf(snap.pausedUntil)}. ${snap.pauseReason}` : "Fund open"}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-5">
            <div role="group" aria-label="Move time forward" className="flex overflow-hidden rounded-full border border-[var(--r-ink)] divide-x divide-[var(--r-ink)]">
              {([["End the day", 1, "The day ended"], ["1 week", 7, "A week passed"], ["1 month", 30, "A month passed"]] as const).map(([label, days, done]) => (
                <button key={days} disabled={busy} onClick={() => pass(days, done)} className="min-h-11 cursor-pointer px-2 text-sm first:pl-3.5 last:pr-3.5 -outline-offset-4 transition-colors duration-200 hover:bg-[var(--r-ink)] hover:text-white disabled:cursor-wait sm:px-4">{label}</button>
              ))}
            </div>
            <button disabled={busy} className={plain} onClick={fresh}>Start over</button>
          </div>
        </div>

        {/* what to do next */}
        <div className={`${strip.main ? "sticky top-16 z-30" : ""} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--r-ink)] bg-[var(--r-canvas)] px-4 py-4 sm:px-5`}>
          <div className="min-w-0 flex-1 basis-72" aria-live="polite">
            <p className="text-xs text-[var(--r-ink-3)]">{strip.small}</p>
            <p className="r-display mt-1 text-xl">{strip.title}</p>
            <p className="mt-1 text-sm text-[var(--r-ink-2)]">{strip.text}</p>
            {strip.last && <p className="mt-1 text-sm text-[var(--r-ink-3)]">Last entry: {strip.last}</p>}
          </div>
          <div className="flex items-center gap-5">
            {strip.main && <button disabled={busy} onClick={strip.main[1]} className="r-btn r-btn-primary disabled:cursor-wait">{strip.main[0]}</button>}
            {strip.side && <button disabled={busy} onClick={strip.side[1]} className={plain}>{strip.side[0]}</button>}
          </div>
        </div>

        {/* who acts on the left, the fund's books on the right */}
        <div className="grid lg:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0 border-[var(--r-line)] lg:border-r">
            <Accounts snap={snap} prev={prev} who={who} pick={pick} />
            <div ref={moves} className={`${strip.main ? "scroll-mt-64" : "scroll-mt-16"} border-t border-[var(--r-ink)]`}>
              <Dock key={`${who}-${coach}`} want={guide && guide.by === who ? guide.action : undefined} quiet={!!guide || !!step} who={who} snap={snap} version={version} busy={busy} run={run} perform={perform} />
              {latest && !strip.main && (
                <p className="px-4 pb-5 text-sm text-[var(--r-ink-2)] sm:px-5">
                  <span className="font-medium">{latest.ok ? "Entered" : "Refused"}: {latest.title}.</span> {latest.lines.at(-1)}
                </p>
              )}
            </div>
          </div>
          <div className="min-w-0 border-t border-[var(--r-ink)] px-4 py-5 sm:px-5 lg:border-t-0">
            <Statement snap={snap} prev={prev} />
            <section aria-label="Record" className="mt-6">
              <h3 className="text-sm font-medium">Record</h3>
              {feed.length === 0 ? (
                <p className="mt-2 border-t border-[var(--r-line)] pt-2 text-sm text-[var(--r-ink-3)]">No entries yet.</p>
              ) : (
                <ol aria-live="polite" tabIndex={0} aria-label="Entries, newest first" className="mt-2 max-h-80 overflow-y-auto text-sm">
                  {feed.map((f) => (
                    <li key={f.id} className="grid grid-cols-[1.75rem_1fr] border-t border-[var(--r-line)] py-2">
                      <span className="tabular-nums text-[var(--r-ink-3)]">{f.id}</span>
                      <div>
                        <p className="font-medium">{!f.ok && <span className="mr-2 rounded-full border border-[var(--r-ink)] px-2 text-xs">Refused</span>}{f.title}</p>
                        <p className="text-xs text-[var(--r-ink-3)]">{dateOf(f.day)}</p>
                        {f.lines.map((l, i) => <p key={i} className="mt-1 text-[var(--r-ink-2)]">{l}</p>)}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* scenarios */}
      <section ref={cases} aria-label="Scenarios" className="mt-12 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="r-display text-2xl">Scenarios</h2>
          <span className="text-sm text-[var(--r-ink-3)]">{badges.length} of {STORIES.length} finished</span>
        </div>
        <ol className="mt-4 border-b border-[var(--r-line)]">
          {STORIES.map((s, i) => (
            <li key={s.id}>
              <button disabled={busy} onClick={() => startMission(s)}
                className="grid w-full cursor-pointer grid-cols-[2rem_1fr_auto] items-baseline gap-x-2 border-t border-[var(--r-line)] py-4 text-left transition-colors duration-200 hover:border-[var(--r-ink)] disabled:cursor-wait">
                <span className="tabular-nums text-[var(--r-ink-3)]">{i + 1}</span>
                <span>
                  <span className="block font-medium">{s.title}</span>
                  <span className="mt-1 block text-sm text-[var(--r-ink-3)]">{s.blurb}</span>
                </span>
                <span className="text-sm underline underline-offset-4">{badges.includes(s.id) ? "Run again" : "Open"}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
