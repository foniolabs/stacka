/**
 * The four stories behind the questions. Each one plays itself out on the real fund
 * code first, then hands back its screens, so every figure a reader sees is a result.
 * The reader is "you"; Bola is another saver.
 */
import { Engine, Event, PEOPLE, PersonId, dateOf, naira, toWad, waitDays } from "./engine";
import type { QuestionId } from "./questions";

export type Picture =
  /** Blocks of money. The first `solid` naira are filled, the rest are empty. */
  | { kind: "blocks"; total: number; each: number; solid: number; solidLabel?: string; restLabel?: string }
  | { kind: "keys"; manager: boolean; trustee: boolean };

export type Scene = {
  say: string;
  note?: string;
  picture?: Picture;
  /** A question to answer before moving on. */
  guess?: { options: string[]; right: number };
  /** Set on the screen after a guess. */
  reveal?: boolean;
};

const num = (v: bigint) => Number(v) / 1e18;
const whole = (v: number) => naira(v, 0);

async function must(e: Engine, who: PersonId, fn: string, args: unknown[]): Promise<Event[]> {
  const r = await e.send(PEOPLE[who].address, "fund", fn, args);
  if (!r.ok) throw new Error(`${fn}: ${r.reason}`);
  return r.events;
}
const save = (e: Engine, who: PersonId, amount: number) => must(e, who, "subscribe", [toWad(amount)]);
const pocket = async (e: Engine, who: PersonId) => num(await e.view<bigint>("balanceOf", [PEOPLE[who].address], "naira"));
const income = async (e: Engine, who: PersonId) => num(await e.view<bigint>("pendingIncome", [PEOPLE[who].address]));
const sale = (events: Event[], id: number) => {
  const s = events.find((x) => x.name === "SellOrderSettled" && Number(x.args.id) === id)!;
  return { sold: num(s.args.filled), queued: num(s.args.queued), off: num(s.args.discount) };
};
const YOU: PersonId = "amina";

async function leaveEarly(): Promise<Scene[]> {
  /** Save ₦100,000, hold it, take it all out. */
  const hold = async (days: number) => {
    const e = await Engine.create();
    await save(e, YOU, 100_000);
    await save(e, "bola", 900_000);
    await waitDays(e, days);
    const earned = await income(e, YOU);
    const before = await pocket(e, YOU);
    await must(e, YOU, "requestRedemption", [toWad(100_000)]);
    const kept = await income(e, YOU);
    await waitDays(e, 21);
    return { earned, kept, back: (await pocket(e, YOU)) - before };
  };
  const early = await hold(10);
  const later = await hold(30);
  const cents = (v: number) => Math.round(v * 100) / 100;
  const lost = cents(early.earned) - cents(early.kept); // so the two parts add up to the total shown
  return [
    {
      say: "You put ₦100,000 in the fund.",
      note: "The fund lends the money out and you earn a little every day. We assume 17% a year.",
      picture: { kind: "blocks", total: 100_000, each: 10_000, solid: 100_000, solidLabel: "Your savings, ₦100,000" },
    },
    {
      say: "After 10 days you need it back. What happens?",
      note: `So far you have earned ${naira(early.earned)}.`,
      picture: { kind: "blocks", total: early.earned, each: early.earned / 4, solid: early.earned, solidLabel: `What you earned, ${naira(early.earned)}` },
      guess: { options: ["I lose some of my savings", "I lose part of what I earned", "I lose nothing"], right: 1 },
    },
    {
      reveal: true,
      say: `You get all ${whole(early.back)} back, but you lose a quarter of what you earned.`,
      note: `You keep ${naira(early.kept)}. The other ${naira(lost)} goes to the savers who stayed.`,
      picture: { kind: "blocks", total: early.earned, each: early.earned / 4, solid: early.kept, solidLabel: `You keep ${naira(early.kept)}`, restLabel: `Savers who stayed get ${naira(lost)}` },
    },
    {
      say: "If you wait 30 days, you lose nothing.",
      note: `You would have earned ${naira(later.earned)} and kept all of it.`,
      picture: { kind: "blocks", total: later.earned, each: later.earned / 4, solid: later.kept, solidLabel: `You keep ${naira(later.kept)}` },
    },
    { say: "Leaving early costs you some income, not your savings.", note: "The charge is there so that people who rush out do not make things worse for people who stay." },
  ];
}

