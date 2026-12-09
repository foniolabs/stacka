import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import PlaygroundTabs from "@/components/research/PlaygroundTabs";

export const metadata = {
  title: "Playground | Stacka Research",
  description:
    "Try every rule of a tokenized money market fund on a public test network with pretend money: the exit penalty, the pause, the shared market-maker cash and the redemption queue.",
};

export default function PlaygroundPage() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main>
        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <span className="m-label">Playground</span>
            <h1 className="r-display mt-5 text-4xl sm:text-5xl">Try a tokenized money market fund with pretend money</h1>
            <p className="mt-7 text-xl leading-relaxed text-[var(--r-ink-2)]">
              See how a tokenized money market fund behaves, with pretend money. Save, send, withdraw, sell to the market maker, pause the fund and move time forward, and watch each safeguard work. Start with “Try it now”: no wallet and no sign-up.
            </p>
            <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5 text-[var(--r-ink-3)]">
              <li>“Try it now” is your own private copy, running in your browser. Nothing is sent anywhere, and “Start over” resets it.</li>
              <li>It is not a product and not an offer. The code is unaudited research, and real operation would need SEC authorisation and a licensed fund manager.</li>
              <li>Here you can act as the saver, the fund manager, the trustee or the market maker. A real fund separates them, and the rules are the same.</li>
            </ul>
            <p className="mt-4 text-sm text-[var(--r-ink-3)]">
              Source and tests: <Link className="underline" href="/method/open-models-and-code">open models and code</Link>.
            </p>
          </div>
        </section>
        <PlaygroundTabs />
      </main>
      <ResearchFooter />
    </div>
  );
}
