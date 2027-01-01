export const ZERO = BigInt(0);
export const num = (v: bigint) => Number(v) / 1e18;

/** A plain figure for a column already headed in naira. */
export const figure = (v: bigint | number, dp = 0) =>
  (typeof v === "number" ? v : num(v)).toLocaleString("en-NG", { minimumFractionDigits: dp, maximumFractionDigits: dp });

/** What the last entry did to a figure, e.g. +100,000. Keeps its line when nothing changed, so rows never jump. */
export function Change({ now, was, dp = 0 }: { now: bigint; was?: bigint; dp?: number }) {
  const d = was === undefined ? 0 : num(now) - num(was);
  const shown = Math.abs(d) >= (dp ? 0.005 : 0.5);
  return (
    <span className="block min-h-4 text-xs font-medium tabular-nums">
      {shown && <><span className="sr-only">changed by </span>{d > 0 ? "+" : "−"}{figure(Math.abs(d), dp)}</>}
    </span>
  );
}