async function everyoneLeaves(): Promise<Scene[]> {
  const e = await Engine.create();
  await save(e, YOU, 500_000);
  await save(e, "bola", 500_000);
  await must(e, "manager", "playMoveToInvestments", [toWad(850_000)]);
  const ready = num(await e.view<bigint>("treasury"));
  const start = await pocket(e, YOU);
  await must(e, YOU, "requestRedemption", [toWad(400_000)]);
  await must(e, "bola", "requestRedemption", [toWad(400_000)]);
  await waitDays(e, 14);
  const first = (await pocket(e, YOU)) - start;
  await must(e, "manager", "playReturnFromInvestments", [toWad(850_000)]);
  await waitDays(e, 1);
  const all = (await pocket(e, YOU)) - start;
  const mine = (solid: number): Picture => ({
    kind: "blocks", total: 400_000, each: 25_000, solid, solidLabel: `Paid to you, ${whole(solid)}`, restLabel: solid < 400_000 ? `Still owed to you, ${whole(400_000 - solid)}` : undefined,
  });
  const fund = (solid: number): Picture => ({
    kind: "blocks", total: 1_000_000, each: 50_000, solid, solidLabel: `Cash ready to pay out, ${whole(solid)}`, restLabel: solid < 1_000_000 ? `Invested, ${whole(1_000_000 - solid)}` : undefined,
  });
  return [
    { say: "You put ₦500,000 in the fund. So does Bola.", note: "The fund now has ₦1,000,000.", picture: fund(1_000_000) },
    { say: "The fund manager invests most of it.", note: `That is how your money earns. ${whole(ready)} stays as cash, for people who want to leave.`, picture: fund(ready) },
    {
      say: "You and Bola both ask for ₦400,000 on the same day. What do you get first?",
      note: "That is ₦800,000 in total.",
      picture: fund(ready),
      guess: { options: ["All of it", "Nothing", "The same as Bola"], right: 2 },
    },
    { reveal: true, say: `Two weeks later you get ${whole(first)}. So does Bola.`, note: "You asked on the same day, so you share the cash equally. It does not matter who clicked first.", picture: mine(first) },
    { say: "Then the manager brings the invested money back, and you get the rest.", note: "In real life this can take time, and investments can sell for less. This model does not test that.", picture: mine(all) },
    { say: "When cash is short, you wait, and you wait equally.", note: "Everyone who asks on the same day gets the same share. People who asked on an earlier day are paid first. What you are owed stays on record until it is paid." },
  ];
}

