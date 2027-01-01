/**
 * The live games. One tick is one day. The fund contract decides when a withdrawal is due, who is
 * paid, what income was earned by a saver, what leaving early costs and what the quick buyer charges.
 *
 * Rules of the game, not of the contract: who needs money and when, that the manager's investments
 * earn 17% a year and take four days to bring back, and the trust points.
 */
import { Engine, Event, PEOPLE, naira, toWad, waitDays } from "./engine";
import { LEVELS, TRUST, type GameId } from "./games";

export type Need = {
  id: number; name: string; why: string; amount: number;
  /** Days until it must be paid. Zero or less means it is late. */
  left: number; of: number;
  state: "waiting" | "late" | "paid";
};
export type Moving = { id: number; amount: number; days: number };
export type Action = "work" | "back" | "sell";
export type LiveState = {
  day: number; days: number;
  /** Money that can pay people today, and money that is earning. */
  cash: number; working: number;
  moving: Moving[]; needs: Need[];
  earned: number; trust: number;
  news: string; tip: string;
  can: Record<Action, boolean>;
  over: null | "won" | "trust" | "goal";
};
export interface Live {
  state(): LiveState;
  act(a: Action): Promise<void>;
  tick(): Promise<void>;
}

export const STEP: Record<GameId, number> = { manager: 500_000, group: 100_000 };
export const TICK_MS: Record<GameId, number> = { manager: 1500, group: 850 };
export const BACK_DAYS = 4;

const num = (v: bigint) => Number(v) / 1e18;
const whole = (v: number) => naira(v, 0);
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const jitter = (day: number, by = 1) => day + Math.floor(Math.random() * (by * 2 + 1)) - by;

async function must(e: Engine, from: string, fn: string, args: unknown[] = []): Promise<Event[]> {
  const r = await e.send(from, "fund", fn, args);
  if (!r.ok) throw new Error(`${fn}: ${r.reason}`);
  return r.events;
}

/** What both games share: the people waiting, the trust points and the end of the level. */
abstract class Base {
  protected day = 0;
  protected needs: (Need & { paidOn?: number })[] = [];
  protected moving: Moving[] = [];
  protected earned = 0;
  protected trust = TRUST;
  protected news = "";
  protected next = 1;
  protected over: LiveState["over"] = null;
  protected constructor(protected e: Engine, protected game: GameId, protected level: number, protected days: number) {}

  protected late(n: Need) {
    n.state = "late";
    this.trust--;
    this.news = `${n.name} did not get the money in time. You lose one trust point.`;
  }
  protected paid(n: Need & { paidOn?: number }) {
    n.state = "paid";
    n.paidOn = this.day;
  }
  protected close() {
    this.needs = this.needs.filter((n) => n.paidOn === undefined || this.day - n.paidOn < 2);
    if (this.trust <= 0) this.over = "trust";
    else if (this.day >= this.days) this.over = this.earned >= LEVELS[this.game][this.level].goal ? "won" : "goal";
  }
  /** How much is missing for the people waiting, counting only money that arrives in time. */
  protected short(cash: number): { need: Need; gap: number } | null {
    let owed = 0;
    for (const need of this.needs.filter((n) => n.state !== "paid").sort((a, b) => a.left - b.left)) {
      owed += need.amount;
      const ready = cash + this.moving.filter((m) => m.days <= Math.max(need.left, 0)).reduce((s, m) => s + m.amount, 0);
      if (owed > ready) return { need, gap: owed - ready };
    }
    return null;
  }
  protected view(cash: number, working: number, tip: string, can: LiveState["can"]): LiveState {
    return {
      day: this.day, days: this.days, cash, working, tip, can,
      moving: this.moving.map((m) => ({ ...m })), needs: this.needs.map((n) => ({ ...n })),
      earned: this.earned, trust: Math.max(0, this.trust), news: this.news, over: this.over,
    };
  }
}

// ---- the fund manager ---------------------------------------------------------------------
type Plan = { day: number; amount: number; kind: "ask" | "add" };
const M = 1_000_000;
const ask = (day: number, amount: number): Plan => ({ day, amount, kind: "ask" });
const add = (day: number, amount: number): Plan => ({ day, amount, kind: "add" });
const MANAGER_PLANS: (() => Plan[])[] = [
  () => [ask(1, 2 * M), ask(8, 1.5 * M), add(11, 0.5 * M), ask(13, 1.5 * M), ask(19, M)],
  () => [ask(1, M), ask(jitter(4), 1.5 * M), add(7, M), ask(jitter(10), 1.5 * M), ask(12, M), add(14, 2 * M), ask(jitter(17), 1.5 * M), ask(20, M)],
  () => [ask(1, M), add(4, 1.5 * M), ask(8, 1.5 * M), ask(9, 1.5 * M), ask(10, M), ask(11, 1.5 * M), add(16, 2 * M), ask(jitter(18), 1.5 * M), ask(20, 1.5 * M)],
];
const ASK_WHY = [
  ["Needs it for the shop", "Is repairing a car", "Is paying a builder"],
  ["Is paying school fees", "Is paying rent", "Is buying books and uniforms"],
  ["Heard a rumour about you", "Is worried about the fund", "Wants to be safe"],
];
const SAVERS = [
  ["Bola", PEOPLE.bola.address], ["Chidi", PEOPLE.chidi.address], ["Amina", PEOPLE.amina.address],
  ["Halima", "0x00000000000000000000000000000000000000B4"], ["Emeka", "0x00000000000000000000000000000000000000b5"], ["Ngozi", "0x00000000000000000000000000000000000000B6"],
] as const;

