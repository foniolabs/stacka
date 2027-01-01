/** Labelled bars drawn from zero, one per week or case. */
export default function WeekBars({ title, note, points, highlight, unit = "" }: { title: string; note: string; points: { week: string; value: number }[]; highlight: string; unit?: string }) {
  const max = Math.max(...points.map((p) => p.value));
  return (
    <figure className="m-panel my-10">
      <figcaption className="r-display text-xl">{title}</figcaption>
      <ol className="mt-6 flex items-end gap-1.5 sm:gap-3">
        {points.map((p) => (
          <li key={p.week} className="flex flex-1 flex-col items-center text-center">
            <span className="text-sm tabular-nums sm:text-base">{p.value}{unit}</span>
            <span aria-hidden className="mt-1.5 w-full rounded-t" style={{ height: `${(p.value / max) * 11}rem`, background: p.week === highlight ? "#111111" : "#B3B1AA" }} />
            <span className="mt-2 text-[0.8125rem] leading-tight text-[var(--r-ink-3)]">{p.week}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm text-[var(--r-ink-3)]">{note}</p>
    </figure>
  );
}
