"use client";

import { useEffect, useRef, useState } from "react";
import { QUESTIONS, type QuestionId } from "@/lib/research/sandbox/questions";
import { recordGuess } from "@/lib/research/progress";
import type { Scene } from "@/lib/research/sandbox/tales";
import MoneyPicture from "./MoneyPicture";

/** One question, answered a screen at a time: one sentence, one picture, one thing to press. */
export default function Tale({ id, home, open }: { id: QuestionId; home: () => void; open: (id: QuestionId | "save-together") => void }) {
  const [scenes, setScenes] = useState<Scene[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const question = QUESTIONS.find((q) => q.id === id)!;

  useEffect(() => {
    let live = true;
    import("@/lib/research/sandbox/tales")
      .then(({ TALES }) => TALES[id]())
      .then((s) => live && setScenes(s))
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [id]);

  const go = (to: number) => {
    setAt(to);
    // wait for the new screen, then bring the reader (and a screen reader) to its first line
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView({ block: "start" });
    });
  };

  const scene = scenes?.[at];
  const last = !!scenes && at === scenes.length - 1;
  const asked = scenes?.[at - 1]?.guess;
  const right = asked && guess === asked.right;
  const quiet = "min-h-11 cursor-pointer underline underline-offset-4 hover:no-underline";

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="flex items-center justify-between gap-4 text-sm text-[var(--r-ink-3)]">
        <h1>{question.title}</h1>
        <button onClick={home} className={`${quiet} shrink-0`}>All questions</button>
      </div>

      <div className="mt-3 flex min-h-[30rem] flex-col rounded-2xl border border-[var(--r-ink)] bg-[#faf9f6] p-6 sm:p-10">
        {failed ? (
          <p role="alert">This story could not open in your browser. Please try again, or pick another question.</p>
        ) : !scene ? (
          <p role="status" className="text-[var(--r-ink-3)]">Opening…</p>
        ) : (
          <>
            {scene.reveal && guess !== null && <p className="mb-2 font-medium">{right ? "You guessed right." : "Not quite."}</p>}
            <h2 ref={heading} tabIndex={-1} className="r-display max-w-xl text-balance text-[1.75rem] !leading-tight outline-none sm:text-4xl">{scene.say}</h2>
            {scene.note && <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">{scene.note}</p>}
            {scene.picture && <div className="mt-8"><MoneyPicture picture={scene.picture} /></div>}

            {last && (
              <div className="mt-8">
                <p className="text-sm text-[var(--r-ink-3)]">Try another question</p>
                <ul className="mt-2 border-b border-[var(--r-line)]">
                  {QUESTIONS.filter((q) => q.id !== id).map((q) => (
                    <li key={q.id}><button onClick={() => open(q.id)} className="min-h-12 w-full cursor-pointer border-t border-[var(--r-line)] py-3 text-left text-lg hover:underline hover:underline-offset-4">{q.title}</button></li>
                  ))}
                </ul>
                <button onClick={() => open("save-together")} className="r-btn r-btn-primary mt-6">Now try it with a savings group</button>
              </div>
            )}

            <div className="mt-auto pt-10">
              {scene.guess ? (
                <div role="group" aria-label="Your guess">
                  <p className="text-sm text-[var(--r-ink-3)]">What is your guess?</p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {scene.guess.options.map((o, i) => (
                      <button key={o} onClick={() => { setGuess(i); recordGuess(id, i === scene.guess!.right); go(at + 1); }} className="r-btn r-btn-ghost justify-center">{o}</button>
                    ))}
                  </div>
                  {at > 0 && <button onClick={() => go(at - 1)} className={`${quiet} mt-3`}>Back</button>}
                </div>
              ) : (
                <div className="flex items-center gap-6">
                  {last
                    ? <button onClick={() => { setGuess(null); go(0); }} className={quiet}>Play this again</button>
                    : <button onClick={() => go(at + 1)} className="r-btn r-btn-primary min-w-32 justify-center">Next</button>}
                  {at > 0 && !last && <button onClick={() => go(at - 1)} className={quiet}>Back</button>}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
