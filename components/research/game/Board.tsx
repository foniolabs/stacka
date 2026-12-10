"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Lock, Ticket } from "lucide-react";
import { PEOPLE, PersonId, SAVERS, Snapshot, dateOf, naira, nameOf } from "@/lib/research/sandbox/engine";
import { Avatar } from "./people";

const ZERO = BigInt(0);
const n = (v: bigint) => Number(v) / 1e18;
const short = (v: bigint) => naira(v, n(v) >= 1000 || v === ZERO ? 0 : 2);

type Props = { snap: Snapshot; who: PersonId; spotlight: PersonId | "time" | null; pick: (id: PersonId) => void };

const card = "relative cursor-pointer rounded-2xl border-2 bg-white p-3 text-left transition-[border-color,box-shadow] duration-200";
const ring = (on: boolean) =>
  on ? "border-[var(--r-ink)] shadow-[0_10px_30px_-16px_rgba(17,17,17,0.55)]" : "border-[var(--r-line)] hover:border-[var(--r-ink)]";

function NextMove({ show }: { show: boolean }) {
  return show ? <span className="absolute -top-2.5 right-3 rounded-full bg-[#9a5b00] px-2 py-0.5 text-xs font-medium text-white">Next move</span> : null;
}

/** The table: savers on the left, the fund in the middle, the people who run it on the right. */
export default function Board({ snap, who, spotlight, pick }: Props) {
  const queue = snap.queue.filter((q) => q.left > ZERO);
  const open = snap.orders.filter((o) => o.status === 0);
  const total = n(snap.fundCash) + n(snap.invested);
  const cashPct = total > 0 ? (n(snap.fundCash) / total) * 100 : 0;
  const floorPct = total > 0 ? Math.min(100, ((n(snap.supply) + n(snap.waiting)) * 0.1 * 100) / total) : 0;
  const makerPct = Number(snap.makerPrice) / 1e16;

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1.35fr_1fr]">
      {/* savers */}
      <section aria-label="Savers" className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
        {SAVERS.map((id) => {
          const p = snap.people[id];
          return (
            <button key={id} data-station={`pocket:${id}`} onClick={() => pick(id)} aria-pressed={who === id} className={`${card} ${ring(who === id)}`}>
              <NextMove show={spotlight === id} />
              <span className="flex items-center gap-3">
                <Avatar id={id} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium leading-tight">{PEOPLE[id].name}</span>
                  <span className="block text-xs tabular-nums text-[var(--r-ink-3)]">Pocket {short(p.pocket)}</span>
                </span>
                <span className="text-right" data-station={`units:${id}`}>
                  <span className="block text-xs text-[var(--r-ink-3)]">In the fund</span>
                  <span className="r-display block text-xl tabular-nums">{short(p.units)}</span>
                </span>
              </span>
              <span className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs tabular-nums">
                <span className="text-[#1f6f4a]">Income {naira(p.income)}</span>
                {p.waiting > ZERO && <span className="text-[#9a5b00]">Waiting {short(p.waiting)}</span>}
              </span>
            </button>
          );
        })}
      </section>

      {/* the fund */}
      <section aria-label="The fund" data-station="fund" className={`relative order-first flex flex-col rounded-2xl border-2 p-4 lg:order-none ${snap.paused ? "border-red-700 bg-red-50" : "border-[var(--r-ink)] bg-white"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="r-display text-2xl">The fund</h3>
          <span role="status" className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${snap.paused ? "bg-red-700 text-white" : "bg-[#e4f1ea] text-[#17573a]"}`}>
            {snap.paused ? <Lock size={13} /> : <Check size={13} />}
            {snap.paused ? `Paused until ${dateOf(snap.pausedUntil)}` : "Open"}
          </span>
        </div>
        {snap.paused && <p className="mt-1 text-sm text-red-900">{snap.pauseReason}</p>}
        <p className="mt-1 text-sm text-[var(--r-ink-3)]">Savers own {short(snap.supply)}</p>

        {/* vault: what share of the money is ready cash */}
        <div className="mt-3 flex gap-4">
          <div className="relative min-h-32 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--r-ink)] bg-[var(--r-canvas)]" role="img"
            aria-label={`Ready cash ${short(snap.fundCash)}, invested ${short(snap.invested)}`}>
            <motion.div className="absolute inset-x-0 bottom-0 bg-[#1f6f4a]" initial={false} animate={{ height: `${cashPct}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
            {floorPct > 0 && <div className="absolute inset-x-0 border-t-2 border-dashed border-[#c77700]" style={{ bottom: `${floorPct}%` }} />}
          </div>
          <dl className="min-w-0 flex-1 space-y-1.5 text-sm">
            <div data-station="invest">
              <dt className="r-mono text-[var(--r-ink-3)]">Out in investments</dt>
              <dd className="r-display text-xl tabular-nums">{short(snap.invested)}</dd>
            </div>
            <div>
              <dt className="r-mono flex items-center gap-1.5 text-[var(--r-ink-3)]"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-[#1f6f4a]" />Ready cash</dt>
              <dd className="r-display text-xl tabular-nums">{short(snap.fundCash)}</dd>
            </div>
            <div>
              <dd className="text-xs text-[var(--r-ink-3)]">Dashed line: the 10% the manager must leave as cash.</dd>
            </div>
          </dl>
        </div>

        <div className="mt-3 border-t border-[var(--r-line)] pt-2">
          <p className="r-mono text-[var(--r-ink-3)]">Withdrawal line</p>
          {queue.length === 0 ? (
            <p className="mt-1 text-sm text-[var(--r-ink-3)]">Nobody is waiting.</p>
          ) : (
            <ol className="mt-2 flex flex-wrap gap-2">
              <AnimatePresence initial={false}>
                {queue.map((q) => (
                  <motion.li key={`${q.holder}-${q.asked}-${q.due}-${q.left}`} layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="rounded-lg border border-dashed border-[#9a5b00] bg-[#fdf3e1] px-3 py-1.5 text-xs">
                    <span className="flex items-center gap-1.5 font-medium"><Ticket size={13} aria-hidden="true" />{nameOf(q.holder)} {short(q.left)}</span>
                    <span className="flex items-center gap-1.5 text-[var(--r-ink-3)]"><Clock size={12} aria-hidden="true" />due {dateOf(q.due)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
        </div>
      </section>

      {/* the people who run it */}
      <section aria-label="Who runs the fund" className="grid grid-cols-1 content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
        <button data-station="maker" onClick={() => pick("maker")} aria-pressed={who === "maker"} className={`${card} ${ring(who === "maker")}`}>
          <NextMove show={spotlight === "maker"} />
          <span className="flex items-center gap-3"><Avatar id="maker" /><span className="font-medium leading-tight">Market maker</span></span>
          <span className="r-mono mt-1.5 block text-[var(--r-ink-3)]">Cash to buy with</span>
          <span className="r-display block text-2xl tabular-nums">{short(snap.makerCash)}</span>
          <span className="mt-1 inline-block rounded-full bg-[var(--r-canvas)] px-2.5 py-0.5 text-xs">buys at {makerPct.toFixed(2)}% off</span>
          {open.map((o) => (
            <motion.span key={o.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
              className="mt-2 flex items-center gap-1.5 rounded-lg border border-dashed border-[#8b2f3f] px-2 py-1 text-xs">
              <Ticket size={13} aria-hidden="true" />{nameOf(o.seller)} sells {short(o.units)} tonight
            </motion.span>
          ))}
        </button>
        {(["manager", "trustee"] as const).map((id) => {
          const signed = snap.signed[id];
          return (
            <button key={id} data-station={id} onClick={() => pick(id)} aria-pressed={who === id} className={`${card} ${ring(who === id)}`}>
              <NextMove show={spotlight === id} />
              <span className="flex items-center gap-3"><Avatar id={id} /><span>
              <span className="block font-medium leading-tight">{PEOPLE[id].name}</span>
              <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs ${signed ? "bg-[#9a5b00] text-white" : "bg-[var(--r-canvas)] text-[var(--r-ink-3)]"}`}>
                {signed ? <Check size={12} aria-hidden="true" /> : <Lock size={12} aria-hidden="true" />}{signed ? "Pause key turned" : "Holds a pause key"}
              </span>
              </span></span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
