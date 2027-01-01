import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import Newsletter from "@/components/research/Newsletter";
import Reports from "@/components/research/Reports";
import Returns from "@/components/research/Returns";
import { AssetChains, RolesPanel, RulesPanel, SellPanel } from "@/components/research/Panels";
import JsonLd from "@/components/research/JsonLd";
import { ORG, pageMeta, SITE } from "@/lib/research/seo";

const AUDIENCES = [
  {
    id: "regulators",
    title: "For regulators and policymakers",
    body: "Which CBN and SEC rules apply to a tokenized fund or share in Nigeria, which are still drafts, and where the gaps are.",
    panel: <RulesPanel />,
    link: { label: "Open the rules tracker", href: "/tracker" },
  },
  {
    id: "banks",
    title: "For banks and fintechs",
    body: "A tokenized fund still needs the same firms behind it. We work out what each would do differently, and what is still unknown about cost and settlement.",
    panel: <RolesPanel />,
    link: { label: "See what banks do in a fund", href: "/nigeria/traditional-banks" },
  },
  {
    id: "investors",
    title: "For investors",
    body: "What you would own, how you would get your money out, and what happens when many people want theirs on the same day.",
    panel: <SellPanel />,
    link: { label: "Try it in the playground", href: "/playground" },
  },
];

const TOOLS = [
  {
    title: "Money market fund playground",
    body: "Run a pretend fund in your browser. Save, sell, pause the fund and see who gets paid. The rules are the same contract code we test, and you need no wallet or sign-up.",
    link: { label: "Open the playground", href: "/playground" },
  },
  {
    title: "Nigeria rules tracker",
    body: "CBN and SEC rules on tokenized securities, funds and stablecoins. Each entry has its status, section number and a link to the source.",
    link: { label: "Open the tracker", href: "/tracker" },
  },
  {
    title: "Models, data and contracts",
    body: "The fund model, the weekly SEC dataset and the test contracts, with the tests that check them. Unaudited, and for pretend money only.",
    link: { label: "See what is in the code", href: "/method/open-models-and-code" },
  },
];

const NIGERIA = [
  { title: "Regulators", body: "How monetary and securities rules shape what can be issued, held and offered.", href: "/nigeria/regulators" },
  { title: "Traditional banks", body: "Incumbent banks as on- and off-ramps, custodians and settlement partners.", href: "/nigeria/traditional-banks" },
  { title: "Crypto-native banks", body: "How new institutions and dollar stablecoins already move value.", href: "/nigeria/crypto-native-banks" },
];

const METHOD = [
  { title: "Primary sources", body: "Filings, regulation and onchain data", href: "/method/primary-sources" },
  { title: "Open models and code", body: "Methods published, code shared where we can", href: "/method/open-models-and-code" },
  { title: "Disclosed interests", body: "No paid placements, ever", href: "/method/disclosed-interests" },
];

function Trio({ items }: { items: { title: string; body: string; href: string }[] }) {
  return (
    <div className="mt-14 grid divide-y divide-[var(--r-line)] border-y border-[var(--r-line)] md:grid-cols-3 md:divide-x md:divide-y-0">
      {items.map((it) => (
        <div key={it.title} className="px-6 py-10 text-center">
          <h3 className="r-display text-2xl">{it.title}</h3>
          <p className="mx-auto mt-3 max-w-[16rem] text-[0.9375rem] leading-relaxed text-[var(--r-ink-3)]">{it.body}</p>
          <Link href={it.href} className="m-more mt-6">Read more <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      ))}
    </div>
  );
}

export const metadata = pageMeta({
  title: "Stacka | Research on tokenized finance in Nigeria",
  description: "Independent research on what happens when Nigerian money market funds, ETFs and shares become tokens. Findings, data and a playground anyone can try.",
  path: "/",
});

