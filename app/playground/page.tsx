import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import Playground from "@/components/research/Playground";
import { ADDRESSES, CHAIN } from "@/lib/research/playground";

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
              This runs our research contracts on {CHAIN.name}, a public test network. Buy units, send them, sell to the market maker, redeem, pause the fund and move the clock forward to see each safeguard work. Everything is pretend money.
            </p>
            <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5 text-[var(--r-ink-3)]">
              <li>It is a shared sandbox. Other visitors act at the same time, and anyone can move the clock, so numbers may change between your steps.</li>
              <li>It is not a product and not an offer. The code is unaudited research, and real operation would need SEC authorisation and a licensed fund manager.</li>
              <li>In the playground anyone can be the manager, the trustee or the market maker. The real fund separates them, and the rules are identical.</li>
            </ul>
            <p className="r-mono mt-6 break-all text-[var(--r-ink-3)]">
              Fund{" "}
              <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.fund}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.fund}</a>
              {" · "}Test naira{" "}
              <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.naira}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.naira}</a>
            </p>
            <p className="mt-4 text-sm text-[var(--r-ink-3)]">
              Source and tests: <Link className="underline" href="/method/open-models-and-code">open models and code</Link>.
            </p>
          </div>
        </section>
        <Playground />
      </main>
      <ResearchFooter />
    </div>
  );
}
