"use client";

import { useState } from "react";
import { WEEKLY_NAV } from "@/lib/research/mmf";

const W = 560, H = 240, TOP = 8;
const step = W / WEEKLY_NAV.length;
const y = (v: number) => TOP + (H - TOP) * (1 - v / 8);
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** One bar per week, drawn from zero. Hover or touch a bar to read that week. */
export default function NavChart() {
  const last = WEEKLY_NAV.length - 1;
  const [at, setAt] = useState(last);
  const [date, value] = WEEKLY_NAV[at];
  const first = WEEKLY_NAV[0], end = WEEKLY_NAV[last];

  function move(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, Math.floor(((e.clientX - box.left) / box.width) * WEEKLY_NAV.length))));
  }

  return (
    <figure>
      <figcaption>
        <span className="block text-[0.9375rem] text-[var(--r-ink-3)]">Money held in Nigerian money market funds</span>
        <span className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="r-display text-4xl tabular-nums sm:text-5xl">₦{value.toFixed(2)} trillion</span>
          <span className="text-[0.9375rem] tabular-nums text-[var(--r-ink-3)]">{day(date)}</span>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Weekly total from ${day(first[0])} to ${day(end[0])}. It rose from ₦${first[1].toFixed(2)} trillion to ₦${end[1].toFixed(2)} trillion.`}
        className="mt-6 block w-full touch-pan-y"
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setAt(last)}
      >
        {[2, 4, 6].map((v) => <line key={v} x1="0" x2={W} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity="0.14" />)}
        {WEEKLY_NAV.map(([d, v], i) => (
          <rect key={d} x={i * step + 1.5} y={y(v)} width={step - 3} height={H - y(v)} rx="2" fill={i === at ? "#111111" : "#B3B1AA"} />
        ))}
      </svg>
      <div className="mt-2 flex justify-between text-sm text-[var(--r-ink-3)]"><span>Jan 2026</span><span>Nov 2026</span></div>
    </figure>
  );
}
