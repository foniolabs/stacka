import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { AS_OF_LABEL, RULES, Status } from "@/lib/research/nigeriaRules";
import { SELL_SCENARIOS } from "@/lib/research/reports";

const LABEL: Record<Status, string> = { "in-force": "In force", draft: "Draft", unconfirmed: "Unconfirmed" };
const SHOWN = ["cbn-sec-split", "cbn-capital", "sec-ratop-liquidity", "sec-ratop-secondary"];

function StatusTag({ status }: { status: Status }) {
  const look = status === "in-force" ? "bg-[var(--r-ink)] text-[var(--r-canvas)]" : "border border-[var(--r-ink-3)] text-[var(--r-ink-2)]";
  return <span className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-0.5 text-[0.8125rem] font-medium ${look}`}>{LABEL[status]}</span>;
}

/** Beside "Regulators": real entries from the tracker. */
export function RulesPanel() {
  const rules = SHOWN.map((id) => RULES.find((r) => r.id === id)!);
  const count = (s: Status) => RULES.filter((r) => r.status === s).length;
  return (
    <div className="m-panel">
      <h3 className="r-display text-xl">Four rules that matter most for a tokenized fund</h3>
      <ul className="mt-5 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
        {rules.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div>
              <p className="font-medium">{r.title}</p>
              <p className="mt-0.5 text-sm text-[var(--r-ink-3)]">{r.regulator}, {r.ref}</p>
            </div>
            <StatusTag status={r.status} />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-[var(--r-ink-3)]">
        {RULES.length} entries in the tracker: {count("in-force")} in force, {count("draft")} draft, {count("unconfirmed")} unconfirmed. Checked {AS_OF_LABEL}.
      </p>
    </div>
  );
}

const ROLES = [
  { who: "Bank or payment firm", now: "Moves naira in and out", token: "Same job, under CBN rules" },
  { who: "Fund manager", now: "Issues and redeems units", token: "Also issues the token" },
  { who: "Custodian", now: "Holds the fund's investments", token: "Same job" },
  { who: "Registrar", now: "Keeps the legal list of owners", token: "Token must match this list" },
  { who: "Market maker", now: "Not needed", token: "Buys from sellers who want cash sooner" },
];

/** Beside "Banks": who does what, today and in the design we are testing. */
export function RolesPanel() {
  return (
    <div className="m-panel">
      <h3 className="r-display text-xl">What changes for each firm behind a fund</h3>
      <table className="mt-5 w-full border-collapse text-left text-[0.9375rem]">
        <thead className="text-sm text-[var(--r-ink-3)]">
          <tr className="border-b border-[var(--r-ink)]">
            <th scope="col" className="py-2 pr-3 font-medium">Firm</th>
            <th scope="col" className="py-2 pr-3 font-medium">Today</th>
            <th scope="col" className="py-2 font-medium">With a token</th>
          </tr>
        </thead>
        <tbody>
          {ROLES.map((r) => (
            <tr key={r.who} className="border-b border-[var(--r-line)] align-top">
              <th scope="row" className="py-3 pr-3 font-medium">{r.who}</th>
              <td className="py-3 pr-3 text-[var(--r-ink-3)]">{r.now}</td>
              <td className="py-3">{r.token}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-[var(--r-ink-3)]">The last column is our test design. No bank or fund manager has agreed to it.</p>
    </div>
  );
}

/** Beside "Investors", and on the report page: model output. */
export function SellPanel() {
  return (
    <div className="m-panel r-dark">
      <h3 className="r-display text-xl">How much of your sale is paid the same day?</h3>
      <dl className="mt-6 space-y-6">
        {SELL_SCENARIOS.map((s) => (
          <div key={s.name}>
            <dt className="flex items-baseline justify-between gap-4">
              <span><span className="font-medium">{s.name}</span> <span className="text-sm text-[var(--r-ink-3)]">{s.selling}% of holders sell</span></span>
              <span className="r-display text-2xl tabular-nums">{s.paid}%</span>
            </dt>
            <dd>
              <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[var(--r-ink)]" style={{ width: `${s.paid}%` }} /></div>
              <p className="mt-1.5 text-sm text-[var(--r-ink-3)]">{s.rest}</p>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm leading-relaxed text-[var(--r-ink-3)]">From our model, not a real fund. The market maker has cash worth 5% of the fund.</p>
    </div>
  );
}

const ASSETS = [
  { name: "Money market funds", steps: ["A token", "A unit in the fund", "Treasury bills and bank deposits"], question: "If many people leave at once, does everyone still get their cash?", status: "Studying now", link: { label: "Read the findings", href: "/reports/money-market-funds" } },
  { name: "Tokenized ETFs", steps: ["A token", "A share of the ETF", "The basket of stocks it holds"], question: "Does the token's price stay close to the value of the basket?", status: "Planned", link: { label: "Email me when it is out", href: "/waitlist" } },
  { name: "Tokenized stocks", steps: ["A token", "A company share, or only a claim on its price", "The company"], question: "Does the holder own a share, or just follow its price?", status: "Planned", link: { label: "Email me when it is out", href: "/waitlist" } },
];

/** Coverage: what sits behind each kind of token. */
export function AssetChains() {
  return (
    <div className="mt-12 grid gap-5 lg:grid-cols-3">
      {ASSETS.map((a) => (
        <article key={a.name} className="m-panel flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <h3 className="r-display text-2xl">{a.name}</h3>
            <span className="shrink-0 text-sm text-[var(--r-ink-3)]">{a.status}</span>
          </div>
          <ol className="mt-6" aria-label={`What a ${a.name} token stands on`}>
            {a.steps.map((s, i) => (
              <li key={s}>
                {i > 0 && (
                  <span className="flex items-center gap-2 py-1.5 pl-4 text-sm text-[var(--r-ink-3)]"><ArrowDown className="h-4 w-4" aria-hidden /> {i === 1 ? "stands for" : "which depends on"}</span>
                )}
                <span className={`flex min-h-[3.25rem] items-center rounded-lg px-4 py-2 ${i === 0 ? "bg-[var(--r-ink)] text-[var(--r-canvas)]" : "border border-[var(--r-line)]"}`}>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-[var(--r-ink-3)]">What we ask</p>
          <p className="mt-1 leading-relaxed">{a.question}</p>
          <div className="mt-auto pt-6"><Link href={a.link.href} className={`r-btn ${a.status === "Planned" ? "r-btn-ghost" : "r-btn-primary"}`}>{a.link.label}</Link></div>
        </article>
      ))}
    </div>
  );
}