async function cashTonight(): Promise<Scene[]> {
  const MINE = 80_000;
  const CASH = 100_000;
  const night = async (bola: boolean) => {
    const e = await Engine.create();
    await save(e, YOU, 100_000);
    await save(e, "bola", 200_000);
    await save(e, "chidi", 700_000);
    await must(e, "maker", "playFundMaker", [toWad(CASH)]);
    await waitDays(e, 31);
    const before = await pocket(e, YOU);
    await must(e, YOU, "placeSellOrder", [toWad(MINE), toWad(0.02), true]);
    if (bola) await must(e, "bola", "placeSellOrder", [toWad(200_000), toWad(0.02), true]);
    const events = await waitDays(e, 1);
    return { ...sale(events, 0), other: bola ? sale(events, 1) : null, got: (await pocket(e, YOU)) - before };
  };
  const alone = await night(false);
  const shared = await night(true);
  const cost = alone.sold - alone.got;
  const share = Math.round((shared.sold / MINE) * 100);
  return [
    {
      say: "You have ₦100,000 in the fund and need ₦80,000 tonight.",
      note: "Taking money out the normal way takes about a week.",
      picture: { kind: "blocks", total: MINE, each: 10_000, solid: 0, restLabel: "What you need, ₦80,000" },
    },
    {
      say: "A buyer offers you cash now. What does it cost you?",
      note: "The buyer pays you tonight, then collects from the fund later. The name for this buyer is a market maker.",
      picture: { kind: "blocks", total: MINE, each: 10_000, solid: 0, restLabel: "What you need, ₦80,000" },
      guess: { options: ["Nothing", "A small part", "Half of it"], right: 1 },
    },
    {
      reveal: true,
      say: `You get ${whole(alone.got)} tonight.`,
      note: `Speed cost you ${whole(cost)}, which is ${(alone.off * 100).toFixed(1)}% of what you sold.`,
      picture: { kind: "blocks", total: MINE, each: 10_000, solid: alone.got, solidLabel: `You get ${whole(alone.got)}`, restLabel: `The buyer keeps ${whole(cost)}` },
    },
    {
      say: "But what if Bola wants to sell ₦200,000 the same night?",
      note: `The buyer has only ${whole(CASH)} to spend. You each sell the same share, ${share}% of what you asked.`,
      picture: { kind: "blocks", total: MINE, each: 10_000, solid: shared.sold, solidLabel: `You sell ${whole(shared.sold)} tonight`, restLabel: `${whole(shared.queued)} is paid the normal way` },
    },
    { say: "You can get cash tonight, if the buyer still has some.", note: "On a busy night you get part of it at once and wait for the rest." },
  ];
}

async function freeze(): Promise<Scene[]> {
  const e = await Engine.create();
  const reason = "Bank default under review";
  await save(e, YOU, 100_000);
  await must(e, "manager", "playSignPauseAsManager", [reason, BigInt(3)]);
  const alone = await e.view<boolean>("paused");
  await must(e, "trustee", "playSignPauseAsTrustee", [reason, BigInt(3)]);
  const both = await e.view<boolean>("paused");
  const from = Number(await e.view<bigint>("today"));
  const until = Number(await e.view<bigint>("pausedUntil"));
  const tried = await e.send(PEOPLE[YOU].address, "fund", "requestRedemption", [toWad(1_000)]);
  await waitDays(e, until - from);
  const open = !(await e.view<boolean>("paused"));
  const earned = await income(e, YOU);
  if (alone || !both || tried.ok || !open) throw new Error("the pause did not behave as written");
  return [
    { say: "You have ₦100,000 in the fund. Then a bank holding some of its money runs into trouble.", note: "The fund manager wants to stop everything while they find out how bad it is." },
    { say: "Can the manager freeze the fund alone?", picture: { kind: "keys", manager: true, trustee: false }, guess: { options: ["Yes", "No"], right: 1 } },
    { reveal: true, say: "No. It takes two keys.", note: "The second belongs to the trustee, a separate company whose job is to protect savers. With one key, the fund stays open.", picture: { kind: "keys", manager: true, trustee: false } },
    { say: "The trustee agrees and turns the second key.", note: `The fund is frozen until ${dateOf(until)}. Until then you cannot add money or ask to take it out. The reason is on record for everyone to read.`, picture: { kind: "keys", manager: true, trustee: true } },
    { say: "The freeze ends by itself.", note: `Nobody has to open the fund again. Your savings are still there, and they earned ${naira(earned)} while you waited.`, picture: { kind: "blocks", total: 100_000, each: 10_000, solid: 100_000, solidLabel: "Your savings, ₦100,000" } },
    { say: "Your money can be frozen, but not by one person and not without an end date.", note: "A freeze needs two keys, a reason and an end date. In this model one freeze lasts 10 working days at most, and a new one needs both keys again." },
  ];
}

export const TALES: Record<QuestionId, () => Promise<Scene[]>> = {
  "leave-early": leaveEarly,
  "everyone-leaves": everyoneLeaves,
  "cash-tonight": cashTonight,
  freeze,
};
