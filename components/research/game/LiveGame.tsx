"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, FastForward, Lock, Pause, Play } from "lucide-react";
import { recordWin, useProgress } from "@/lib/research/progress";
import { GAMES, LEVELS, TRUST, type GameId } from "@/lib/research/sandbox/games";
import { STEP, TICK_MS, startLive, type Action, type Live, type LiveState } from "@/lib/research/sandbox/live";
import Points from "./Points";

const quiet = "min-h-11 cursor-pointer underline underline-offset-4 hover:no-underline";
const title = "r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl";
const money = (v: number) => "₦" + Math.round(v).toLocaleString("en-NG");
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

const WORDS: Record<GameId, {
  intro: string; steps: string[]; cash: string; working: string; work: string; back: string; backIn: string;
  people: string; nobody: string; trust: string; goal: string; model: string;
}> = {
  manager: {
    intro: "You run a fund that holds ₦12,000,000 of other people's savings.",
    steps: ["Money you invest earns. Cash earns nothing.", "When savers want their money, pay them from your cash before their days run out.", "Money you bring back takes 4 days to arrive, so act early."],
    cash: "Cash ready", working: "Invested", work: "Invest", back: "Bring back", backIn: "in 4 days",
    people: "Savers who want their money", nobody: "Nobody is waiting.",
    trust: "Three savers were paid late, and the others no longer trust you. Bring money back as soon as someone asks.",
    goal: "You paid people, but too much money sat as cash. Invest what you do not need yet.",
    model: "Our fund code decides when each saver must be paid, and pays them. The savers and amounts are made up. We assume investments earn 17% a year, take 4 days to bring back and never lose value.",
  },
  group: {
    intro: "You look after ₦1,000,000 that your group has saved together.",
    steps: ["Put the money in a fund and it earns. Cash earns nothing.", "When a member needs money, have enough cash before their days run out.", "The fund takes about a week to pay you. A quick buyer pays tomorrow, but keeps a small part."],
    cash: "Group cash", working: "In the fund", work: "Put in", back: "Ask for", backIn: "in a week",
    people: "Members who need money", nobody: "Nobody needs money yet.",
    trust: "Three members did not get money in time, and the group no longer trusts you with its savings.",
    goal: "You paid your members, but the savings did not earn enough. Put spare cash in the fund sooner.",
    model: "Our fund code works out what you earn, the charge for leaving within 30 days, and what the quick buyer keeps. The members and their needs are made up. We assume the fund earns 17% a year.",
  },
};

function Pot({ name, amount, step, solid, coming = 0, line, children }: { name: string; amount: number; step: number; solid: boolean; coming?: number; line: string; children: React.ReactNode }) {
  const blocks = Math.floor((amount + 1) / step);
  return (
    <section className="flex flex-col rounded-2xl border border-[var(--r-line)] p-3 sm:p-5">
      <h3 className="text-sm text-[var(--r-ink-3)]">{name}</h3>
      <p className="text-lg font-medium tabular-nums sm:text-xl">{money(amount)}</p>
      <div aria-hidden="true" className="mt-3 grid min-h-[5.75rem] grid-cols-6 content-start gap-1 sm:min-h-[6.75rem] sm:grid-cols-8 sm:gap-1.5">
        {Array.from({ length: Math.min(blocks, 32) }, (_, i) => (
          <span key={i} className={`pg-pop h-5 rounded border border-[var(--r-ink)] sm:h-7 ${solid ? "bg-[var(--r-ink)]" : ""}`} />
        ))}
        {Array.from({ length: Math.round(coming / step) }, (_, i) => (
          <span key={`c${i}`} className="pg-pop h-5 rounded border border-dashed border-[var(--r-ink-3)] sm:h-7" />
        ))}
      </div>
      <p className="mt-2 min-h-9 text-sm leading-tight text-[var(--r-ink-2)] sm:min-h-0">{line}</p>
      <div className="mt-auto flex flex-col gap-2 pt-3">{children}</div>
    </section>
  );
}

