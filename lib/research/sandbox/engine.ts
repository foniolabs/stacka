/**
 * Sandbox engine: runs the real compiled PlaygroundFund contract inside the browser, on a
 * private in-memory copy of the Ethereum Virtual Machine. No wallet, no network, no gas.
 * Rebuild artifacts.json with `npm run sandbox:artifacts` after changing the contracts.
 */
import { createEVM, type EVM } from "@ethereumjs/evm";
import { Common, Hardfork, Mainnet } from "@ethereumjs/common";
import { Address, bytesToHex, createAddressFromString, hexToBytes } from "@ethereumjs/util";
import { AbiCoder, Interface, Result, getAddress } from "ethers";
import artifacts from "./artifacts.json";

const ZERO = BigInt(0);
export const START_DAY = 20801; // Monday 14 December 2026
export const WAD = BigInt("1000000000000000000");

const FUND_ABI = [
  "function today() view returns (uint256)",
  "function paused() view returns (bool)",
  "function pausedUntil() view returns (uint256)",
  "function pauseReason() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function treasury() view returns (uint256)",
  "function makerCash() view returns (uint256)",
  "function investedOut() view returns (uint256)",
  "function pauseVote(address) view returns (bytes32 hash, uint256 day)",
  "function pendingTotal() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function reserved(address) view returns (uint256)",
  "function pendingIncome(address) view returns (uint256)",
  "function earnedUnpaid(address) view returns (uint256)",
  "function queueLength() view returns (uint256)",
  "function ordersLength() view returns (uint256)",
  "function queue(uint256) view returns (address holder, uint256 left, uint256 requestedDay, uint256 dueDay, bool finalised)",
  "function orders(uint256) view returns (address seller, uint256 units, uint256 maxDiscount, bool queueRest, uint256 day, uint256 filled, uint256 queued, uint256 kept, uint256 discount, uint8 status)",
  "function makerDiscount(uint256) view returns (uint256)",
  "function joinAsHolder()",
  "function subscribe(uint256 amount)",
  "function transfer(address to, uint256 units)",
  "function claimIncome() returns (uint256)",
  "function requestRedemption(uint256 units)",
  "function placeSellOrder(uint256 units, uint256 maxDiscount, bool queueRest) returns (uint256)",
  "function settleSales()",
  "function payDue()",
  "function redeemMakerInventory()",
  "function advanceDays(uint256 count)",
  "function playSignPauseAsManager(string reason, uint256 businessDays)",
  "function playSignPauseAsTrustee(string reason, uint256 businessDays)",
  "function playFundMaker(uint256 amount)",
  "function playMoveToInvestments(uint256 amount)",
  "function playReturnFromInvestments(uint256 amount)",
  "event PenaltyCharged(address indexed holder, uint256 amount)",
  "event SellOrderSettled(uint256 indexed id, uint256 filled, uint256 queued, uint256 kept, uint256 discount)",
  "event RedemptionRequested(address indexed holder, uint256 units, uint256 dueDay)",
  "event RedemptionPaid(address indexed holder, uint256 amount)",
  "event IncomeClaimed(address indexed holder, uint256 amount)",
  "event Paused(string reason, uint256 untilDay)",
];
const NAIRA_ABI = [
  "function mint(address to, uint256 amount)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
];

const fundIface = new Interface(FUND_ABI);
const nairaIface = new Interface(NAIRA_ABI);
const coder = AbiCoder.defaultAbiCoder();

const addr = (n: string) => getAddress("0x" + n.padStart(40, "0"));
export const PEOPLE = {
  amina: { name: "Amina", address: addr("b1"), kind: "saver" },
  bola: { name: "Bola", address: addr("b2"), kind: "saver" },
  chidi: { name: "Chidi", address: addr("b3"), kind: "saver" },
  manager: { name: "Fund manager", address: addr("d1"), kind: "role" },
  trustee: { name: "Trustee", address: addr("d2"), kind: "role" },
  maker: { name: "Market maker", address: addr("d3"), kind: "role" },
} as const;
export type PersonId = keyof typeof PEOPLE;
export const SAVERS: PersonId[] = ["amina", "bola", "chidi"];

const NAMES: Record<string, string> = {};
for (const [id, p] of Object.entries(PEOPLE)) NAMES[p.address.toLowerCase()] = p.name;
NAMES[addr("a11ce03").toLowerCase()] = "Market maker";
export const nameOf = (a: string) => NAMES[a.toLowerCase()] ?? `${a.slice(0, 6)}…${a.slice(-4)}`;

