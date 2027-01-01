"use client";

import { useEffect, useState } from "react";
import { Engine, Event, PEOPLE, PersonId, SAVERS, Snapshot, dateOf, naira, toWad, waitDays } from "@/lib/research/sandbox/engine";

const ZERO = BigInt(0);
const n = (v: bigint) => Number(v) / 1e18;
const money = (v: number) => naira(v, Number.isInteger(v) ? 0 : 2);

type ActionId = "save" | "withdraw" | "sell" | "send" | "collect" | "invest" | "back" | "pause" | "fundmaker";
type Choice = { amount: number; to: PersonId; limit: number; rest: boolean; reason: string; days: number };

const ACTIONS: Record<ActionId, { label: string; blurb: string;  }> = {
  save: { label: "Save", blurb: "Put money into the fund" },
  withdraw: { label: "Withdraw", blurb: "Ask the fund for money back. Paid on a due date, in a few days" },
  sell: { label: "Quick sell", blurb: "Sell to the market maker for cash tonight, at a small discount" },
  send: { label: "Send", blurb: "Pass savings in the fund to another saver" },
  collect: { label: "Collect", blurb: "Take out the income earned so far" },
  invest: { label: "Invest cash", blurb: "Put the fund's cash to work" },
  back: { label: "Bring back", blurb: "Return cash to the fund" },
  pause: { label: "Turn pause key", blurb: "The fund pauses only when two keys are turned" },
  fundmaker: { label: "Add cash", blurb: "Give the maker buying power" },
};

const SAVER_MOVES: ActionId[] = ["save", "withdraw", "sell", "send", "collect"];
const MENU: Record<PersonId, ActionId[]> = {
  amina: SAVER_MOVES,
  bola: SAVER_MOVES,
  chidi: SAVER_MOVES,
  manager: ["invest", "back", "pause"],
  trustee: ["pause"],
  maker: ["fundmaker"],
};

const NEEDS_AMOUNT: ActionId[] = ["save", "withdraw", "sell", "send", "invest", "back", "fundmaker"];
const REASONS = ["Bank default under review", "Market closure", "System outage"];

/** The most that makes sense for a move, and where the slider starts. */
function range(action: ActionId, who: PersonId, snap: Snapshot): { max: number; start: number } {
  const p = snap.people[who];
  if (action === "withdraw" || action === "send" || action === "sell") {
    const free = Math.floor(n(p.units - p.onOrder));
    return { max: free, start: Math.floor(free / 5) };
  }
  if (action === "invest") return { max: Math.floor(n(snap.fundCash)), start: Math.floor(n(snap.fundCash) / 2) };
  if (action === "back") {
    const m = Math.floor(Math.min(n(snap.invested), n(p.pocket)));
    return { max: m, start: m };
  }
  const max = Math.min(1_000_000, Math.floor(n(p.pocket)));
  return { max, start: Math.min(max, action === "fundmaker" ? 60_000 : 100_000) };
}

function call(action: ActionId, who: PersonId, c: Choice): [string, unknown[]] {
  const a = toWad(c.amount);
  switch (action) {
    case "save": return ["subscribe", [a]];
    case "withdraw": return ["requestRedemption", [a]];
    case "sell": return ["placeSellOrder", [a, toWad(c.limit / 100), c.rest]];
    case "send": return ["transfer", [PEOPLE[c.to].address, a]];
    case "collect": return ["claimIncome", []];
    case "invest": return ["playMoveToInvestments", [a]];
    case "back": return ["playReturnFromInvestments", [a]];
    case "fundmaker": return ["playFundMaker", [a]];
    case "pause": return [who === "trustee" ? "playSignPauseAsTrustee" : "playSignPauseAsManager", [c.reason, BigInt(c.days)]];
  }
}

function sentence(action: ActionId, who: PersonId, c: Choice): { button: string; done: string } {
  const me = PEOPLE[who].name;
  const a = money(c.amount);
  switch (action) {
    case "save": return { button: `Save ${a}`, done: `${me} saved ${a}` };
    case "withdraw": return { button: `Ask for ${a} back`, done: `${me} asked to withdraw ${a}` };
    case "sell": return { button: `Offer ${a} for sale`, done: `${me} placed a sell order for ${a}` };
    case "send": return { button: `Send ${a} to ${PEOPLE[c.to].name}`, done: `${me} sent ${a} to ${PEOPLE[c.to].name}` };
    case "collect": return { button: "Collect my income", done: `${me} collected income` };
    case "invest": return { button: `Invest ${a}`, done: `The manager invested ${a}` };
    case "back": return { button: `Bring back ${a}`, done: `The manager brought back ${a}` };
    case "fundmaker": return { button: `Give the maker ${a}`, done: `The market maker added ${a}` };
    case "pause": return { button: "Turn my pause key", done: `The ${who === "trustee" ? "trustee" : "fund manager"} turned a pause key` };
  }
}

