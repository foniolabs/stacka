"use client";

import { PEOPLE, PersonId, SAVERS, Snapshot } from "@/lib/research/sandbox/engine";
import { Change, ZERO, figure } from "./figures";

const OFFICES = ["maker", "manager", "trustee"] as const;
const DUTY: Record<(typeof OFFICES)[number], string> = {
  maker: "Buys from savers who want cash now",
  manager: "Invests the money. Holds a pause key",
  trustee: "Protects the savers. Holds a pause key",
};

type Props = { snap: Snapshot; prev: Snapshot | null; who: PersonId; pick: (id: PersonId) => void };

const row = (on: boolean) =>
  `block w-full cursor-pointer border-l-[3px] border-t border-t-[var(--r-line)] py-3 pl-3 pr-4 text-left transition-colors duration-200 sm:pl-4 sm:pr-5 ${on ? "border-l-[var(--r-ink)] bg-[var(--r-canvas)]" : "border-l-transparent hover:bg-[var(--r-canvas)]"}`;
const grid = "grid grid-cols-[3.5rem_repeat(3,minmax(0,1fr))] gap-x-2 sm:grid-cols-[5rem_repeat(3,minmax(0,1fr))] sm:gap-x-4";

/** Who can act. Savers are rows in an account book; the three offices sit under them. */
export default function Accounts({ snap, prev, who, pick }: Props) {
  const held = { maker: snap.makerCash, manager: null, trustee: null };
  return (
    <section aria-label="Accounts">
      <div className={`${grid} border-l-[3px] border-l-transparent pb-2 pl-3 pr-4 pt-4 text-xs text-[var(--r-ink-3)] sm:pl-4 sm:pr-5`} aria-hidden="true">
        <span>Saver</span>
        <span className="text-right">Pocket, ₦</span>
        <span className="text-right">In the fund, ₦</span>
        <span className="text-right">Income, ₦</span>
      </div>
      {SAVERS.map((id) => {
        const p = snap.people[id];
        const was = prev?.people[id];
        const cells: [string, bigint, bigint | undefined, number][] = [
          ["Pocket", p.pocket, was?.pocket, 0],
          ["In the fund", p.units, was?.units, 0],
          ["Income", p.income, was?.income, 2],
        ];
        return (
          <button key={id} onClick={() => pick(id)} aria-pressed={who === id} className={`${row(who === id)} !pb-1.5`}>
            <span className={grid}>
              <span className="font-medium">{PEOPLE[id].name}</span>
              {cells.map(([label, now, before, dp]) => (
                <span key={label} className="text-right tabular-nums">
                  <span className="sr-only">{label} </span>
                  <span className="block text-sm sm:text-base">{figure(now, dp)}</span>
                  <Change now={now} was={before} dp={dp} />
                </span>
              ))}
            </span>
            {p.waiting > ZERO && <span className="block text-xs text-[var(--r-ink-2)]">Waiting to be paid ₦{figure(p.waiting)}</span>}
          </button>
        );
      })}
      {OFFICES.map((id) => {
        const signed = id !== "maker" && snap.signed[id];
        const cash = held[id];
        return (
          <button key={id} onClick={() => pick(id)} aria-pressed={who === id} className={row(who === id)}>
            <span className="flex items-baseline justify-between gap-4">
              <span>
                <span className="block font-medium">{PEOPLE[id].name}</span>
                <span className="block text-xs text-[var(--r-ink-3)]">{DUTY[id]}</span>
              </span>
              {cash !== null && (
                <span className="shrink-0 text-right tabular-nums">
                  <span className="block text-sm sm:text-base"><span className="text-xs text-[var(--r-ink-3)]">Cash, ₦ </span>{figure(cash)}</span>
                  <span className="block text-xs text-[var(--r-ink-3)]">buys at {(Number(snap.makerPrice) / 1e16).toFixed(2)}% off</span>
                </span>
              )}
              {signed && <span className="shrink-0 rounded-full border border-[var(--r-ink)] px-2.5 py-0.5 text-xs font-medium">Key turned</span>}
            </span>
          </button>
        );
      })}
    </section>
  );
}