export type Event = { name: string; args: Result };
export type Outcome =
  | { ok: true; events: Event[]; value: Result | undefined }
  | { ok: false; reason: string; plain: string };

const PLAIN: [RegExp, string][] = [
  [/^paused$/, "The fund is paused right now, so this is not allowed."],
  [/not enough free units/, "Not enough savings available. Units already on a sell order cannot be used twice."],
  [/receiver not verified/, "The person receiving must be a verified holder."],
  [/not verified/, "Only verified holders can do this."],
  [/below liquid floor/, "The manager must keep at least 10% of what the fund owes as ready cash."],
  [/^balance$|allowance/, "There is not enough naira in the pocket for that."],
  [/zero amount/, "Enter an amount above zero."],
  [/treasury short/, "The fund does not have enough cash to pay this yet."],
  [/same address/, "Pick someone else to send to."],
  [/1 to 60 days/, "Pick between 1 and 60 days."],
  [/bad length/, "A pause must last 1 to 10 business days."],
  [/reason required/, "A pause needs a stated reason."],
];
export const plainReason = (r: string) => PLAIN.find(([re]) => re.test(r))?.[1] ?? `Refused: ${r}`;

function decodeRevert(data: Uint8Array): string {
  const hex = bytesToHex(data);
  if (hex.startsWith("0x08c379a0")) {
    try { return coder.decode(["string"], "0x" + hex.slice(10))[0] as string; } catch { /* fall through */ }
  }
  if (hex.startsWith("0x4e487b71")) return "internal check failed";
  return "refused";
}

export class Engine {
  private evm!: EVM;
  private nairaAddr!: Address;
  private fundAddr!: Address;
  private timestamp = BigInt(START_DAY) * BigInt(86400) + BigInt(43200);

  static async create(): Promise<Engine> {
    const e = new Engine();
    const common = new Common({ chain: Mainnet, hardfork: Hardfork.Cancun });
    e.evm = await createEVM({ common });
    const zero = createAddressFromString(addr("0"));
    const naira = await e.evm.runCall({ caller: zero, data: hexToBytes(("0x" + artifacts.naira) as `0x${string}`), gasLimit: BigInt(30_000_000), block: e.block() });
    if (naira.execResult.exceptionError || !naira.createdAddress) throw new Error("could not start the sandbox (naira)");
    e.nairaAddr = naira.createdAddress;
    const ctor = coder.encode(["address", "address", "address", "address"], [e.nairaAddr.toString(), addr("a11ce01"), addr("a11ce02"), addr("a11ce03")]);
    const fund = await e.evm.runCall({ caller: zero, data: hexToBytes(("0x" + artifacts.fund + ctor.slice(2)) as `0x${string}`), gasLimit: BigInt(30_000_000), block: e.block() });
    if (fund.execResult.exceptionError || !fund.createdAddress) throw new Error("could not start the sandbox (fund)");
    e.fundAddr = fund.createdAddress;
    await e.setup();
    return e;
  }

  /** Everyone starts with pretend naira in their pocket and permission for the fund to take it. */
  private async setup() {
    for (const id of Object.keys(PEOPLE) as PersonId[]) {
      const p = PEOPLE[id];
      const amount = id === "maker" ? BigInt(5_000_000) : id === "manager" ? BigInt(5_000_000) : BigInt(10_000_000);
      await this.send(p.address, "naira", "mint", [p.address, amount * WAD]);
      await this.send(p.address, "naira", "approve", [this.fundAddr.toString(), BigInt(2) ** BigInt(256) - BigInt(1)]);
      if (p.kind === "saver") await this.send(p.address, "fund", "joinAsHolder", []);
    }
  }

  private block() {
    const zero = createAddressFromString(addr("0"));
    const header = {
      number: BigInt(1), timestamp: this.timestamp, coinbase: zero, difficulty: BigInt(0), gasLimit: BigInt(30_000_000),
      baseFeePerGas: BigInt(0), mixHash: new Uint8Array(32), prevRandao: new Uint8Array(32), getBlobGasPrice: () => BigInt(1),
      common: undefined as unknown,
    };
    return { header, common: undefined } as never;
  }

  private target(c: "naira" | "fund") { return c === "naira" ? this.nairaAddr : this.fundAddr; }
  private iface(c: "naira" | "fund") { return c === "naira" ? nairaIface : fundIface; }

