import { KeyRound } from "lucide-react";
import type { Picture } from "@/lib/research/sandbox/tales";

const swatch = "h-4 w-4 shrink-0 rounded-[4px] border";

/** Money drawn as blocks, or the two keys that freeze the fund. */
export default function MoneyPicture({ picture }: { picture: Picture }) {
  if (picture.kind === "keys") {
    const keys = [["Fund manager", picture.manager], ["Trustee", picture.trustee]] as const;
    return (
      <ul className="flex gap-10 sm:gap-14">
        {keys.map(([name, turned]) => (
          <li key={name} className="text-center">
            <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full border transition-colors duration-500 ${turned ? "border-[var(--r-ink)] bg-[var(--r-ink)] text-white" : "border-[var(--r-ink-3)] text-[var(--r-ink-3)]"}`}>
              <KeyRound size={30} strokeWidth={1.5} aria-hidden="true" className={`transition-transform duration-500 motion-reduce:transition-none ${turned ? "rotate-90" : ""}`} />
            </span>
            <span className="mt-3 block">{name}</span>
            <span className="block text-sm text-[var(--r-ink-3)]">{turned ? "Key turned" : "Key not turned"}</span>
          </li>
        ))}
      </ul>
    );
  }
  const count = Math.round(picture.total / picture.each);
  const filled = picture.solid / picture.each;
  const big = count <= 4;
  return (
    <div>
      <div aria-hidden="true" className={`grid gap-1.5 sm:gap-2 ${big ? "max-w-md grid-cols-4" : "max-w-lg grid-cols-10"}`}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="h-9 overflow-hidden rounded-md border border-[var(--r-ink)] sm:h-10">
            <span className="block h-full origin-left bg-[var(--r-ink)] transition-transform duration-500 motion-reduce:transition-none"
              style={{ transform: `scaleX(${Math.round(Math.max(0, Math.min(1, filled - i)) * 100) / 100})`, transitionDelay: `${i * 20}ms` }} />
          </span>
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-x-8 gap-y-2 sm:flex-row">
        {picture.solidLabel && <li className="flex items-center gap-2"><span aria-hidden="true" className={`${swatch} border-[var(--r-ink)] bg-[var(--r-ink)]`} />{picture.solidLabel}</li>}
        {picture.restLabel && <li className="flex items-center gap-2"><span aria-hidden="true" className={`${swatch} border-[var(--r-ink)]`} />{picture.restLabel}</li>}
      </ul>
    </div>
  );
}