class ManagerLive extends Base implements Live {
  private cash = 0;
  private invested = 0;
  private owed = 0;
  private held = new Map<string, number>();
  private plan: Plan[];

  private constructor(e: Engine, level: number) {
    super(e, "manager", level, level === 0 ? 28 : 35);
    this.plan = MANAGER_PLANS[level]();
    this.news = level === 2 ? "Someone online says your fund is in trouble. It is not true." : "Your fund is open.";
  }
  static async start(level: number) {
    const e = await Engine.create();
    const g = new ManagerLive(e, level);
    const mgr = PEOPLE.manager.address;
    await e.send(mgr, "naira", "mint", [mgr, toWad(200 * M)]);
    for (const [, a] of SAVERS) {
      await e.send(a, "naira", "mint", [a, toWad(20 * M)]);
      await e.send(a, "naira", "approve", [e.fundAddress(), BigInt(2) ** BigInt(255)]);
      await must(e, a, "joinAsHolder");
      await must(e, a, "subscribe", [toWad(2 * M)]);
      g.held.set(a, 2 * M);
    }
    await must(e, mgr, "playMoveToInvestments", [toWad(10.5 * M)]);
    await g.read();
    await g.arrivals();
    return g;
  }
  private async read() {
    this.cash = num(await this.e.view("treasury"));
    this.owed = num(await this.e.view("totalSupply")) + num(await this.e.view("pendingTotal"));
  }
  /** The contract makes the manager leave a tenth of the fund as cash. */
  private get spare() { return Math.floor((this.cash - this.owed * 0.1 + 1) / STEP.manager) * STEP.manager; }

  async act(a: Action) {
    if (this.over) return;
    const step = STEP.manager;
    if (a === "work" && this.spare >= step) {
      await must(this.e, PEOPLE.manager.address, "playMoveToInvestments", [toWad(step)]);
      await this.read();
    }
    if (a === "back" && this.invested >= step) {
      this.invested -= step;
      this.moving.push({ id: this.next++, amount: step, days: BACK_DAYS });
    }
    if (a === "work" || a === "back") this.sync();
  }
  private sync() {
    // invested money is whatever is neither cash nor on its way back
    this.invested = Math.max(0, Math.round(this.total - this.cash - this.moving.reduce((s, m) => s + m.amount, 0)));
  }
  private get total() { return this.owed; }

  async tick() {
    if (this.over) return;
    this.day++;
    this.earned += (this.invested * 0.17) / 365;
    for (const m of this.moving) m.days--;
    const arrived = this.moving.filter((m) => m.days <= 0).reduce((s, m) => s + m.amount, 0);
    this.moving = this.moving.filter((m) => m.days > 0);
    if (arrived > 0) await must(this.e, PEOPLE.manager.address, "playReturnFromInvestments", [toWad(arrived)]);
    const events = await waitDays(this.e, 1);
    await this.dueDays();
    for (const ev of events.filter((x) => x.name === "RedemptionPaid")) {
      const who = SAVERS.find(([, a]) => same(a, ev.args.holder))!;
      const n = this.needs.find((x) => x.name === who[0] && x.state !== "paid");
      if (!n) continue;
      n.amount = Math.round(n.amount - num(ev.args.amount));
      if (n.amount <= 1) { n.amount = this.asked.get(n.id)!; this.paid(n); }
    }
    for (const n of this.needs) if (n.state === "waiting" && n.left <= 0) this.late(n);
    await this.read();
    await this.arrivals();
    this.sync();
    this.close();
  }
  private asked = new Map<number, number>();
  private place = new Map<number, number>();

  /** The contract sets each due day again on the next day: a busy fund may take twice as long. */
  private async dueDays() {
    const today = num(await this.e.view("today"));
    for (const n of this.needs) {
      if (n.state === "paid") { n.left--; continue; }
      const q = await this.e.view<{ dueDay: bigint }>("queue", [this.place.get(n.id)]);
      const left = Math.round((num(q.dueDay) - today) * 1e18);
      if (left > n.left) {
        n.of = left + 1;
        this.news = "Over a quarter of the fund is waiting to leave, so the rules give you longer to pay.";
      }
      n.left = left;
    }
  }