/** One screen for both games: two pots of money, people with a day to be paid by, and a running clock. */
export default function LiveGame({ game, home, other }: { game: GameId; home: () => void; other: () => void }) {
  const words = WORDS[game];
  const levels = LEVELS[game];
  const step = STEP[game];
  const { wins } = useProgress();
  const won = wins[game] ?? [];
  const [level, setLevel] = useState(0);
  const [live, setLive] = useState<Live | null>(null);
  const [s, setS] = useState<LiveState | null>(null);
  const [paused, setPaused] = useState(false);
  const [fast, setFast] = useState(false);
  const [opening, setOpening] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const line = useRef<Promise<void>>(Promise.resolve());
  const taught = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  /** The clock and the buttons take turns, so a press never lands in the middle of a day. */
  const turn = useCallback((g: Live, work: () => Promise<void>) => {
    line.current = line.current.then(work).then(() => setS(g.state())).catch(() => setFailed(true));
    return line.current;
  }, []);

  const over = s?.over ?? null;
  const running = !!live && !paused && !over && !failed;
  useEffect(() => {
    if (!running || !live) return;
    let on = true;
    let timer: ReturnType<typeof setTimeout>;
    const beat = TICK_MS[game] / (fast ? 2.5 : 1);
    const next = () => {
      timer = setTimeout(async () => {
        const from = performance.now();
        await turn(live, () => live.tick());
        const now = live.state();
        if (now.over === "won") recordWin(game, level, { earned: Math.round(now.earned), trust: now.trust });
        if (now.over) requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
        // on the first level, stop the clock once so a new player can look around
        if (level === 0 && !taught.current && now.needs.length) { taught.current = true; setPaused(true); return; }
        if (on && !now.over) { spent = performance.now() - from; next(); }
      }, Math.max(60, beat - spent));
    };
    let spent = 0;
    next();
    const hide = () => { if (document.hidden) setPaused(true); };
    document.addEventListener("visibilitychange", hide);
    return () => { on = false; clearTimeout(timer); document.removeEventListener("visibilitychange", hide); };
  }, [running, live, fast, game, level, turn]);

  const begin = async (l: number) => {
    setOpening(l);
    try {
      const g = await startLive(game, l);
      line.current = Promise.resolve();
      taught.current = false;
      setLevel(l); setLive(g); setS(g.state()); setPaused(false); setFast(false); setCopied(false);
      requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
    } catch { setFailed(true); }
    setOpening(null);
  };
  const act = (a: Action) => { if (live) void turn(live, () => live.act(a)); };
  const soonest = s?.moving.length ? Math.min(...s.moving.map((m) => m.days)) : 0;
  const coming = soonest ? `${money(s!.moving.filter((m) => m.days === soonest).reduce((t, m) => t + m.amount, 0))} arrives in ${days(soonest)}` : "Cash earns nothing";
  const leave = () => { setLive(null); setS(null); };

  const share = async () => {
    const text = `I won "${levels[level].name}" in Stacka's ${GAMES[game].title} game. ${money(s!.earned)} earned, ${s!.trust} of ${TRUST} trust points left. Can you do better? https://stacka.xyz/playground#${GAMES[game].hash}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { window.prompt("Copy your result", text); }
  };

  const moveBtn = "flex min-h-12 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-[var(--r-ink)] px-1 py-1.5 text-center leading-tight transition duration-150 enabled:hover:bg-[var(--r-ink)] enabled:hover:text-[var(--r-canvas)] enabled:active:scale-95 disabled:cursor-not-allowed disabled:border-[var(--r-line)] disabled:text-[var(--r-ink-3)] motion-reduce:transition-none motion-reduce:active:scale-100";
  const toolBtn = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--r-ink)] px-4 text-sm";

  return (
    <div ref={top} className="mx-auto max-w-4xl scroll-mt-16 px-3 pb-16 pt-4 sm:px-6 sm:pt-10">
      <div className="flex items-center justify-between gap-4 px-1 text-sm text-[var(--r-ink-3)]">
        <h1 className={s && !over ? "max-sm:sr-only" : ""}>{GAMES[game].title}{s ? `: ${levels[level].name}` : ""}</h1>
        <button onClick={s ? leave : home} className={`${quiet} shrink-0 ${s && !over ? "sm:ml-auto" : ""}`}>{s ? "All levels" : "Playground"}</button>
        {s && !over && (
          <span className="flex gap-2 text-[var(--r-ink)]">
            <button onClick={() => setFast(!fast)} aria-pressed={fast} className={`${toolBtn} ${fast ? "bg-[var(--r-ink)] text-[var(--r-canvas)]" : ""}`}><FastForward size={15} aria-hidden="true" />Faster</button>
            <button onClick={() => setPaused(!paused)} className={`${toolBtn} min-w-[7.5rem] justify-center ${paused ? "bg-[var(--r-ink)] text-[var(--r-canvas)]" : ""}`}>
              {paused ? <><Play size={15} aria-hidden="true" />Continue</> : <><Pause size={15} aria-hidden="true" />Pause</>}
            </button>
          </span>
        )}
      </div>

      <div className="mt-2 rounded-2xl border border-[var(--r-ink)] bg-[#faf9f6]">
        {failed ? (
          <p role="alert" className="p-6 sm:p-10">The game stopped working in your browser. Please reload the page to try again.</p>
        ) : !s ? (
          <div className="p-6 sm:p-10">
            <h2 className={title}>{words.intro}</h2>
            <ol className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">
              {words.steps.map((t, i) => (
                <li key={t} className="flex gap-4 border-t border-[var(--r-line)] py-3"><span className="text-[var(--r-ink-3)]">{i + 1}</span>{t}</li>
              ))}
            </ol>
            <h3 className="mt-8 text-lg font-medium">Pick a level</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {levels.map((l, i) => {
                const locked = i > 0 && !won[i - 1] && !won[i];
                return (
                  <li key={l.name}>
                    <button disabled={locked || opening !== null} onClick={() => begin(i)}
                      className="flex h-full min-h-32 w-full cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-[var(--r-ink)] p-5 text-left transition-colors duration-200 enabled:hover:bg-[var(--r-ink)] enabled:hover:text-[var(--r-canvas)] disabled:cursor-not-allowed disabled:border-[var(--r-line)] disabled:text-[var(--r-ink-3)]">
                      <span><span className="block text-lg font-medium">{i + 1}. {l.name}</span><span className="mt-1 block opacity-80">{l.sub}</span></span>
                      <span className="flex items-center gap-2 text-sm">
                        {opening === i ? "Opening…" : locked ? <><Lock size={14} aria-hidden="true" />Win level {i} first</> : won[i] ? <><Check size={16} aria-hidden="true" />Won, {won[i]!.trust} of {TRUST} trust</> : <><Play size={14} aria-hidden="true" />Play</>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[var(--r-ink-3)]">{words.model}</p>
          </div>
        ) : over ? (
          <div className="flex min-h-[28rem] flex-col p-6 sm:p-10">
            <p className="mb-3 flex items-center gap-3 font-medium"><Points left={s.trust} />{over === "won" ? "You won" : "Not this time"}</p>
            <h2 ref={heading} tabIndex={-1} className={title}>
              {over === "won" ? (s.trust === TRUST ? "Everyone got their money on time." : "You made it, with some late payments.") : over === "trust" ? "You ran out of trust." : "You did not earn enough."}
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">
              {over === "won" ? `You earned ${money(s.earned)} in ${s.days} days. The goal was ${money(levels[level].goal)}.`
                : over === "trust" ? words.trust
                : `${words.goal} You earned ${money(s.earned)}. The goal was ${money(levels[level].goal)}.`}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-10">
              {over === "won" && level < levels.length - 1
                ? <><button onClick={() => begin(level + 1)} disabled={opening !== null} className="r-btn r-btn-primary">{opening !== null ? "Opening…" : `Next level: ${levels[level + 1].name}`}</button><button onClick={() => begin(level)} className={quiet}>Play again</button></>
                : <><button onClick={() => begin(level)} disabled={opening !== null} className="r-btn r-btn-primary">{opening !== null ? "Opening…" : over === "won" ? "Play again" : "Try again"}</button>{over === "won" && <button onClick={other} className={quiet}>Play the other side</button>}</>}
              {over === "won" && <button onClick={share} className={quiet}>{copied ? "Copied" : "Copy my result"}</button>}
            </div>
          </div>
        ) : (
          <div className="p-3 sm:p-6">
            <dl className="grid grid-cols-[auto_1fr_auto] gap-x-6 px-1 sm:gap-x-12">
              <div><dt className="text-sm text-[var(--r-ink-3)]">Day</dt><dd className="tabular-nums"><span className="text-lg font-medium">{s.day}</span> of {s.days}</dd></div>
              <div><dt className="text-sm text-[var(--r-ink-3)]">Earned</dt><dd className="tabular-nums"><span className="text-lg font-medium">{money(s.earned)}</span> <span className="whitespace-nowrap text-sm text-[var(--r-ink-3)]">goal {money(levels[level].goal)}</span></dd></div>
              <div><dt className="text-sm text-[var(--r-ink-3)]">Trust</dt><dd className="mt-1.5"><Points left={s.trust} /></dd></div>
            </dl>

            <p aria-live="polite" className="mt-3 flex min-h-[4.5rem] items-center rounded-2xl bg-[var(--r-canvas)] px-4 py-2 leading-snug sm:min-h-14">
              {level === 0 && s.needs.length > 0 ? s.tip : s.news}{paused && " Paused. You can still move money."}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-4">
              <Pot name={words.cash} amount={s.cash} step={step} solid={false} coming={s.moving.reduce((t, m) => t + m.amount, 0)} line={coming}>
                <button onClick={() => act("work")} disabled={!s.can.work} className={moveBtn}><span className="font-medium">{words.work}</span><span className="whitespace-nowrap text-[0.8125rem] tabular-nums sm:text-sm">{money(step)}</span></button>
              </Pot>
              <Pot name={words.working} amount={s.working} step={step} solid line={`Earns about ${money((s.working * 0.17) / 365)} a day`}>
                <button onClick={() => act("back")} disabled={!s.can.back} className={moveBtn}><span className="font-medium">{words.back}</span><span className="whitespace-nowrap text-[0.8125rem] tabular-nums sm:text-sm">{money(step)} {words.backIn}</span></button>
                {game === "group" && (
                  <button onClick={() => act("sell")} disabled={!s.can.sell} className={moveBtn}><span className="font-medium">Sell quickly</span><span className="whitespace-nowrap text-[0.8125rem] tabular-nums sm:text-sm">{money(step)} tomorrow</span></button>
                )}
              </Pot>
            </div>

            <h3 className="mt-4 px-1 text-sm text-[var(--r-ink-3)]">{words.people}</h3>
            <ul className="mt-2 grid min-h-40 grid-cols-2 content-start gap-2 sm:grid-cols-3">
              {s.needs.length === 0 && <li className="col-span-full px-1 py-3 text-[var(--r-ink-3)]">{words.nobody}</li>}
              {[...s.needs].sort((a, b) => a.left - b.left).map((n) => (
                <li key={n.id} className={`pg-pop rounded-2xl border p-3 transition-colors duration-300 ${n.state === "late" ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-[var(--r-canvas)]" : n.state === "waiting" && n.left <= 2 ? "border-[var(--r-ink)] shadow-[inset_0_0_0_1px_var(--r-ink)]" : "border-[var(--r-line)]"}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className={`${n.state === "paid" ? "grid" : "hidden sm:grid"} h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-sm ${n.state === "paid" ? "bg-[var(--r-ink)] text-white" : ""}`}>{n.state === "paid" ? <Check size={15} /> : n.name[0]}</span>
                      <span className="truncate">{n.name}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">{n.state === "paid" ? "Paid" : n.state === "late" ? "Late" : days(n.left)}</span>
                  </span>
                  <span className="mt-1.5 block font-medium tabular-nums">{money(n.amount)}</span>
                  <span className="block text-sm leading-tight opacity-75">{n.why}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
