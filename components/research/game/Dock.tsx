"use client";

import { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Coins, Landmark, Lock, Minus, PiggyBank, Plus, Send, Zap } from "lucide-react";
import { Engine, Event, PEOPLE, PersonId, SAVERS, Snapshot, dateOf, naira, toWad, waitDays } from "@/lib/research/sandbox/engine";
import { Avatar } from "./people";

const ZERO = BigInt(0);
const n = (v: bigint) => Number(v) / 1e18;
const money = (v: number) => naira(v, Number.isInteger(v) ? 0 : 2);

type ActionId = "save" | "withdraw" | "sell" | "send" | "collect" | "invest" | "back" | "pause" | "fundmaker";
type Choice = { amount: number; to: PersonId; limit: number; rest: boolean; reason: string; days: number };

const ACTIONS: Record<ActionId, { label: string; blurb: string; icon: typeof PiggyBank }> = {
  save: { label: "Save", blurb: "Put money in the fund", icon: PiggyBank },
  withdraw: { label: "Withdraw", blurb: "Join the line, paid in days", icon: ArrowDownToLine },
  sell: { label: "Quick sell", blurb: "Sell to the market maker", icon: Zap },
  send: { label: "Send", blurb: "Give units to a friend", icon: Send },
  collect: { label: "Collect", blurb: "Take your income", icon: Coins },
  invest: { label: "Invest cash", blurb: "Put the fund's cash to work", icon: Landmark },
  back: { label: "Bring back", blurb: "Return cash to the fund", icon: ArrowUpFromLine },
  pause: { label: "Turn pause key", blurb: "Takes two keys to pause", icon: Lock },
  fundmaker: { label: "Add cash", blurb: "Give the maker buying power", icon: Plus },
};