  private async arrivals() {
    for (const p of this.plan.filter((x) => x.day === this.day)) {
      if (p.kind === "ask") {
        const free = SAVERS.filter(([n, a]) => this.held.get(a)! >= p.amount && !this.needs.some((x) => x.name === n && x.state !== "paid"));
        if (!free.length) continue;
        const [name, a] = pick(free);
        const from = num(await this.e.view("today"));
        const ev = (await must(this.e, a, "requestRedemption", [toWad(p.amount)])).find((x) => x.name === "RedemptionRequested")!;
        const left = Math.round((num(ev.args.dueDay) - from) * 1e18);
        this.held.set(a, this.held.get(a)! - p.amount);
        const id = this.next++;
        this.asked.set(id, p.amount);
        this.place.set(id, Math.round(num(await this.e.view("queueLength")) * 1e18) - 1);
        this.needs = this.needs.filter((x) => x.name !== name);
        this.needs.push({ id, name, why: pick(ASK_WHY[this.level]), amount: p.amount, left, of: left, state: "waiting" });
      } else {
        const [name, a] = pick(SAVERS.filter(([, x]) => this.held.get(x)! <= 2 * M));
        await must(this.e, a, "subscribe", [toWad(p.amount)]);
        this.held.set(a, this.held.get(a)! + p.amount);
        this.news = `${name} puts ${whole(p.amount)} into the fund. It is cash until you invest it.`;
      }
    }
    await this.read();
    this.sync();
  }

  state(): LiveState {
    const gap = this.short(this.cash);
    const more = gap ? whole(Math.ceil(gap.gap / STEP.manager) * STEP.manager) : "";
    const tip = gap && gap.need.state === "late" ? `${gap.need.name} is still waiting. Bring back ${more}.`
      : gap && gap.need.left < BACK_DAYS ? `Too late to pay ${gap.need.name} on time. Bring back ${more} now.`
      : gap ? `${gap.need.name} needs ${whole(gap.need.amount)} in ${gap.need.left} ${gap.need.left === 1 ? "day" : "days"}. Bring back ${more}.`
      : this.spare - this.needs.filter((n) => n.state !== "paid").reduce((s, n) => s + n.amount, 0) >= STEP.manager ? "You have spare cash. Invest it so it earns."
      : "You have enough for everyone who is waiting.";
    return this.view(this.cash, this.invested, tip, { work: this.spare >= STEP.manager, back: this.invested >= STEP.manager, sell: false });
  }
}

// ---- the savings group --------------------------------------------------------------------
type Ask = { day: number; amount: number; notice: number };
const need = (day: number, amount: number, notice: number): Ask => ({ day, amount, notice });
const K = 1_000;
const GROUP_PLANS: (() => Ask[])[] = [
  () => [need(6, 200 * K, 14), need(jitter(24, 2), 300 * K, 13), need(jitter(40, 2), 200 * K, 12)],
  () => [need(4, 100 * K, 12), need(jitter(13), 200 * K, 3), need(jitter(24, 2), 300 * K, 10), need(jitter(35, 2), 200 * K, 3), need(jitter(46), 200 * K, 9)],
  () => [need(3, 200 * K, 10), need(jitter(9), 100 * K, 2), need(jitter(16), 200 * K, 9), need(jitter(23), 200 * K, 2), need(jitter(31), 300 * K, 9), need(jitter(37), 100 * K, 2), need(jitter(46), 200 * K, 8)],
];
const MEMBERS = ["Bola", "Chidi", "Halima", "Emeka", "Ngozi", "Tunde", "Zainab"];
const PLANNED = ["School fees", "Rent", "Stock for the shop", "A wedding"];
const SUDDEN = ["A hospital bill", "A broken fridge", "The car will not start"];
/** The group adds to its savings every two weeks. */
const TOP_UP = 100 * K;

class GroupLive extends Base implements Live {
  private cash = 1_000 * K;
  private saved = 0;
  private wallet = 0;
  private asking: { id: number; left: number }[] = [];
  private plan: Ask[];
  private me = PEOPLE.amina.address;
  private cost = 0;
  private sellNow = 0;

