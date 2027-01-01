"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, Contract, Eip1193Provider, JsonRpcProvider, formatUnits, parseUnits } from "ethers";
import { ArrowUpRight } from "lucide-react";
import { ADDRESSES, Action, CHAIN, FUND_ABI, GROUPS, NAIRA_ABI, SCENARIOS } from "@/lib/research/playground";

type Eth = Eip1193Provider;
const ZERO = BigInt(0);
const THOUSAND = parseUnits("1000", 18);
function wallet(): Eth | undefined { return (window as unknown as { ethereum?: Eth }).ethereum; }

const reader = new JsonRpcProvider(CHAIN.rpc, CHAIN.id, { staticNetwork: true });
const fundR = new Contract(ADDRESSES.fund, FUND_ABI, reader);
const nairaR = new Contract(ADDRESSES.naira, NAIRA_ABI, reader);

const fmt = (v: bigint, dp = 2) => Number(formatUnits(v, 18)).toLocaleString("en-NG", { minimumFractionDigits: dp, maximumFractionDigits: dp });
const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const STATUS = ["waiting", "settled", "cancelled"];

type State = {
  today: bigint; weekday: string; paused: boolean; pausedUntil: bigint; reason: string;
  supply: bigint; treasury: bigint; makerCash: bigint; pending: bigint; discount: bigint;
  qLen: number; oLen: number;
  me?: { units: bigint; reserved: bigint; income: bigint; naira: bigint; verified: boolean };
};
type Q = { holder: string; left: bigint; requested: bigint; due: bigint };
type O = { seller: string; units: bigint; filled: bigint; queued: bigint; kept: bigint; discount: bigint; status: number };

function reasonOf(e: unknown): string {
  const x = e as { reason?: string; shortMessage?: string; message?: string; info?: { error?: { message?: string } } };
  const m = x.reason || x.info?.error?.message || x.shortMessage || x.message || "failed";
  if (/user rejected|ACTION_REJECTED/i.test(m)) return "You cancelled it in your wallet.";
  if (/insufficient funds/i.test(m)) return "Your wallet needs Base Sepolia ETH for gas. Use a faucet.";
  const r = /execution reverted: ?"?([^"(]+)/i.exec(m);
  return r ? `Refused by the contract: ${r[1].trim()}` : m.slice(0, 220);
}

