import { Briefcase, ShieldCheck, Store } from "lucide-react";
import type { PersonId } from "@/lib/research/sandbox/engine";

const LOOK: Record<PersonId, string> = {
  ada: "bg-[#1f5f8b]",
  bola: "bg-[#7a3e8e]",
  chidi: "bg-[#1f6f4a]",
  manager: "bg-[#111111]",
  trustee: "bg-[#8a4b12]",
  maker: "bg-[#8b2f3f]",
};

/** A character's token on the board: a coloured disc with a letter or a role icon. */
export function Avatar({ id, size = "md" }: { id: PersonId; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-8 w-8 text-sm" : "h-11 w-11 text-lg";
  const icon = size === "sm" ? 16 : 22;
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${box} ${LOOK[id]}`}>
      {id === "manager" ? <Briefcase size={icon} /> : id === "trustee" ? <ShieldCheck size={icon} /> : id === "maker" ? <Store size={icon} /> : id[0].toUpperCase()}
    </span>
  );
}
