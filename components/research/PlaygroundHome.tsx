"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ADDRESSES, CHAIN } from "@/lib/research/playground";
import { clearProgress, useProgress } from "@/lib/research/progress";
import { GAMES, GAME_IDS, LEVELS } from "@/lib/research/sandbox/games";
import { QUESTIONS, type QuestionId } from "@/lib/research/sandbox/questions";
import Tale from "./game/Tale";

const opening = () => <p className="mx-auto max-w-6xl px-4 py-16 text-[var(--r-ink-3)] sm:px-6 lg:px-8">Opening…</p>;
const Sandbox = dynamic(() => import("./Sandbox"), { ssr: false, loading: opening });
const LiveGame = dynamic(() => import("./game/LiveGame"), { ssr: false, loading: opening });
const Playground = dynamic(() => import("./Playground"), { ssr: false, loading: opening });

type View = "home" | "run-the-fund" | "save-together" | "full-fund" | "test-network" | QuestionId;
const VIEWS: string[] = ["run-the-fund", "save-together", "full-fund", "test-network", ...QUESTIONS.map((q) => q.id)];
const readHash = (): View => {
  const h = window.location.hash.slice(1);
  return VIEWS.includes(h) ? (h as View) : "home";
};

const quiet = "min-h-11 cursor-pointer underline underline-offset-4 hover:no-underline";

/** The question picker. Each view has its own #address, so the back button works and a question can be shared. */
export default function PlaygroundHome() {
  const [view, setView] = useState<View>("home");
  const { guesses, wins } = useProgress();
  const done = QUESTIONS.filter((q) => guesses[q.id] !== undefined).length;
  const right = QUESTIONS.filter((q) => guesses[q.id]).length;

  useEffect(() => {
    const sync = () => { setView(readHash()); window.scrollTo(0, 0); };
    if (window.location.hash) sync();
    // the Playground link in the site menu drops the #address without telling the page
    const menu = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (a && a.pathname.replace(/\/$/, "") === window.location.pathname.replace(/\/$/, "") && !a.hash) setView("home");
    };
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", menu);
    return () => { window.removeEventListener("hashchange", sync); document.removeEventListener("click", menu); };
  }, []);

  const open = (v: View) => window.location.assign(v === "home" ? "#" : `#${v}`);
  const home = () => open("home");

  if (view === "full-fund" || view === "test-network") {
    return (
      <>
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
          <button onClick={home} className={`${quiet} text-sm`}>Back to the questions</button>
          <h1 className="r-display mt-2 text-3xl sm:text-4xl">{view === "full-fund" ? "The full fund" : "The real test network"}</h1>
          <p className="mt-3 max-w-2xl text-[var(--r-ink-2)]">
            {view === "full-fund"
              ? "Play every person in the fund and see all of its books. This is the detailed version, for people who work with funds or want to check ours."
              : "The same fund on a public test network, shared with other visitors. You need a browser wallet and free test ETH for fees."}
          </p>
          {view === "test-network" && (
            <p className="mt-3 break-all text-sm text-[var(--r-ink-3)]">
              Fund <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.fund}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.fund}</a>
              <br />Test naira <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.naira}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.naira}</a>
            </p>
          )}
        </div>
        {view === "full-fund" ? <Sandbox /> : <Playground />}
      </>
    );
  }

  const game = GAME_IDS.find((g) => GAMES[g].hash === view);
  if (game) return <LiveGame key={game} game={game} home={home} other={() => open(GAMES[game === "manager" ? "group" : "manager"].hash)} />;
  if (view !== "home") return <Tale key={view} id={view as QuestionId} home={home} open={open} />;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <h1 className="r-display max-w-3xl text-balance text-4xl sm:text-5xl">What would happen to your money?</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--r-ink-2)]">
        Imagine your savings are in a tokenized fund: a savings fund that keeps its records on a shared digital ledger. Guess what happens, then play it out as the fund manager or as a group saving together. The money is pretend.
      </p>

      <div className="mt-10 flex min-h-8 items-baseline justify-between gap-4">
        <h2 className="text-lg font-medium">Guess what happens</h2>
        <p className="text-right text-[var(--r-ink-3)]">{done === 0 ? "4 questions" : `${right} of ${QUESTIONS.length} guessed right`}</p>
      </div>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {QUESTIONS.map((q) => (
          <li key={q.id}>
            <button onClick={() => open(q.id)}
              className="group flex h-full min-h-36 w-full cursor-pointer flex-col justify-between gap-6 rounded-2xl border border-[var(--r-line)] bg-[#faf9f6] p-6 text-left transition-colors duration-200 hover:border-[var(--r-ink)]">
              <span className="r-display text-balance text-2xl sm:text-[1.75rem]">{q.title}</span>
              <span className="flex items-end justify-between gap-4 text-[var(--r-ink-3)]">
                {guesses[q.id] === undefined ? q.sub : (
                  <span className="flex items-center gap-2 text-[var(--r-ink)]">
                    {guesses[q.id] && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--r-ink)] text-white"><Check size={14} strokeWidth={2.5} aria-hidden="true" /></span>}
                    {guesses[q.id] ? "You guessed right" : "Answered, not your guess"}
                  </span>
                )}
                <ArrowRight size={20} aria-hidden="true" className="shrink-0 text-[var(--r-ink)] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-lg font-medium">Then play both sides</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {GAME_IDS.map((id) => {
          const levels = LEVELS[id].filter((_, i) => wins[id]?.[i]).length;
          return (
            <li key={id}>
              <button onClick={() => open(GAMES[id].hash)} className="r-card flex h-full min-h-72 w-full cursor-pointer flex-col justify-between gap-8 p-6 text-left sm:p-8">
                <span>
                  <span className="block text-[var(--r-ink-3)]">{GAMES[id].who}</span>
                  <span className="r-display mt-2 block text-3xl sm:text-4xl">{GAMES[id].title}</span>
                  <span className="mt-3 block text-lg leading-relaxed text-[var(--r-ink-2)]">{GAMES[id].pitch}</span>
                </span>
                <span className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <span className="r-btn r-btn-primary">{levels ? "Keep playing" : "Play"}</span>
                  <span className="text-[var(--r-ink-2)]">{levels ? `${levels} of ${LEVELS[id].length} levels won` : `${LEVELS[id].length} levels, under a minute each`}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-12 border-t border-[var(--r-line)] pt-6 text-sm text-[var(--r-ink-3)]">
        <p>
          Work with funds? <button onClick={() => open("full-fund")} className="cursor-pointer py-2 text-[var(--r-ink)] underline underline-offset-4 hover:no-underline">Open the full fund</button>, or use it on a <button onClick={() => open("test-network")} className="cursor-pointer py-2 text-[var(--r-ink)] underline underline-offset-4 hover:no-underline">real test network</button>.
        </p>
        <p className="mt-2 max-w-3xl leading-relaxed">
          The answers come from our own fund code, so they show our rules, not those of a fund you can buy today. This is unaudited research, not a product and not an offer. Real operation would need SEC authorisation and a licensed fund manager. <Link className="underline" href="/method/open-models-and-code">Source and tests</Link>.
        </p>
        {(done > 0 || GAME_IDS.some((g) => wins[g]?.length)) && <p className="mt-2">Your score is saved only in this browser. <button onClick={clearProgress} className="cursor-pointer py-2 underline underline-offset-4 hover:no-underline">Clear my score</button></p>}
      </div>
    </div>
  );
}
