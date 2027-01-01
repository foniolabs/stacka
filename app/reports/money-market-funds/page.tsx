import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import NavChart from "@/components/research/NavChart";
import { SellPanel } from "@/components/research/Panels";
import { MMF } from "@/lib/research/mmf";
import { PAPER_URL, SEC_NAV_URL } from "@/lib/research/reports";
import { pageMeta } from "@/lib/research/seo";

export const metadata = pageMeta({
  title: "Nigerian money market funds: findings so far | Stacka",
  description: "What SEC Nigeria data, fund documents and our model show about turning money market fund units into tokens.",
  path: "/reports/money-market-funds",
});

const FINDINGS: { title: string; body: string; source: string; post?: string }[] = [
  {
    title: "Most of the money is in a few funds",
    body: `On 13 November 2026 there were ${MMF.funds} funds. The largest held ${MMF.largestSharePct}% of the money and the top three held ${MMF.topThreeSharePct}%. A problem at one of them would matter far more than a problem at the other ${MMF.funds - 3}.`,
    source: "SEC Nigeria weekly files, 13 November 2026",
  },
  {
    title: `The middle fund reported a yield of ${MMF.medianYieldPct}%`,
    body: "That is a yearly rate, not what a fund earned that week. The SEC files do not define the column, so we worked this out from how the numbers behave.",
    source: "SEC Nigeria weekly files, 13 November 2026. Reading of the column is ours",
  },
  {
    title: "Withdrawals take days",
    body: "The largest fund has five days to pay a withdrawal. It can take longer when a quarter of the fund is being withdrawn, and it can suspend withdrawals. A token that trades all day would not make the fund itself pay any faster.",
    source: "Stanbic IBTC Money Market Fund, Annual Report 2024, pp. 30 and 33",
  },
  {
    title: "A lot of money already moves through",
    body: "In 2024 the largest fund paid out ₦572bn. That is one and a half times what it held when the year began. It still doubled in size, from ₦381bn to ₦784bn, because more came in.",
    source: "Stanbic IBTC Money Market Fund, Annual Report 2024, p. 33",
  },
  {
    title: `The worst week for a large fund was a ${MMF.worstBigFallPct}% fall`,
    body: `We looked at every week of 2026 for the ${MMF.bigFunds} funds that held ₦10bn or more. In ${MMF.bigFalls} of ${MMF.bigFundWeeks.toLocaleString("en-GB")} cases a fund lost over 10% of its units in a week. Most of those funds had grown quickly just before, so this may be large investors passing through. The data cannot show whether any of it was a run.`,
    source: "Our calculation from SEC Nigeria weekly files, 2 January to 13 November 2026",
    post: "/blog/did-a-nigerian-fund-see-a-run-in-2026",
  },
];

const UNKNOWN = [
  "How real people would behave. Our model assumes how many sell; it does not predict it.",
  "Whether the SEC would allow a tokenized fund unit to be traded. Its rules are still a draft.",
  "Who would act as market maker, and what they would charge.",
  "What happens inside a week. The SEC figures are weekly, so a run lasting two days would not show.",
];

export default function MoneyMarketFundsReport() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main>
        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <p className="text-[var(--r-ink-3)]">Report 01, in progress. Findings as of 30 December 2026.</p>
            <h1 className="r-display mt-4 text-4xl sm:text-5xl">What happens if a Nigerian money market fund becomes a token?</h1>
            <p className="mt-7 text-xl leading-relaxed text-[var(--r-ink-2)]">
              A money market fund pools people&apos;s savings and lends them out for short periods. We are testing whether turning its units into tokens makes the fund easier to join and leave, without making a rush of withdrawals more likely.
            </p>
            <div className="mt-12"><NavChart /></div>
            <p className="mt-4 text-sm text-[var(--r-ink-3)]">Source: <a className="r-link" href={SEC_NAV_URL} target="_blank" rel="noopener noreferrer">SEC Nigeria, weekly net asset values</a>.</p>
          </div>
        </section>

        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl">What we have found</h2>
            <div className="mt-8 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
              {FINDINGS.map((f) => (
                <article key={f.title} className="grid gap-3 py-8 md:grid-cols-[1fr_1.7fr] md:gap-10">
                  <h3 className="r-display text-xl">{f.title}</h3>
                  <div>
                    <p className="leading-relaxed text-[var(--r-ink-2)]">{f.body}</p>
                    <p className="mt-3 text-sm text-[var(--r-ink-3)]">Source: {f.source}.</p>
                    {f.post && <Link href={f.post} className="r-link mt-3 inline-block">Read how we tested this</Link>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto grid max-w-4xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:items-center md:py-20 lg:px-8">
            <div>
              <h2 className="r-display text-3xl sm:text-4xl">A market maker helps on quiet days</h2>
              <p className="mt-5 leading-relaxed text-[var(--r-ink-2)]">
                In our design, a market maker buys units from people who want cash before the fund pays. We ran it on a pretend fund of ₦1bn with 200 equal holders.
              </p>
              <p className="mt-4 leading-relaxed text-[var(--r-ink-2)]">
                On a calm day everyone is paid at once. When 40% of holders sell together, each gets 13% of their money that day and waits for the rest. How long they wait depends mostly on the fund&apos;s own cash.
              </p>
              <Link href="/playground" className="r-btn r-btn-primary mt-7">Try it in the playground</Link>
            </div>
            <SellPanel />
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl">What we do not know</h2>
            <ul className="mt-6 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
              {UNKNOWN.map((u) => <li key={u} className="py-4 leading-relaxed text-[var(--r-ink-2)]">{u}</li>)}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={PAPER_URL} target="_blank" rel="noopener noreferrer" className="r-btn r-btn-primary">Read the draft sections on GitHub</a>
              <Link href="/waitlist" className="r-btn r-btn-ghost">Email me when it is finished</Link>
            </div>
            <p className="mt-8 text-sm text-[var(--r-ink-3)]">Research, not investment advice. We have no agreement with any fund named here.</p>
          </div>
        </section>
      </main>
      <ResearchFooter />
    </div>
  );
}