export default function Playground() {
  const [account, setAccount] = useState<string>("");
  const [chainOk, setChainOk] = useState(false);
  const [st, setSt] = useState<State | null>(null);
  const [queue, setQueue] = useState<Q[]>([]);
  const [orders, setOrders] = useState<O[]>([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [today, weekday, paused, pausedUntil, reason, supply, treasury, makerCash, pending, discount, qLen, oLen] = await Promise.all([
        fundR.today(), fundR.weekday(), fundR.paused(), fundR.pausedUntil(), fundR.pauseReason(), fundR.totalSupply(),
        fundR.treasury(), fundR.makerCash(), fundR.pendingTotal(), fundR.makerDiscount(THOUSAND), fundR.queueLength(), fundR.ordersLength(),
      ]);
      let me: State["me"];
      if (account) {
        const [units, reserved, income, naira, verified] = await Promise.all([
          fundR.balanceOf(account), fundR.reserved(account), fundR.pendingIncome(account), nairaR.balanceOf(account), fundR.verified(account),
        ]);
        me = { units, reserved, income, naira, verified };
      }
      const qn = Number(qLen), on = Number(oLen);
      const qs = await Promise.all(Array.from({ length: Math.min(qn, 12) }, (_, i) => fundR.queue(qn - 1 - i)));
      const os = await Promise.all(Array.from({ length: Math.min(on, 12) }, (_, i) => fundR.orders(on - 1 - i)));
      setSt({ today, weekday, paused, pausedUntil, reason, supply, treasury, makerCash, pending, discount, qLen: qn, oLen: on, me });
      setQueue(qs.map((q) => ({ holder: q.holder, left: q.left, requested: q.requestedDay, due: q.dueDay })));
      setOrders(os.map((o) => ({ seller: o.seller, units: o.units, filled: o.filled, queued: o.queued, kept: o.kept, discount: o.discount, status: Number(o.status) })));
      setErr("");
    } catch {
      setErr("Could not read the test network just now. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => { load(); }, [load]);

  const connect = async () => {
    const eth = wallet();
    if (!eth) { setErr("No wallet found. Install a browser wallet such as MetaMask or Coinbase Wallet."); return; }
    try {
      const accs = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      setAccount(accs[0]);
      await ensureChain();
    } catch (e) { setErr(reasonOf(e)); }
  };

  const ensureChain = async () => {
    const eth = wallet();
    if (!eth) return false;
    const cid = (await eth.request({ method: "eth_chainId" })) as string;
    if (cid.toLowerCase() === CHAIN.hex) { setChainOk(true); return true; }
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN.hex }] });
    } catch {
      await eth.request({ method: "wallet_addEthereumChain", params: [{ chainId: CHAIN.hex, chainName: CHAIN.name, rpcUrls: [CHAIN.rpc], blockExplorerUrls: [CHAIN.explorer], nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 } }] });
    }
    const after = (await eth.request({ method: "eth_chainId" })) as string;
    setChainOk(after.toLowerCase() === CHAIN.hex);
    return after.toLowerCase() === CHAIN.hex;
  };

  useEffect(() => {
    const eth = wallet() as (Eth & { on?: (e: string, f: (x: never) => void) => void }) | undefined;
    if (!eth?.on) return;
    eth.on("accountsChanged", ((a: string[]) => setAccount(a[0] || "")) as never);
    eth.on("chainChanged", ((c: string) => setChainOk(c.toLowerCase() === CHAIN.hex)) as never);
    (eth.request({ method: "eth_accounts" }) as Promise<string[]>).then((a) => a[0] && setAccount(a[0])).catch(() => {});
    (eth.request({ method: "eth_chainId" }) as Promise<string>).then((c) => setChainOk(c.toLowerCase() === CHAIN.hex)).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--r-line)] bg-[#faf9f6] p-4">
        {account ? (
          <>
            <span className="r-mono">{short(account)}</span>
            <span className={`m-label ${chainOk ? "" : "!border-[var(--r-ink)] !text-[var(--r-ink)]"}`}>{chainOk ? CHAIN.name : "Wrong network"}</span>
            {!chainOk && <button className="r-btn r-btn-primary" onClick={ensureChain}>Switch to {CHAIN.name}</button>}
          </>
        ) : (
          <button className="r-btn r-btn-primary" onClick={connect}>Connect wallet</button>
        )}
        <span className="text-sm text-[var(--r-ink-3)]">Reading works without a wallet. Doing things needs one, plus free {CHAIN.name} ETH for gas:</span>
        {CHAIN.faucets.map((f) => (
          <a key={f.url} href={f.url} target="_blank" rel="noopener noreferrer" className="m-more text-sm">{f.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 rounded-lg border border-[var(--r-ink)] px-4 py-3 text-sm">{err}</p>}

      <Dashboard st={st} loading={loading} reload={load} account={account} />

      <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-12">
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id}>
              <h2 className="r-display text-2xl">{g.title}</h2>
              <p className="mt-2 max-w-xl text-[var(--r-ink-3)]">{g.intro}</p>
              <div className="mt-5 space-y-4">
                {g.actions.map((a) => <ActionCard key={a.id} a={a} account={account} ensureChain={ensureChain} after={load} />)}
              </div>
            </section>
          ))}
        </div>
        <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
          <Tables queue={queue} orders={orders} st={st} />
          <Scenarios />
        </aside>
      </div>
    </div>
  );
}

