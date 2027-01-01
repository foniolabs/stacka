import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import PlaygroundTabs from "@/components/research/PlaygroundTabs";
import { pageMeta } from "@/lib/research/seo";

export const metadata = pageMeta({
  title: "Playground: try a tokenized money market fund | Stacka",
  description: "Try a tokenized money market fund with pretend money. Save, withdraw, sell to a market maker and see what happens when everyone leaves at once.",
  path: "/playground",
});

export default function PlaygroundPage() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main>
        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
            <span className="m-label">Playground</span>
            <h1 className="r-display mt-4 max-w-2xl text-4xl sm:text-5xl">Run a tokenized money market fund</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--r-ink-2)]">
              Move pretend money, turn the keys, end the day and watch the safeguards work. No wallet and no sign-up.
            </p>
            <p className="mt-4 text-[var(--r-ink-3)]">Commercial paper and bonds will come after the money market fund.</p>
            <p className="mt-5 max-w-3xl text-sm text-[var(--r-ink-3)]">
              Not a product and not an offer. The code is unaudited research, and real operation would need SEC authorisation and a licensed fund manager. Here you play every role; a real fund keeps them separate.{" "}
              <Link className="underline" href="/method/open-models-and-code">Source and tests</Link>.
            </p>
          </div>
        </section>
        <PlaygroundTabs />
      </main>
      <ResearchFooter />
    </div>
  );
}
