"use client";

import { useState } from "react";
import Playground from "@/components/research/Playground";
import Sandbox from "@/components/research/Sandbox";
import { ADDRESSES, CHAIN } from "@/lib/research/playground";

export default function PlaygroundTabs() {
  const [tab, setTab] = useState<"sandbox" | "network">("sandbox");
  return (
    <div>
      <div className="border-b border-[var(--r-line)]">
        <div role="tablist" aria-label="How to try it" className="mx-auto flex max-w-6xl gap-2 px-4 pt-6 sm:px-6 lg:px-8">
          {([
            ["sandbox", "Try it now", "No wallet, no sign-up"],
            ["network", "Real test network", "For people with a crypto wallet"],
          ] as const).map(([id, label, sub]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`rounded-t-xl border border-b-0 px-5 py-3 text-left transition-colors ${tab === id ? "border-[var(--r-line)] bg-white" : "border-transparent text-[var(--r-ink-3)] hover:bg-white/60"}`}>
              <span className="block font-medium">{label}</span>
              <span className="block text-xs text-[var(--r-ink-3)]">{sub}</span>
            </button>
          ))}
        </div>
      </div>
      {tab === "sandbox" ? <Sandbox /> : (
        <>
          <p className="mx-auto max-w-6xl px-4 pt-8 text-[var(--r-ink-3)] sm:px-6 lg:px-8">
            The same contracts, live on a public test network and shared with other visitors. You need a browser wallet and free test ETH for fees.
          </p>
          <p className="r-mono mx-auto max-w-6xl break-all px-4 pt-3 text-[var(--r-ink-3)] sm:px-6 lg:px-8">
            Fund <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.fund}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.fund}</a>
            {" · "}Test naira <a className="underline" href={`${CHAIN.explorer}/address/${ADDRESSES.naira}`} target="_blank" rel="noopener noreferrer">{ADDRESSES.naira}</a>
          </p>
          <Playground />
        </>
      )}
    </div>
  );
}
