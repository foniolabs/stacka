"use client";

import { useRef, useState } from "react";
import { recordRun, useProgress } from "@/lib/research/progress";
import { CHOICES, FUND, FundRun, GOAL, TRUST, WEEKS, earns, newWeeks, whole, type Week, type WeekResult } from "@/lib/research/sandbox/run";
import MoneyPicture from "./MoneyPicture";

type Stage = "intro" | "choose" | "result" | "end";
const quiet = "min-h-11 cursor-pointer underline underline-offset-4 hover:no-underline";

function Trust({ left }: { left: number }) {
  return (
    <span className="flex items-center gap-1.5">
      {Array.from({ length: TRUST }, (_, i) => (
        <span key={i} aria-hidden="true" className={`h-4 w-4 rounded-full border border-[var(--r-ink)] transition-colors duration-500 ${i < left ? "bg-[var(--r-ink)]" : ""}`} />
      ))}
      <span className="sr-only">{left} of {TRUST}</span>
    </span>
  );
}

/** Six weeks as the fund manager: read the news, choose how much cash to keep, see who gets paid. */
export default function RunFund({ home }: { home: () => void }) {
  const { best } = useProgress();
  const [stage, setStage] = useState<Stage>("intro");
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [at, setAt] = useState(0);
  const [trust, setTrust] = useState(TRUST);
  const [earned, setEarned] = useState(0);
  const [result, setResult] = useState<WeekResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const run = useRef<FundRun | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const show = (s: Stage) => {
    setStage(s);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ block: "start" });
    });
  };
  const guard = async (work: () => Promise<void>) => {
    setBusy(true);
    try { await work(); } catch { setFailed(true); } finally { setBusy(false); }
  };

  const begin = () => guard(async () => {
    run.current = await FundRun.start();
    setWeeks(newWeeks());
    setAt(0); setTrust(TRUST); setEarned(0); setResult(null); setCopied(false);
    show("choose");
  });
  const choose = (cash: number) => guard(async () => {
    const r = await run.current!.week(cash, weeks[at].ask);
    setResult(r);
    setEarned(earned + r.earned);
    if (r.paid < r.asked) setTrust(trust - 1);
    show("result");
  });
  const next = () => {
    if (trust === 0 || at === WEEKS - 1) {
      if (trust > 0 && earned >= GOAL) recordRun(Math.round(earned), trust);
      show("end");
    } else {
      setAt(at + 1);
      show("choose");
    }
  };

  const week = weeks[at];
  const late = result ? result.asked - result.paid : 0;
  const won = trust > 0 && earned >= GOAL;
  const lateWeeks = TRUST - trust;
  const ending = trust === 0
    ? { say: "Your savers no longer trust you.", note: `People had to wait in ${TRUST} different weeks, so the game ends in week ${at + 1}. Keeping more cash ready would have paid them on time.` }
    : !won
      ? { say: "You did not earn enough.", note: `You earned ${whole(earned)}. The goal was ${whole(GOAL)}. Cash keeps people happy, but it earns nothing while it waits.` }
      : lateWeeks === 0
        ? { say: "You won, and nobody had to wait.", note: `You earned ${whole(earned)} in ${WEEKS} weeks and paid every saver on time.` }
        : { say: "You won, but some people had to wait.", note: `You earned ${whole(earned)} in ${WEEKS} weeks. In ${lateWeeks === 1 ? "one week" : "two weeks"} there was not enough cash. Can you do it with nobody waiting?` };

  const share = async () => {
    const text = `I ran a pretend savings fund for ${WEEKS} weeks. I earned ${whole(earned)} and ${lateWeeks === 0 ? "nobody had to wait for their money" : `people had to wait in ${lateWeeks === 1 ? "one week" : "two weeks"}`}. Can you do better? https://stacka.xyz/playground#run-the-fund`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { window.prompt("Copy your result", text); }
  };

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="flex items-center justify-between gap-4 text-sm text-[var(--r-ink-3)]">
        <h1>Run the fund</h1>
        <button onClick={home} className={`${quiet} shrink-0`}>All questions</button>
      </div>

      <div className="mt-3 flex min-h-[32rem] flex-col rounded-2xl border border-[var(--r-ink)] bg-[#faf9f6]">
        {stage !== "intro" && !failed && (
          <dl className="grid grid-cols-[auto_1fr_auto] gap-x-6 border-b border-[var(--r-line)] px-6 py-4 sm:gap-x-12 sm:px-10">
            <div><dt className="text-sm text-[var(--r-ink-3)]">Week</dt><dd className="mt-1 tabular-nums">{at + 1} of {WEEKS}</dd></div>
            <div><dt className="text-sm text-[var(--r-ink-3)]">Earned</dt><dd className="mt-1 tabular-nums">{whole(earned)}<span className="block text-sm text-[var(--r-ink-3)] sm:ml-1.5 sm:inline">goal {whole(GOAL)}</span></dd></div>
            <div><dt className="text-sm text-[var(--r-ink-3)]">Trust</dt><dd className="mt-2"><Trust left={trust} /></dd></div>
          </dl>
        )}
        <div className="flex grow flex-col p-6 sm:p-10">
          {failed ? (
            <p role="alert">The game stopped working in your browser. Please reload the page to try again.</p>
          ) : stage === "intro" ? (
            <>
              <h2 ref={heading} tabIndex={-1} className="r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl">You are the fund manager for six weeks.</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">
                People have trusted you with {whole(FUND)}. Every week you decide how much to keep as cash. The rest is invested and earns money.
              </p>
              <ul className="mt-6 max-w-xl space-y-3 text-lg leading-relaxed text-[var(--r-ink-2)]">
                <li className="border-t border-[var(--r-line)] pt-3">Too little cash, and people wait for their money. You lose one trust point.</li>
                <li className="border-t border-[var(--r-line)] pt-3">Too much cash, and you will not earn enough.</li>
              </ul>
              <p className="mt-6 text-lg font-medium">Earn {whole(GOAL)} before you lose all {TRUST} trust points.</p>
              <div className="mt-auto pt-10"><button onClick={begin} disabled={busy} className="r-btn r-btn-primary min-w-32 justify-center">{busy ? "Opening…" : "Start"}</button></div>
            </>
          ) : stage === "choose" ? (
            <>
              <h2 ref={heading} tabIndex={-1} className="r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl">{week.news}</h2>
              <div role="group" aria-labelledby="how-much" className="mt-auto pt-10">
                <p id="how-much" className="text-lg text-[var(--r-ink-2)]">How much cash do you keep ready?</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {CHOICES.map((c) => (
                    <button key={c.cash} disabled={busy} onClick={() => choose(c.cash)}
                      className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--r-ink)] p-4 text-left transition-colors duration-200 hover:bg-[var(--r-ink)] hover:text-[var(--r-canvas)] disabled:cursor-wait sm:block sm:p-5">
                      <span>
                        <span className="block text-lg font-medium">{c.label}</span>
                        <span className="mt-1 block tabular-nums">{whole(c.cash)}</span>
                      </span>
                      <span className="block text-right text-sm tabular-nums opacity-75 sm:mt-4 sm:text-left">You earn {whole(earns(c.cash))}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : stage === "result" && result ? (
            <>
              <p className="mb-2 font-medium">{late > 0 ? "You lose one trust point." : "Everyone is paid on time."}</p>
              <h2 ref={heading} tabIndex={-1} className="r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl">
                Savers ask for {whole(result.asked)}.{late > 0 && ` You are ${whole(late)} short.`}
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">
                {week.why} {late > 0 ? "They get the rest a week late, when you bring money back from your investments." : `Your investments earned ${whole(result.earned)}.`}
              </p>
              <div className="mt-8">
                <MoneyPicture picture={{ kind: "blocks", total: result.asked, each: result.asked / 10, solid: result.paid, solidLabel: `Paid on time, ${whole(result.paid)}`, restLabel: late > 0 ? `Paid late, ${whole(late)}` : undefined }} />
              </div>
              <div className="mt-auto pt-10"><button onClick={next} className="r-btn r-btn-primary min-w-32 justify-center">{trust === 0 || at === WEEKS - 1 ? "See how you did" : "Next week"}</button></div>
            </>
          ) : (
            <>
              <h2 ref={heading} tabIndex={-1} className="r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl">{ending.say}</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">{ending.note}</p>
              {best && <p className="mt-4 text-[var(--r-ink-2)]">Your best game: {whole(best.earned)} with {best.trust} of {TRUST} trust points left.</p>}
              <div className="mt-auto pt-10">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button onClick={begin} disabled={busy} className="r-btn r-btn-primary justify-center">{busy ? "Opening…" : "Play again"}</button>
                  {won && <button onClick={share} className={quiet}>{copied ? "Copied" : "Copy my result"}</button>}
                </div>
                <p className="mt-6 max-w-xl border-t border-[var(--r-line)] pt-4 text-sm leading-relaxed text-[var(--r-ink-3)]">
                  Our fund code paid the savers in this game. The news and the amounts are made up. We assume investments earn 17% a year, cash earns nothing, and money can always be brought back in a week. New savings refill the fund each week.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