export default function Home() {
  return (
    <div className="research min-h-screen">
      <JsonLd data={{ "@graph": [ORG, { "@type": "WebSite", name: "Stacka", url: SITE, publisher: { "@id": ORG["@id"] } }] }} />
      <ResearchHeader />

      <main>
        {/* Hero: what we do, beside what each investment made last year */}
        <section>
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8">
            <div>
              <h1 className="r-display r-reveal text-5xl sm:text-6xl lg:-mt-2">Open research and engineering for tokenized finance</h1>
              <p className="r-reveal mt-7 max-w-md text-lg leading-relaxed text-[var(--r-ink-2)]" style={{ animationDelay: ".08s" }}>
                We study what happens when funds and shares become tokens, starting with Nigerian money market funds.
              </p>
              <div className="r-reveal mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".12s" }}>
                <Link href="/reports/money-market-funds" className="r-btn r-btn-primary">Read the findings</Link>
                <Link href="/playground" className="r-btn r-btn-ghost">Try the playground</Link>
              </div>
            </div>
            <div className="r-reveal min-w-0" style={{ animationDelay: ".16s" }}>
              <Returns />
            </div>
          </div>
        </section>

        {/* Reports */}
        <section id="agenda" className="scroll-mt-16 border-t border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl md:text-5xl">Research</h2>
            <div className="mt-10"><Reports /></div>
          </div>
        </section>

        {/* Three audiences */}
        {AUDIENCES.map((a) => (
          <section key={a.id} id={a.id} className="scroll-mt-16 border-t border-[var(--r-line)]">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:gap-16 lg:px-8 md:py-20">
              <div>
                <h2 className="r-display max-w-md text-3xl sm:text-4xl">{a.title}</h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-[var(--r-ink-3)]">{a.body}</p>
                <Link href={a.link.href} className="r-btn r-btn-primary mt-7">{a.link.label}</Link>
              </div>
              {a.panel}
            </div>
          </section>
        ))}

        {/* Coverage */}
        <section id="coverage" className="scroll-mt-16 border-t border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <h2 className="r-display max-w-2xl text-3xl sm:text-4xl md:text-5xl">What stands behind each token</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--r-ink-3)]">A token is only as good as the thing under it. These are the three kinds we cover.</p>
            <AssetChains />
          </div>
        </section>

        {/* Engineering */}
        <section id="engineering" className="scroll-mt-16 border-t border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl md:text-5xl">Tools you can use now</h2>
            <ul className="mt-10 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
              {TOOLS.map((t) => (
                <li key={t.title} className="grid gap-4 py-8 md:grid-cols-[1fr_1.5fr_13rem] md:items-center md:gap-10">
                  <h3 className="r-display text-2xl">{t.title}</h3>
                  <p className="leading-relaxed text-[var(--r-ink-3)]">{t.body}</p>
                  <Link href={t.link.href} className="r-btn r-btn-ghost justify-self-start whitespace-nowrap md:justify-self-end">{t.link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Nigeria */}
        <section id="nigeria" className="scroll-mt-20 border-t border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 md:py-28 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl md:text-5xl">Where the CBN, banks and crypto meet</h2>
            <p className="mx-auto mt-5 max-w-xl text-[var(--r-ink-3)]">
              Tokenized assets matter in emerging markets only if regulators, banks and new institutions can work with them.
            </p>
            <Trio items={NIGERIA} />
          </div>
        </section>

        {/* Open by default: tabbed report viewer + three columns */}
        <section id="method" className="scroll-mt-20 border-t border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 md:py-28 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl md:text-5xl">How we work</h2>
            <p className="mx-auto mt-5 max-w-xl text-[var(--r-ink-3)]">Each claim has a source you can open, and the models and code are public.</p>
            <Trio items={METHOD} />
          </div>
        </section>

        {/* Newsletter */}
        <section className="border-t border-[var(--r-line)]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-20 lg:px-8">
            <h2 className="r-display text-3xl sm:text-4xl">Get an email when we publish</h2>
            <div className="md:justify-self-end"><Newsletter /></div>
          </div>
        </section>
      </main>

      <ResearchFooter />
    </div>
  );
}
