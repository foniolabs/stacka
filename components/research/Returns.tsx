"use client";

import { useEffect, useState } from "react";
import { RETURNS_2026 as R } from "@/lib/research/returns";
import { SEC_NAV_URL } from "@/lib/research/reports";

const SECONDS = 7;
const naira = (n: number) => `₦${n.toLocaleString("en-GB")}`;
const dollars = (n: number) => `$${Math.round(n / R.fx).toLocaleString("en-GB")}`;
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const month = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

type Slide = {
  key: string; name: string; title: string;
  value: (v: number) => string; usd: (v: number) => string;
  basis: string; source: { label: string; href: string };
};
const SLIDES: Slide[] = [
  {
    key: "mmf", name: "Money market funds", title: "Money held in Nigerian money market funds",
    value: (v) => `₦${v.toFixed(2)} trillion`, usd: (v) => `$${((v * 1000) / R.fx).toFixed(1)} billion`,
    basis: "Typical fund's reported yearly rate.", source: { label: "SEC Nigeria", href: SEC_NAV_URL },
  },
  {
    key: "etf", name: "ETFs", title: "Value of Nigeria's 12 listed ETFs",
    value: (v) => `₦${v.toFixed(1)} billion`, usd: (v) => `$${((v * 1000) / R.fx).toFixed(1)} million`,
    basis: `Middle ETF, to 13 Nov (−${Math.abs(R.etfRange[0])}% to +${R.etfRange[1]}%).`, source: { label: "SEC Nigeria", href: SEC_NAV_URL },
  },
  {
    key: "stocks", name: "Stocks", title: "₦1 million in Nigerian stocks",
    value: naira, usd: dollars,
    basis: "All-Share Index, before dividends.",
    source: { label: "Nairametrics", href: "https://nairametrics.com/2026/12/31/nigerian-stocks-gain-52-33-in-2026-extending-winning-streak-to-seven-years/" },
  },
  {
    key: "bills", name: "Treasury bills", title: "Yearly return on a one-year treasury bill",
    value: (v) => `${v.toFixed(1)}%`, usd: (v) => `${dollars(v * 10000)} on ₦1 million`,
    basis: "Bill bought 7 Jan and held for a year.", source: { label: "CBN", href: "https://www.cbn.gov.ng/rates/GovtSecurities.html" },
  },
];

function Chart({ slide }: { slide: Slide }) {
  const points = R.series[slide.key];
  const last = points.length - 1;
  const [at, setAt] = useState(last);
  const [date, value] = points[at];
  const top = Math.max(...points.map((p) => p[1]));
  const text = (i: number) => `${slide.value(points[i][1])} on ${day(points[i][0])}`;

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, Math.floor(((e.clientX - box.left) / box.width) * points.length))));
  }

  return (
    <figure className="flex h-full flex-col">
      <figcaption>
        <span className="block text-[0.9375rem] leading-6 text-[var(--r-ink-3)]">{slide.title}</span>
        <span className="r-display mt-1 block text-4xl tabular-nums sm:text-5xl">{slide.value(value)}</span>
        <span className="mt-1.5 block text-[0.9375rem] tabular-nums text-[var(--r-ink-2)]">{slide.usd(value)}, {day(date)}</span>
      </figcaption>
      <div
        role="img"
        aria-label={`2026: from ${text(0)} to ${text(last)}.`}
        className="relative mt-5 min-h-44 flex-1 touch-pan-y"
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setAt(last)}
      >
        <div className="absolute inset-0 flex items-stretch">
          {points.map(([d, v], i) => (
            <div key={d} className="flex flex-1 items-end justify-center">
              <div className="w-[72%] max-w-2 rounded-t-[2px]" style={{ height: `${(v / top) * 100}%`, background: i === at ? "#111111" : "#B3B1AA" }} />
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-sm text-[var(--r-ink-3)]"><span>{month(points[0][0])}</span><span>{month(points[last][0])}</span></div>
      <p className="mt-4 font-medium">₦1 million made about {naira(R.made[slide.key])} ({dollars(R.made[slide.key])})</p>
      <p className="mt-0.5 text-sm leading-6 text-[var(--r-ink-3)]">{slide.basis} Sources: <a className="r-link" href={slide.source.href} target="_blank" rel="noopener noreferrer">{slide.source.label}</a>, <a className="r-link" href="https://www.cbn.gov.ng/rates/ExchRateByCurrency.html" target="_blank" rel="noopener noreferrer">dollar rate</a></p>
    </figure>
  );
}

/**
 * One investment per slide, moving on by itself. It waits while a mouse is over it or the keyboard is in it,
 * a tap stops or restarts it, and the left and right arrow keys change slide.
 */
export default function Returns() {
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (stopped || busy || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setAt((at + 1) % SLIDES.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [at, stopped, busy]);

  return (
    <section
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="How four Nigerian investments did in 2026. Use the left and right arrow keys to change slide."
      className="h-full overflow-hidden"
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (by) setAt((at + by + SLIDES.length) % SLIDES.length);
      }}
      onClick={(e) => (e.nativeEvent as PointerEvent).pointerType === "touch" && setStopped(!stopped)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setBusy(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setBusy(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setBusy(true)}
      onBlur={() => setBusy(false)}
    >
      <div className="flex h-full gap-8 transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(calc(${-at} * (100% + 2rem)))` }}>
        {SLIDES.map((s, i) => (
          <div key={s.key} role="group" aria-roledescription="slide" aria-label={`${s.name}, ${i + 1} of ${SLIDES.length}`} inert={i !== at} className="w-full shrink-0">
            <Chart slide={s} />
          </div>
        ))}
      </div>
    </section>
  );
}
