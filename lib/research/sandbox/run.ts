/**
 * "Run the fund": six weeks as the fund manager. Each week the player chooses how much cash
 * to keep ready, savers then ask for money, and the real fund code pays what it can.
 * Two things are rules of the game, not of the contract: invested money earns 17% a year
 * while cash earns nothing, and a week in which anyone waits costs one point of trust.
 */
import { Engine, PEOPLE, PersonId, naira, toWad, waitDays } from "./engine";

export const WEEKS = 6;
export const TRUST = 3;
export const GOAL = 150_000;
export const FUND = 10_000_000;
const RATE = 0.17;
const SAVERS: PersonId[] = ["bola", "chidi"];

export const earns = (cash: number) => ((FUND - cash) * RATE * 7) / 365;
export const CHOICES = [
  { label: "A little", cash: 1_000_000 },
  { label: "Some", cash: 2_000_000 },
  { label: "A lot", cash: 3_000_000 },
] as const;

/** What the player reads, what savers then ask for, and why. */
export type Week = { news: string; ask: number; why: string };

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** A round amount, so it is easy to compare with the cash kept. */
const between = (low: number, high: number) => (low + Math.floor(Math.random() * (high - low + 1))) * 100_000;

// Every amount stays under a quarter of the fund. Above that, the contract takes longer to pay.
const quiet = (news: string, why: string) => (): Week => ({ news, why, ask: between(3, 8) });
const busy = (news: string, why: string) => (): Week => ({ news, why, ask: between(13, 19) });
const heavy = (news: string, why: string) => (): Week => ({ news, why, ask: between(22, 24) });

const QUIET = [
  quiet("Salaries were paid on Friday.", "Most people had money this week, so few needed their savings."),
  quiet("It is the middle of the month. Nothing much is going on.", "It was as quiet as it looked."),
  quiet("It is a public holiday week, and many savers are travelling.", "Most people had already planned for the trip."),
];
const BUSY = [
  busy("School fees are due this week.", "Parents needed cash for fees."),
  busy("Rent is due for many of your savers.", "Landlords wanted their money."),
  busy("It is the last week before salaries.", "People were running low and used their savings."),
];
const HEAVY = [
  heavy("A company that saves with you must pay its suppliers on Friday.", "The company took out a large amount at once."),
  heavy("Another fund has started to offer a much higher rate.", "Many savers moved their money there."),
  heavy("A cooperative that saves with you is buying land this week.", "The cooperative needed a large amount for the land."),
];
const RUMOUR = [
  heavy("People online say your fund is in trouble. It is not true.", "Many savers believed it and asked for their money."),
  quiet("People online say your fund is in trouble. It is not true.", "Few savers believed it this time."),
];

/** A gentle first week, then a mix that changes every game. */
export function newWeeks(): Week[] {
  const [first, second] = shuffle(QUIET);
  const rest = [second, pick(BUSY), ...shuffle(HEAVY).slice(0, 2), pick(RUMOUR)];
  return [first, ...shuffle(rest)].map((make) => make());
}

export type WeekResult = { asked: number; paid: number; earned: number };

const num = (v: bigint) => Number(v) / 1e18;

export class FundRun {
  private constructor(private e: Engine) {}

  static async start(): Promise<FundRun> {
    const e = await Engine.create();
    const run = new FundRun(e);
    // In this pretend fund invested money leaves to one wallet and comes back from another, so fill the second.
    const back = PEOPLE.manager.address;
    await e.send(back, "naira", "mint", [back, toWad(FUND * WEEKS)]);
    for (const s of SAVERS) await run.must(s, "subscribe", FUND / SAVERS.length);
    return run;
  }

  private async must(who: PersonId, fn: string, amount?: number) {
    const r = await this.e.send(PEOPLE[who].address, "fund", fn, amount === undefined ? [] : [toWad(amount)]);
    if (!r.ok) throw new Error(`${fn}: ${r.reason}`);
  }

  /** Keep `cash` ready, let savers ask, run seven days, and report who was paid in time. */
  async week(cash: number, ask: number): Promise<WeekResult> {
    const ready = num(await this.e.view("treasury"));
    if (ready > cash) await this.must("manager", "playMoveToInvestments", ready - cash);
    if (ready < cash) await this.must("manager", "playReturnFromInvestments", cash - ready);
    for (const s of SAVERS) await this.must(s, "requestRedemption", ask / SAVERS.length);
    await waitDays(this.e, 7);
    const late = num(await this.e.view("pendingTotal"));
    if (late > 0) {
      // the rest is paid once more money comes back from the investments
      await this.must("manager", "playReturnFromInvestments", late);
      await this.must("manager", "payDue");
      if (num(await this.e.view("pendingTotal")) > 0) throw new Error("late money was not paid");
    }
    // new savings bring the fund back to the same size for the next week
    for (const s of SAVERS) await this.must(s, "subscribe", ask / SAVERS.length);
    return { asked: ask, paid: ask - late, earned: earns(cash) };
  }
}

export const whole = (v: number) => naira(v, 0);