/** Try the move on a throwaway copy of the contract and say what would happen. */
async function foresee(e: Engine, action: ActionId, who: PersonId, c: Choice): Promise<{ ok: boolean; lines: string[] }> {
  return e.dryRun(async () => {
    const [fn, args] = call(action, who, c);
    const before = action === "collect" ? await e.view<bigint>("pendingIncome", [PEOPLE[who].address]) : ZERO;
    const r = await e.send(PEOPLE[who].address, "fund", fn, args);
    if (!r.ok) return { ok: false, lines: [r.plain] };
    const find = (name: string, events: Event[] = r.events) => events.find((x) => x.name === name);
    const lines: string[] = [];
    const penalty = find("PenaltyCharged");
    if (penalty && (penalty.args.amount as bigint) > ZERO) lines.push(`Leaving early: ${naira(penalty.args.amount)} of the income goes to the savers who stay.`);
    if (action === "save") lines.push(`After 30 days that earns about ${naira((c.amount * 0.17 * 30) / 365)} (17% a year is a model assumption).`);
    if (action === "withdraw") {
      const req = find("RedemptionRequested");
      if (req) lines.push(`Paid on ${dateOf(Number(req.args.dueDay))} if cash allows, later if many withdraw today.`);
      if (!penalty) lines.push("No early-exit penalty.");
    }
    if (action === "sell") {
      const id = (await e.view<bigint>("ordersLength")) - BigInt(1);
      const sold = (await waitDays(e, 1)).find((x) => x.name === "SellOrderSettled" && x.args.id === id);
      if (sold && (sold.args.filled as bigint) > ZERO) lines.push(`If nothing else changes today: ${naira(sold.args.filled)} sells tonight at ${(Number(sold.args.discount) / 1e16).toFixed(2)}% off.`);
      else lines.push("As things stand, the market maker would not buy any of it.");
      if (sold && (sold.args.queued as bigint) > ZERO) lines.push(`${naira(sold.args.queued)} would join the withdrawal line.`);
    }
    if (action === "send" && !penalty) lines.push("No early-exit penalty.");
    if (action === "collect") {
      if (before < toWad(0.01)) return { ok: false, lines: ["There is no income to collect yet. Save, then end a few days."] };
      lines.push(`${naira(before)} goes into the pocket.`);
    }
    if (action === "invest") lines.push("The ready cash goes down. Withdrawals are paid from what is left.");
    if (action === "back") lines.push("The ready cash goes up.");
    if (action === "fundmaker") lines.push("The maker can buy more, and its price improves.");
    if (action === "pause") lines.push(find("Paused") ? "This is the second key: the fund pauses." : "One key alone does nothing. The other person must turn theirs.");
    return { ok: true, lines };
  });
}

