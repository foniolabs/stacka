"use client";

import { Snapshot, dateOf, nameOf } from "@/lib/research/sandbox/engine";
import { Change, ZERO, figure, num } from "./figures";

const FLOOR = 10; // % of what it owes that the manager must leave as ready cash

type Line = { label: string; now: bigint; was?: bigint };

function Side({ title, lines, total }: { title: string; lines: Line[]; total: string }) {
  const sum = (k: "now" | "was") => lines.reduce<bigint | undefined>((s, l) => (s === undefined || l[k] === undefined ? undefined : s + l[k]!), ZERO);
  return (
    <tbody>
      <tr>
        <th scope="rowgroup" colSpan={3} className="pb-1 pt-4 text-left text-sm font-medium">{title}</th>
      </tr>
      {[...lines, { label: total, now: sum("now")!, was: sum("was") }].map((l, i) => {
        const last = i === lines.length;
        return (
          <tr key={l.label} className={last ? "border-t border-[var(--r-ink)] font-medium" : "border-t border-[var(--r-line)]"}>
            <th scope="row" className={`py-2 text-left text-sm ${last ? "font-medium" : "font-normal text-[var(--r-ink-2)]"}`}>{l.label}</th>
            <td className="w-28 py-2 text-right tabular-nums">{figure(l.now)}</td>
            <td className="w-24 py-2 text-right"><Change now={l.now} was={l.was} /></td>
          </tr>
        );
      })}
    </tbody>
  );
}

/** The fund's books: what it holds, what it owes, and who is waiting. */
export default function Statement({ snap, prev }: { snap: Snapshot; prev: Snapshot | null }) {
  const queue = snap.queue.filter((q) => q.left > ZERO);
  const open = snap.orders.filter((o) => o.status === 0);
  const owed = num(snap.supply) + num(snap.waiting);
  const held = num(snap.fundCash) + num(snap.invested);
  const ready = owed > 0 ? (num(snap.fundCash) / owed) * 100 : null;

  return (
    <section aria-label="The fund">
      <h3 className="r-display text-xl">Statement of the fund</h3>
      <table className="mt-1 w-full border-collapse">
        <thead className="text-xs text-[var(--r-ink-3)]">
          <tr>
            <td />
            <th scope="col" className="text-right font-normal">₦</th>
            <th scope="col" className="text-right font-normal">Change</th>
          </tr>
        </thead>
        <Side title="What it holds" total="Total held" lines={[
          { label: "Ready cash", now: snap.fundCash, was: prev?.fundCash },
          { label: "Out in investments", now: snap.invested, was: prev?.invested },
        ]} />
        <Side title="What it owes" total="Total owed" lines={[
          { label: "Savings in the fund", now: snap.supply, was: prev?.supply },
          { label: "Withdrawals not yet paid", now: snap.waiting, was: prev?.waiting },
        ]} />
      </table>
      {Math.abs(held - owed) >= 0.5 && (
        <p className="mt-2 text-xs leading-relaxed text-[var(--r-ink-3)]">
          The two totals differ because income is paid out of ready cash, and this model does not add back what the investments earn.
        </p>
      )}

      <div className="mt-6">
        <p className="flex items-baseline justify-between text-sm">
          <span className="font-medium">Ready cash, as a share of what it owes</span>
          <span className="tabular-nums">{ready === null ? "–" : `${Number(ready.toFixed(1))}%`}</span>
        </p>
        <div aria-hidden="true" className="relative mt-3">
          <div className="h-2.5 overflow-hidden rounded-full border border-[var(--r-ink)]">
            <div className="h-full origin-left bg-[var(--r-ink)] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${Math.min(ready ?? 0, 100) / 100})` }} />
          </div>
          <span className="absolute -bottom-2 -top-2 w-px bg-[var(--r-ink)]" style={{ left: `${FLOOR}%` }} />
        </div>
        <p className="mt-3 text-xs text-[var(--r-ink-3)]">The mark is at {FLOOR}%. The manager cannot invest below it.</p>
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-medium">Waiting to be paid</h4>
        {queue.length === 0 ? (
          <p className="mt-2 border-t border-[var(--r-line)] pt-2 text-sm text-[var(--r-ink-3)]">Nobody is waiting.</p>
        ) : (
          <ol className="mt-2 text-sm">
            {queue.map((q, i) => (
              <li key={`${q.holder}-${q.asked}-${i}`} className="flex justify-between gap-3 border-t border-[var(--r-line)] py-2 tabular-nums">
                <span>{nameOf(q.holder)}<span className="text-[var(--r-ink-3)]">, due {dateOf(q.due)}</span></span>
                <span>{figure(q.left)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {open.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium">For sale tonight</h4>
          <ol className="mt-2 text-sm">
            {open.map((o) => (
              <li key={o.id} className="flex justify-between gap-3 border-t border-[var(--r-line)] py-2 tabular-nums">
                <span>{nameOf(o.seller)}</span><span>{figure(o.units)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