  private constructor(e: Engine, level: number) {
    super(e, "group", level, 60);
    this.plan = GROUP_PLANS[level]();
    this.news = "Your group has saved ₦1,000,000. It is all cash.";
  }
  static async start(level: number) {
    const e = await Engine.create();
    for (const p of [PEOPLE.bola, PEOPLE.chidi]) await must(e, p.address, "subscribe", [toWad(5 * M)]);
    await must(e, PEOPLE.maker.address, "playFundMaker", [toWad(2 * M)]);
    const g = new GroupLive(e, level);
    g.wallet = num(await e.view("balanceOf", [g.me], "naira"));
    return g;
  }
  /** Move what the contract paid out (or took) into the group's own cash. */
  private async settle(): Promise<number> {
    const now = num(await this.e.view("balanceOf", [this.me], "naira"));
    const change = now - this.wallet;
    this.wallet = now;
    this.cash += change;
    return change;
  }
  private async read() {
    this.saved = Math.round(num(await this.e.view("balanceOf", [this.me])));
    this.sellNow = Math.round(num(await this.e.view("reserved", [this.me])));
    this.earned = num(await this.e.view("pendingIncome", [this.me])) - this.cost;
  }
  private get free() { return this.saved - this.sellNow; }

  async act(a: Action) {
    if (this.over) return;
    const step = STEP.group;
    if (a === "work" && this.cash >= step) await must(this.e, this.me, "subscribe", [toWad(step)]);
    if (a !== "work" && this.free >= step) {
      if (a === "back") {
        const from = num(await this.e.view("today"));
        const events = await must(this.e, this.me, "requestRedemption", [toWad(step)]);
        const due = events.find((x) => x.name === "RedemptionRequested")!;
        this.moving.push({ id: this.next++, amount: step, days: Math.round((num(due.args.dueDay) - from) * 1e18) });
        const fee = events.find((x) => x.name === "PenaltyCharged");
        if (fee) this.news = `This money was in the fund for less than 30 days. Leaving early cost you ${whole(num(fee.args.amount))}.`;
      } else {
        await must(this.e, this.me, "placeSellOrder", [toWad(step), toWad(0.02), true]);
        this.moving.push({ id: this.next++, amount: step, days: 1 });
      }
    }
    await this.settle();
    await this.read();
  }

  async tick() {
    if (this.over) return;
    this.day++;
    const events = await waitDays(this.e, 1);
    for (const m of this.moving) m.days--;
    this.moving = this.moving.filter((m) => m.days > 0);
    let fee = 0;
    for (const s of events.filter((x) => x.name === "SellOrderSettled")) fee += num(s.args.filled) * num(s.args.discount);
    if (fee > 0) {
      this.cost += fee;
      this.news = `The quick buyer paid you today and kept ${whole(fee)}.`;
    }
    await this.settle();
    if (this.day % 14 === 0 && this.day < this.days) {
      this.cash += TOP_UP;
      this.news = `Everyone adds to the savings. You get ${whole(TOP_UP)} in cash.`;
    }
    for (const n of this.needs) n.left--;
    for (const n of [...this.needs].sort((a, b) => a.left - b.left)) {
      if (n.state === "paid" || n.left > 0) continue;
      // the quick buyer's fee leaves the sale a little short, so the group covers it from what it earned
      if (this.cash + this.cover(n) >= n.amount) { this.cash = Math.max(0, this.cash - n.amount); this.paid(n); }
      else if (n.state === "waiting") this.late(n);
    }
    for (const p of this.plan.filter((x) => x.day === this.day)) {
      const busy = this.needs.map((n) => n.name);
      const sudden = p.notice <= 3;
      this.needs.push({ id: this.next++, name: pick(MEMBERS.filter((m) => !busy.includes(m))), why: pick(sudden ? SUDDEN : PLANNED), amount: p.amount, left: p.notice, of: p.notice, state: "waiting" });
    }
    await this.read();
    this.close();
  }
  private cover(n: Need) { return n.amount * 0.02; }

  state(): LiveState {
    const gap = this.short(this.cash + 1);
    const round = (v: number) => Math.ceil((v - 2_500) / STEP.group) * STEP.group;
    const waiting = this.needs.filter((n) => n.state !== "paid").reduce((s, n) => s + n.amount, 0);
    const tip = gap && round(gap.gap) > 0
      ? gap.need.left >= 7
        ? `${gap.need.name} needs ${whole(gap.need.amount)} in ${gap.need.left} days. Ask the fund for ${whole(round(gap.gap))}.`
        : `${gap.need.name} cannot wait for the fund. Sell ${whole(round(gap.gap))} to the quick buyer.`
      : this.cash - waiting >= STEP.group ? "You have spare cash. Put it in the fund so it earns."
      : "You have enough for everyone who is waiting.";
    return this.view(Math.round(this.cash), this.free, tip, { work: this.cash >= STEP.group, back: this.free >= STEP.group, sell: this.free >= STEP.group });
  }
}

export const startLive = (game: GameId, level: number): Promise<Live> =>
  game === "manager" ? ManagerLive.start(level) : GroupLive.start(level);