  async send(from: string, c: "naira" | "fund", fn: string, args: unknown[]): Promise<Outcome> {
    const iface = this.iface(c);
    const data = hexToBytes(iface.encodeFunctionData(fn, args) as `0x${string}`);
    const r = await this.evm.runCall({ caller: createAddressFromString(from), to: this.target(c), data, gasLimit: BigInt(30_000_000), block: this.block() });
    const ex = r.execResult;
    if (ex.exceptionError) {
      const reason = ex.exceptionError.error === "revert" ? decodeRevert(ex.returnValue) : String(ex.exceptionError.error);
      return { ok: false, reason, plain: plainReason(reason) };
    }
    const events: Event[] = [];
    for (const log of ex.logs ?? []) {
      try {
        const parsed = fundIface.parseLog({ topics: log[1].map((t) => bytesToHex(t)), data: bytesToHex(log[2]) });
        if (parsed) events.push({ name: parsed.name, args: parsed.args });
      } catch { /* an event we do not show */ }
    }
    let value: Result | undefined;
    try { value = iface.decodeFunctionResult(fn, bytesToHex(ex.returnValue)); } catch { value = undefined; }
    return { ok: true, events, value };
  }

  async view<T = bigint>(fn: string, args: unknown[] = [], c: "naira" | "fund" = "fund"): Promise<T> {
    const iface = this.iface(c);
    const data = hexToBytes(iface.encodeFunctionData(fn, args) as `0x${string}`);
    const r = await this.evm.runCall({ caller: createAddressFromString(addr("0")), to: this.target(c), data, gasLimit: BigInt(30_000_000), block: this.block() });
    if (r.execResult.exceptionError) throw new Error("read failed: " + fn);
    const out = iface.decodeFunctionResult(fn, bytesToHex(r.execResult.returnValue));
    return (out.length === 1 ? out[0] : out) as T;
  }

  /** Run something against the real contract, then put everything back as it was. */
  async dryRun<T>(fn: () => Promise<T>): Promise<T> {
    await this.evm.journal.checkpoint();
    try {
      return await fn();
    } finally {
      await this.evm.journal.revert();
    }
  }

  /** Which of the two pause signatures are in and still valid. */
  async signatures(): Promise<{ manager: boolean; trustee: boolean }> {
    const today = await this.view<bigint>("today");
    const signed = async (a: string) => {
      const v = await this.view<Result>("pauseVote", [a]);
      return BigInt(v.hash) !== ZERO && today - (v.day as bigint) <= BigInt(1);
    };
    return { manager: await signed(addr("a11ce01")), trustee: await signed(addr("a11ce02")) };
  }

  fundAddress() { return this.fundAddr.toString(); }
}

// ---- reading the whole picture ------------------------------------------------------------
export type Snapshot = {
  day: number; paused: boolean; pausedUntil: number; pauseReason: string;
  supply: bigint; fundCash: bigint; makerCash: bigint; waiting: bigint; makerPrice: bigint; invested: bigint;
  signed: { manager: boolean; trustee: boolean };
  people: Record<PersonId, { pocket: bigint; units: bigint; onOrder: bigint; income: bigint; waiting: bigint }>;
  queue: { holder: string; left: bigint; asked: number; due: number }[];
  orders: { id: number; seller: string; units: bigint; filled: bigint; queued: bigint; discount: bigint; status: number }[];
};

export async function snapshot(e: Engine): Promise<Snapshot> {
  const [day, paused, pausedUntil, pauseReason, supply, fundCash, makerCash, waiting, makerPrice, qLen, oLen] = await Promise.all([
    e.view<bigint>("today"), e.view<boolean>("paused"), e.view<bigint>("pausedUntil"), e.view<string>("pauseReason"),
    e.view<bigint>("totalSupply"), e.view<bigint>("treasury"), e.view<bigint>("makerCash"), e.view<bigint>("pendingTotal"),
    e.view<bigint>("makerDiscount", [BigInt(1000) * WAD]), e.view<bigint>("queueLength"), e.view<bigint>("ordersLength"),
  ]);
  const queue: Snapshot["queue"] = [];
  for (let i = 0; i < Number(qLen); i++) {
    const q = await e.view<Result>("queue", [i]);
    queue.push({ holder: q.holder, left: q.left, asked: Number(q.requestedDay), due: Number(q.dueDay) });
  }
  const orders: Snapshot["orders"] = [];
  for (let i = 0; i < Number(oLen); i++) {
    const o = await e.view<Result>("orders", [i]);
    orders.push({ id: i, seller: o.seller, units: o.units, filled: o.filled, queued: o.queued, discount: o.discount, status: Number(o.status) });
  }
  const people = {} as Snapshot["people"];
  for (const id of Object.keys(PEOPLE) as PersonId[]) {
    const a = PEOPLE[id].address;
    const [pocket, units, onOrder, income] = await Promise.all([
      e.view<bigint>("balanceOf", [a], "naira"), e.view<bigint>("balanceOf", [a]), e.view<bigint>("reserved", [a]), e.view<bigint>("pendingIncome", [a]),
    ]);
    const wait = queue.filter((q) => q.holder.toLowerCase() === a.toLowerCase()).reduce((s, q) => s + q.left, BigInt(0));
    people[id] = { pocket, units, onOrder, income, waiting: wait };
  }
  const invested = await e.view<bigint>("investedOut");
  const signed = await e.signatures();
  return { invested, signed, day: Number(day), paused, pausedUntil: Number(pausedUntil), pauseReason, supply, fundCash, makerCash, waiting, makerPrice, people, queue, orders };
}

