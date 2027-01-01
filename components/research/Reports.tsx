import Link from "next/link";
import { MMF } from "@/lib/research/mmf";
import { NEXT_REPORTS } from "@/lib/research/reports";

const FINDINGS = [
  { figure: `${MMF.largestSharePct}%`, text: "of all the money sits in one fund. The top three hold " + MMF.topThreeSharePct + "%." },
  { figure: "5 days", text: "is how long the largest fund can take to pay you, and longer for very large withdrawals." },
  { figure: `${MMF.worstBigFallPct}%`, text: "is the most any large fund shrank in one week of 2026, measured in units." },
];

export default function Reports() {
  return (
    <div>
      <article className="m-panel r-dark !p-6 sm:!p-10">
        <p className="text-[0.9375rem] text-[var(--r-ink-3)]">Report 01, in progress. Four of its sections are drafted.</p>
        <h3 className="r-display mt-3 max-w-3xl text-3xl sm:text-4xl">What happens if a Nigerian money market fund becomes a token?</h3>
        <dl className="mt-10 grid gap-8 md:grid-cols-3">
          {FINDINGS.map((f) => (
            <div key={f.figure} className="border-t border-[var(--r-ink-3)] pt-4">
              <dt className="r-display text-4xl tabular-nums sm:text-5xl">{f.figure}</dt>
              <dd className="mt-2 max-w-xs leading-relaxed text-[var(--r-ink-2)]">{f.text}</dd>
            </div>
          ))}
        </dl>
        <Link href="/reports/money-market-funds" className="r-btn r-btn-primary mt-10">Read the findings so far</Link>
      </article>

      <h3 className="r-display mt-14 text-2xl">Next on the list</h3>
      <ul className="mt-5 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
        {NEXT_REPORTS.map((r) => (
          <li key={r.id} className="grid gap-1.5 py-5 md:grid-cols-[1.1fr_1.6fr_8rem] md:items-baseline md:gap-8">
            <h4 className="font-medium">{r.title}</h4>
            <p className="leading-relaxed text-[var(--r-ink-3)]">{r.question}</p>
            {r.link ? <Link href={r.link.href} className="r-link justify-self-start md:justify-self-end">{r.link.label}</Link> : <span className="text-[0.9375rem] text-[var(--r-ink-3)] md:text-right">{r.status}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