function Dashboard({ st, loading, reload, account }: { st: State | null; loading: boolean; reload: () => void; account: string }) {
  const cells: [string, string, string?][] = st
    ? [
        ["Test clock", `Day ${st.today} · ${st.weekday}`, "Shared. Anyone can move it forward."],
        ["Fund status", st.paused ? `Paused until day ${st.pausedUntil}` : "Open", st.paused ? st.reason : undefined],
        ["Units in issue", fmt(st.supply), "One unit = ₦1"],
        ["Fund cash", `₦${fmt(st.treasury)}`, "Pays redemptions and income"],
        ["Market maker cash", `₦${fmt(st.makerCash)}`, `Next ₦1,000 discount ${(Number(formatUnits(st.discount, 18)) * 100).toFixed(4)}%`],
        ["Waiting for redemption", fmt(st.pending), "Units cancelled, not yet paid"],
      ]
    : [];
  return (
    <section className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="r-mono text-[var(--r-ink-3)]">The fund right now</h2>
        <button className="m-more" onClick={reload} disabled={loading}>{loading ? "Reading…" : "Refresh"}</button>
      </div>
      <dl className="mt-3 grid gap-px overflow-hidden rounded-xl border border-[var(--r-line)] bg-[var(--r-line)] sm:grid-cols-2 lg:grid-cols-3">
        {st ? cells.map(([k, v, n]) => (
          <div key={k} className="bg-[#faf9f6] p-4">
            <dt className="r-mono text-[var(--r-ink-3)]">{k}</dt>
            <dd className="r-display mt-1 text-xl">{v}</dd>
            {n && <p className="mt-1 text-xs text-[var(--r-ink-3)]">{n}</p>}
          </div>
        )) : <div className="bg-[#faf9f6] p-4 text-sm text-[var(--r-ink-3)] sm:col-span-3">Reading the test network…</div>}
      </dl>
      {account && st?.me && (
        <dl className="mt-3 grid gap-px overflow-hidden rounded-xl border border-[var(--r-ink)] bg-[var(--r-ink)] sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["Your pretend naira", `₦${fmt(st.me.naira)}`],
            ["Your units", fmt(st.me.units) + (st.me.reserved > ZERO ? ` (${fmt(st.me.reserved)} on order)` : "")],
            ["Your income waiting", `₦${fmt(st.me.income, 4)}`],
            ["Verified holder", st.me.verified ? "Yes" : "No: do step 1"],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className="bg-[#faf9f6] p-4">
              <dt className="r-mono text-[var(--r-ink-3)]">{k}</dt>
              <dd className="r-display mt-1 text-xl">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function toValue(kind: string, raw: string): unknown {
  switch (kind) {
    case "naira": return parseUnits(raw || "0", 18);
    case "int": return BigInt(raw || "0");
    case "percent": return parseUnits(String(Number(raw || "0") / 100), 18);
    case "bool": return raw === "true";
    default: return raw;
  }
}

function ActionCard({ a, account, ensureChain, after }: { a: Action; account: string; ensureChain: () => Promise<boolean>; after: () => void }) {
  const [vals, setVals] = useState<string[]>(() => a.inputs.map((i) => (i.value === "FUND" ? ADDRESSES.fund : i.value)));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; hash?: string } | null>(null);
  const meFilled = useMemo(() => vals.map((v, i) => (a.useMe && i === 0 && !v ? account : v)), [vals, account, a.useMe]);

  const run = async () => {
    setMsg(null);
    if (!wallet() || !account) { setMsg({ ok: false, text: "Connect your wallet first." }); return; }
    try {
      setBusy(true);
      if (!(await ensureChain())) { setMsg({ ok: false, text: `Switch your wallet to ${CHAIN.name}.` }); return; }
      const signer = await new BrowserProvider(wallet() as Eth).getSigner();
      const c = new Contract(a.contract === "fund" ? ADDRESSES.fund : ADDRESSES.naira, a.contract === "fund" ? FUND_ABI : NAIRA_ABI, signer);
      const args = a.inputs.map((inp, i) => toValue(inp.kind, meFilled[i]));
      // dry run first so a refusal shows its reason instead of a gas error
      await c[a.fn].staticCall(...args);
      const tx = await c[a.fn](...args);
      setMsg({ ok: true, text: "Sent. Waiting for the network…", hash: tx.hash });
      await tx.wait();
      setMsg({ ok: true, text: "Done.", hash: tx.hash });
      after();
    } catch (e) {
      setMsg({ ok: false, text: reasonOf(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-xl border border-[var(--r-line)] bg-[#faf9f6] p-5">
      <h3 className="r-display text-lg">{a.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--r-ink-3)]">{a.blurb}</p>
      {a.inputs.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {a.inputs.map((inp, i) => (
            <label key={inp.name} className={`block text-sm ${inp.kind === "text" || inp.kind === "address" ? "sm:col-span-2" : ""}`}>
              <span className="r-mono text-[var(--r-ink-3)]">{inp.label}</span>
              {inp.kind === "bool" ? (
                <select value={meFilled[i]} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className="mt-1 block w-full rounded-lg border border-[var(--r-line)] bg-[#faf9f6] px-3 py-2">
                  <option value="true">Yes</option>
                  <option value="false">No, keep it</option>
                </select>
              ) : (
                <input
                  value={meFilled[i]}
                  onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))}
                  inputMode={inp.kind === "text" || inp.kind === "address" ? "text" : "decimal"}
                  placeholder={inp.kind === "address" ? "0x…" : ""}
                  className="mt-1 block w-full rounded-lg border border-[var(--r-line)] bg-[#faf9f6] px-3 py-2 font-[family-name:var(--font-mono-r)]"
                />
              )}
            </label>
          ))}
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="r-btn r-btn-primary" onClick={run} disabled={busy}>{busy ? "Working…" : "Run"}</button>
        {msg && (
          <span role="status" className={`text-sm ${msg.ok ? "text-[var(--r-ink-2)]" : "font-medium"}`}>
            {msg.text}{" "}
            {msg.hash && <a className="m-more" href={`${CHAIN.explorer}/tx/${msg.hash}`} target="_blank" rel="noopener noreferrer">View <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>}
          </span>
        )}
      </div>
    </article>
  );
}

function Tables({ queue, orders, st }: { queue: Q[]; orders: O[]; st: State | null }) {
  return (
    <section>
      <h2 className="r-display text-2xl">What happened</h2>
      <h3 className="r-mono mt-5 text-[var(--r-ink-3)]">Sell orders, newest first</h3>
      <div className="mt-2 overflow-x-auto rounded-xl border border-[var(--r-line)] bg-[#faf9f6]">
        <table className="w-full text-left text-xs">
          <thead className="r-mono text-[var(--r-ink-3)]"><tr><th className="p-2">Seller</th><th className="p-2">Ordered</th><th className="p-2">Sold</th><th className="p-2">Fraction</th><th className="p-2">Discount</th><th className="p-2">Status</th></tr></thead>
          <tbody>
            {orders.length === 0 && <tr><td className="p-3 text-[var(--r-ink-3)]" colSpan={6}>No orders yet.</td></tr>}
            {orders.map((o, i) => (
              <tr key={i} className="border-t border-[var(--r-line)]">
                <td className="p-2 font-[family-name:var(--font-mono-r)]">{short(o.seller)}</td>
                <td className="p-2">{fmt(o.units, 0)}</td>
                <td className="p-2">{fmt(o.filled, 0)}</td>
                <td className="p-2">{o.units > ZERO ? ((Number(o.filled) / Number(o.units)) * 100).toFixed(2) : "0"}%</td>
                <td className="p-2">{o.status === 1 ? (Number(formatUnits(o.discount, 18)) * 100).toFixed(4) + "%" : "–"}</td>
                <td className="p-2">{STATUS[o.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="r-mono mt-5 text-[var(--r-ink-3)]">Redemption queue, newest first</h3>
      <div className="mt-2 overflow-x-auto rounded-xl border border-[var(--r-line)] bg-[#faf9f6]">
        <table className="w-full text-left text-xs">
          <thead className="r-mono text-[var(--r-ink-3)]"><tr><th className="p-2">Holder</th><th className="p-2">Still owed</th><th className="p-2">Asked on day</th><th className="p-2">Due day</th><th className="p-2">Now</th></tr></thead>
          <tbody>
            {queue.length === 0 && <tr><td className="p-3 text-[var(--r-ink-3)]" colSpan={5}>No requests yet.</td></tr>}
            {queue.map((q, i) => (
              <tr key={i} className="border-t border-[var(--r-line)]">
                <td className="p-2 font-[family-name:var(--font-mono-r)]">{short(q.holder)}</td>
                <td className="p-2">{fmt(q.left, 2)}</td>
                <td className="p-2">{String(q.requested)}</td>
                <td className="p-2">{String(q.due)}</td>
                <td className="p-2">{q.left === ZERO ? "paid" : st && st.today >= q.due ? "due" : "waiting"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Scenarios() {
  return (
    <section>
      <h2 className="r-display text-2xl">Try these cases</h2>
      <div className="mt-4 space-y-3">
        {SCENARIOS.map((s) => (
          <details key={s.title} className="rounded-xl border border-[var(--r-line)] bg-[#faf9f6] p-4">
            <summary className="cursor-pointer font-medium">{s.title}</summary>
            <p className="mt-3 text-sm text-[var(--r-ink-3)]">{s.goal}</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[var(--r-ink-2)]">
              {s.steps.map((x) => <li key={x}>{x}</li>)}
            </ol>
            <p className="mt-3 text-sm"><span className="r-mono text-[var(--r-ink-3)]">Expect: </span>{s.expect}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