const SAVER_MOVES: ActionId[] = ["save", "withdraw", "sell", "send", "collect"];
const MENU: Record<PersonId, ActionId[]> = {
  ada: SAVER_MOVES,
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
    case "save": return { button: `Drop ${a} into the fund`, done: `${me} saved ${a}` };
    case "withdraw": return { button: `Ask for ${a} back`, done: `${me} asked to withdraw ${a}` };
    case "sell": return { button: `Put ${a} up for sale`, done: `${me} placed a sell order for ${a}` };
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

export default function Dock({ who, want, snap, version, busy, run, perform }: {
  /** The move the walk-through is asking for, selected from the start. */
  want?: ActionId;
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
    ? { ok: false, lines: [max <= 0 ? "There is nothing to use for this yet." : "Slide to choose an amount."] }
    : hint?.action === action ? hint : null; // never show another move's answer

  const choose = (a: ActionId) => { if (a === action) return; setAction(a); setAmount(range(a, who, snap).start); };
  const step = max > 200_000 ? 10_000 : max > 20_000 ? 1_000 : max > 1_000 ? 100 : 1;
  const pill = (on: boolean) => `min-h-11 cursor-pointer rounded-full border px-4 text-sm transition-colors ${on ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-[var(--r-canvas)]" : "border-[var(--r-line)] bg-white hover:border-[var(--r-ink)]"}`;
  const nudge = "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--r-line)] bg-white hover:border-[var(--r-ink)]";
  const words = sentence(action, who, choice);
  const ready = !busy && !empty && hint?.key === key && hint.ok;

  return (
    <section aria-label={`${PEOPLE[who].name}'s moves`} className="rounded-2xl border-2 border-[var(--r-ink)] bg-white p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <Avatar id={who} size="sm" />
        <h3 className="r-display text-xl">{PEOPLE[who].name}: pick a move</h3>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {MENU[who].map((id) => {
          const A = ACTIONS[id];
          const on = action === id;
          return (
            <button key={id} aria-pressed={on} onClick={() => choose(id)}
              className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-left transition-colors ${on ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-[var(--r-canvas)]" : "border-[var(--r-line)] bg-[var(--r-canvas)] hover:border-[var(--r-ink)]"}`}>
              <span className="flex items-center gap-2 font-medium leading-tight"><A.icon size={18} aria-hidden="true" />{A.label}</span>
              <span className={`mt-0.5 block text-xs ${on ? "opacity-80" : "text-[var(--r-ink-3)]"}`}>{A.blurb}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          {needs && (
            <div>
              <div className="flex items-center gap-3">
                <button type="button" className={nudge} aria-label="Less" onClick={() => setAmount(Math.max(0, value - step))}><Minus size={18} /></button>
                <output className="r-display min-w-0 flex-1 text-center text-3xl tabular-nums sm:text-4xl">{money(value)}</output>
                <button type="button" className={nudge} aria-label="More" onClick={() => setAmount(Math.min(max, value + step))}><Plus size={18} /></button>
              </div>
              <input type="range" aria-label="Amount in naira" min={0} max={Math.max(max, 1)} step={1} value={value} disabled={max <= 0}
                onChange={(e) => { const v = Number(e.target.value); setAmount(v >= max ? max : Math.round(v / step) * step); }}
                className="mt-2 h-11 w-full cursor-pointer accent-[#111111]" />
              <div className="flex flex-wrap justify-center gap-2">
                {([["¼", 0.25], ["Half", 0.5], ["¾", 0.75], ["All", 1]] as const).map(([label, f]) => (
                  <button type="button" key={label} className={pill(max > 0 && value === Math.floor(max * f))} onClick={() => setAmount(Math.floor(max * f))}>{label}</button>
                ))}
              </div>
            </div>
          )}

          {action === "send" && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Send to">
              <span className="r-mono text-[var(--r-ink-3)]">To</span>
              {SAVERS.filter((s) => s !== who).map((s) => (
                <button key={s} aria-pressed={opts.to === s} className={`${pill(opts.to === s)} flex items-center gap-2 pl-2`} onClick={() => setOpts({ ...opts, to: s })}>
                  <Avatar id={s} size="sm" />{PEOPLE[s].name}
                </button>
              ))}
            </div>
          )}

          {action === "sell" && (
            <>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Worst discount you accept">
                <span className="r-mono text-[var(--r-ink-3)]">Worst price I take</span>
                {[0.5, 1, 2].map((l) => (
                  <button key={l} aria-pressed={opts.limit === l} className={pill(opts.limit === l)} onClick={() => setOpts({ ...opts, limit: l })}>{l}% off</button>
                ))}
              </div>
              <button type="button" role="switch" aria-checked={opts.rest} onClick={() => setOpts({ ...opts, rest: !opts.rest })} className="flex min-h-11 cursor-pointer items-center gap-3 text-left text-sm">
                <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${opts.rest ? "bg-[#1f6f4a]" : "bg-[#8d8b85]"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-[left] ${opts.rest ? "left-[22px]" : "left-0.5"}`} />
                </span>
                Whatever does not sell joins the withdrawal line
              </button>
            </>
          )}

          {action === "pause" && (
            <>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Reason for the pause">
                {REASONS.map((r) => (
                  <button key={r} aria-pressed={opts.reason === r} className={pill(opts.reason === r)} onClick={() => setOpts({ ...opts, reason: r })}>{r}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Length of the pause">
                {[1, 3, 5, 10].map((d) => (
                  <button key={d} aria-pressed={opts.days === d} className={pill(opts.days === d)} onClick={() => setOpts({ ...opts, days: d })}>{d} working day{d > 1 ? "s" : ""}</button>
                ))}
              </div>
              <p className="text-sm text-[var(--r-ink-3)]">Both keys must carry the same reason and length, within a day of each other.</p>
            </>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl bg-[var(--r-canvas)] p-4">
          <div aria-live="polite">
            <p className="r-mono text-[var(--r-ink-3)]">{shown && !shown.ok ? "Not possible yet" : "If you do this"}</p>
            {shown
              ? shown.lines.map((l) => <p key={l} className={`mt-1 text-sm ${shown.ok ? "" : "text-red-800"}`}>{l}</p>)
              : <p className="mt-1 text-sm text-[var(--r-ink-3)]">Working it out…</p>}
          </div>
          <button type="button" className="r-btn r-btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-40" disabled={!ready}
            onClick={() => { const [fn, args] = call(action, who, choice); perform(words.done, who, fn, args); }}>
            {words.button}
          </button>
        </div>
      </div>
    </section>
  );
}