// ---- the daily routine: what a real fund runs by itself every day -------------------------
export async function waitDays(e: Engine, days: number): Promise<Event[]> {
  const all: Event[] = [];
  for (let i = 0; i < days; i++) {
    for (const [fn, a] of [["advanceDays", [1]], ["settleSales", []], ["payDue", []], ["redeemMakerInventory", []], ["payDue", []]] as [string, unknown[]][]) {
      const r = await e.send(PEOPLE.manager.address, "fund", fn, a);
      if (r.ok) all.push(...r.events);
    }
  }
  return all;
}

export const naira = (v: bigint | number, dp = 2) => {
  const n = typeof v === "number" ? v : Number(v) / 1e18;
  return "₦" + n.toLocaleString("en-NG", { minimumFractionDigits: dp, maximumFractionDigits: dp });
};
export const toWad = (n: number) => BigInt(Math.round(n * 1e6)) * BigInt(1_000_000_000_000);
export const dateOf = (day: number) =>
  new Date(day * 86400000).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Turn contract events into plain sentences. */
export async function explainEvents(e: Engine, rawEvents: Event[]): Promise<string[]> {
  // describe sales first, so "sold" reads before "the rest was queued"
  const events = [...rawEvents].sort((a, b) => Number(b.name === "SellOrderSettled") - Number(a.name === "SellOrderSettled"));
  const lines: string[] = [];
  const paid = new Map<string, bigint>();
    for (const ev of events) {
      if (ev.name === "PenaltyCharged") lines.push(`Early-exit penalty: ${naira(ev.args.amount)} was taken from the income earned and shared with the savers who stayed.`);
      if (ev.name === "RedemptionRequested") lines.push(
        nameOf(ev.args.holder) === "Market maker"
          ? `The market maker sent ${naira(ev.args.units)} of the units it bought back to the fund, to turn into cash.`
          : `${nameOf(ev.args.holder)} asked to withdraw ${naira(ev.args.units)}. Payment is due ${dateOf(Number(ev.args.dueDay))}, or later if that day's withdrawals turn out to be large.`,
      );
      if (ev.name === "IncomeClaimed") lines.push(`Income paid out: ${naira(ev.args.amount)}.`);
      if (ev.name === "RedemptionPaid") paid.set(ev.args.holder, (paid.get(ev.args.holder) ?? ZERO) + (ev.args.amount as bigint));
      if (ev.name === "Paused") lines.push(`The fund is paused until ${dateOf(Number(ev.args.untilDay))}. Reason: ${ev.args.reason}.`);
      if (ev.name === "SellOrderSettled") {
        const o = await e.view<{ seller: string; units: bigint }>("orders", [ev.args.id]);
        const pct = o.units > ZERO ? (Number(ev.args.filled) / Number(o.units)) * 100 : 0;
        if (ev.args.filled > ZERO) lines.push(`${nameOf(o.seller)} sold ${naira(ev.args.filled)} of ${naira(o.units)} (${pct.toFixed(2)}%) to the market maker at a ${(Number(ev.args.discount) / 1e16).toFixed(4)}% discount.`);
        else lines.push(`${nameOf(o.seller)}'s sell order was not filled.`);
        if (ev.args.queued > ZERO) lines.push(`The remaining ${naira(ev.args.queued)} joined the fund's normal withdrawal queue.`);
        if (ev.args.kept > ZERO) lines.push(`${naira(ev.args.kept)} stayed with ${nameOf(o.seller)}.`);
      }
    }
    for (const [h, v] of paid) lines.push(`The fund paid ${nameOf(h)} ${naira(v)}.`);
  return lines;
}
