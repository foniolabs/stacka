import { TRUST } from "@/lib/research/sandbox/games";

/** Trust points, drawn as filled and empty circles. */
export default function Points({ left, small }: { left: number; small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {Array.from({ length: TRUST }, (_, i) => (
        <span key={i} aria-hidden="true" className={`${small ? "h-3 w-3" : "h-4 w-4"} rounded-full border border-[var(--r-ink)] transition-colors duration-500 ${i < left ? "bg-[var(--r-ink)]" : ""}`} />
      ))}
      <span className="sr-only">{left} of {TRUST} trust points</span>
    </span>
  );
}