export default function Dock({ who, want, quiet, snap, version, busy, run, perform }: {
  /** The move the walk-through is asking for, selected from the start. */
  want?: ActionId;
  /** The walk-through has the main button, so this one steps back. */
  quiet?: boolean;
  who: PersonId; snap: Snapshot; version: number; busy: boolean;
  run: <T>(task: (e: Engine) => Promise<T>) => Promise<T>;
  perform: (title: string, from: PersonId, fn: string, args: unknown[]) => void;
}) {
  const first = want ?? MENU[who][0];
  const [action, setAction] = useState<ActionId>(first);
  const [amount, setAmount] = useState(() => range(first, who, snap).start);
  const [opts, setOpts] = useState({ to: SAVERS.find((s) => s !== who) as PersonId, limit: 2, rest: true, reason: REASONS[0], days: 3 });
  const [hint, setHint] = useState<{ key: string; action: ActionId; ok: boolean; lines: string[] } | null>(null);

  const { max } = range(action, who, snap);
  const value = Math.max(0, Math.min(amount, max));
  const needs = NEEDS_AMOUNT.includes(action);
  const choice: Choice = { ...opts, amount: value };
  const empty = needs && value <= 0;
  const key = JSON.stringify([action, choice, version]);

  useEffect(() => {
    if (empty) return;
    let live = true;
    const t = setTimeout(() => {
      run((e) => foresee(e, action, who, choice))
        .then((h) => live && setHint({ key, action, ...h }))
        .catch(() => live && setHint({ key, action, ok: false, lines: ["Could not work that out. Try another amount."] }));
    }, 180);
    return () => { live = false; clearTimeout(t); };
    // `key` stands for the action, the choice and the contract state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const shown = empty
    ? { ok: false, lines: [max <= 0 ? "There is nothing to use for this yet." : "Choose an amount."] }
    : hint?.action === action ? hint : null; // never show another move's answer

  const choose = (a: ActionId) => { if (a === action) return; setAction(a); setAmount(range(a, who, snap).start); };
  const step = max > 200_000 ? 10_000 : max > 20_000 ? 1_000 : max > 1_000 ? 100 : 1;
  const box = (on: boolean) => `min-h-11 cursor-pointer rounded-full border px-4 text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${on ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-white" : "border-[var(--r-line)] hover:border-[var(--r-ink)]"}`;
  const words = sentence(action, who, choice);
  const ready = !busy && !empty && hint?.key === key && hint.ok;

  return (
    <section aria-label={`Instructions for ${PEOPLE[who].name}`} className="px-4 py-5 sm:px-5">
      <h3 className="r-display text-xl">{PEOPLE[who].name}: give an instruction</h3>

      <div role="group" aria-label="Instruction" className="mt-2 flex flex-wrap gap-x-3.5 border-b sm:gap-x-5 border-[var(--r-line)]">
        {MENU[who].map((id) => (
          <button key={id} aria-pressed={action === id} onClick={() => choose(id)}
            className={`-mb-px min-h-11 cursor-pointer border-b-2 text-sm transition-colors duration-200 sm:text-base ${action === id ? "border-[var(--r-ink)] font-medium" : "border-transparent text-[var(--r-ink-3)] hover:text-[var(--r-ink)]"}`}>
            {ACTIONS[id].label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-[var(--r-ink-3)]">{ACTIONS[action].blurb}.</p>

      <div className="mt-4 space-y-4">
        {needs && (
          <div>
            <div className="flex items-baseline justify-between text-sm">
              <label htmlFor="pg-amount" className="font-medium">Amount</label>
              <span className="tabular-nums text-[var(--r-ink-3)]">Up to {money(max)}</span>
            </div>
            <div className="mt-1 flex items-center rounded-xl border border-[var(--r-ink)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--r-ink)]">
              <span aria-hidden="true" className="text-2xl text-[var(--r-ink-3)]">₦</span>
              <input id="pg-amount" inputMode="numeric" autoComplete="off" disabled={max <= 0} value={value.toLocaleString("en-NG")}
                onChange={(e) => setAmount(Math.min(max, Number(e.target.value.replace(/\D/g, ""))))}
                className="h-14 w-full min-w-0 bg-transparent pl-2 text-right text-2xl tabular-nums !outline-none" />
            </div>
            <input type="range" aria-label="Amount, by sliding" min={0} max={Math.max(max, 1)} step={1} value={value} disabled={max <= 0}
              onChange={(e) => { const v = Number(e.target.value); setAmount(v >= max ? max : Math.round(v / step) * step); }}
              className="pg-range mt-1 w-full" />
            <div className="grid grid-cols-4 gap-2">
              {([["¼", 0.25], ["Half", 0.5], ["¾", 0.75], ["All", 1]] as const).map(([label, f]) => (
                <button type="button" key={label} disabled={max <= 0} className={box(max > 0 && value === Math.floor(max * f))} onClick={() => setAmount(Math.floor(max * f))}>{label}</button>
              ))}
            </div>
          </div>
        )}

        {action === "send" && (
          <div role="group" aria-label="Send to">
            <p className="text-sm font-medium">Send to</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAVERS.filter((s) => s !== who).map((s) => (
                <button key={s} aria-pressed={opts.to === s} className={box(opts.to === s)} onClick={() => setOpts({ ...opts, to: s })}>{PEOPLE[s].name}</button>
              ))}
            </div>
          </div>
        )}

        {action === "sell" && (
          <>
            <div role="group" aria-label="Largest discount you accept">
              <p className="text-sm font-medium">Largest discount you accept</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[0.5, 1, 2].map((l) => (
                  <button key={l} aria-pressed={opts.limit === l} className={box(opts.limit === l)} onClick={() => setOpts({ ...opts, limit: l })}>{l}%</button>
                ))}
              </div>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={opts.rest} onChange={(e) => setOpts({ ...opts, rest: e.target.checked })} className="h-5 w-5 shrink-0 cursor-pointer accent-[#111111]" />
              If some of it does not sell, withdraw that part from the fund
            </label>
          </>
        )}

        {action === "pause" && (
          <>
            <div role="group" aria-label="Reason for the pause">
              <p className="text-sm font-medium">Reason</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {REASONS.map((r) => (
                  <button key={r} aria-pressed={opts.reason === r} className={box(opts.reason === r)} onClick={() => setOpts({ ...opts, reason: r })}>{r}</button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Length of the pause, in working days">
              <p className="text-sm font-medium">Working days</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[1, 3, 5, 10].map((d) => (
                  <button key={d} aria-pressed={opts.days === d} className={box(opts.days === d)} onClick={() => setOpts({ ...opts, days: d })}>{d}</button>
                ))}
              </div>
            </div>
            <p className="text-sm text-[var(--r-ink-3)]">The manager and the trustee must both turn a key, with the same reason and length, within a day of each other.</p>
          </>
        )}

        <div aria-live="polite" className="min-h-16 border-t border-[var(--r-line)] pt-3 text-sm">
          <p className="font-medium">{shown && !shown.ok ? "Not possible yet" : "What will happen"}</p>
          {shown
            ? shown.lines.map((l) => <p key={l} className="mt-1 text-[var(--r-ink-2)]">{l}</p>)
            : <p className="mt-1 text-[var(--r-ink-3)]">Working it out…</p>}
        </div>
        <button type="button" disabled={!ready}
          className={`r-btn w-full justify-center disabled:cursor-not-allowed disabled:opacity-40 ${quiet ? "r-btn-ghost" : "r-btn-primary"}`}
          onClick={() => { const [fn, args] = call(action, who, choice); perform(words.done, who, fn, args); }}>
          {words.button}
        </button>
      </div>
    </section>
  );
}
