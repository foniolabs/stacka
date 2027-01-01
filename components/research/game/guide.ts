import { PersonId, toWad } from "@/lib/research/sandbox/engine";

/**
 * The first walk through the playground. Each step is one press: either a saver's
 * move (`fn`) or letting time pass (`days`). The step also counts if the player
 * makes the same move themselves further down the page.
 */
export type GuideStep = {
  say: string;
  why: string;
  button: string;
} & (
  | { by: PersonId; action: "save" | "collect" | "withdraw"; fn: string; args: () => unknown[]; done: string }
  | { by: "time"; days: number; done: string }
);

const save = (by: PersonId, name: string, say: string, why: string): GuideStep => ({
  by,
  action: "save",
  fn: "subscribe",
  args: () => [toWad(100_000)],
  say,
  why,
  button: `Save ₦100,000 for ${name}`,
  done: `${name} saved ₦100,000`,
});

export const GUIDE: GuideStep[] = [
  save("amina", "Amina", "Start here: Amina saves ₦100,000", "Amina, Bola and Chidi are three savers. Press the button, then look at the Change column."),
  save("bola", "Bola", "Good. Now it is Bola's turn", "Bola saves into the same fund as Amina."),
  save("chidi", "Chidi", "Now Chidi", "One more saver, and the fund holds ₦300,000."),
  {
    by: "time",
    days: 30,
    say: "Let a month pass",
    why: "The fund earns a little every day. The 17% a year is a model assumption.",
    button: "Skip one month",
    done: "A month passed",
  },
  {
    by: "amina",
    action: "collect",
    fn: "claimIncome",
    args: () => [],
    say: "Back to Amina: collect what she earned",
    why: "Her income goes to her pocket. Her savings stay in the fund.",
    button: "Collect Amina's income",
    done: "Amina collected income",
  },
  {
    by: "bola",
    action: "withdraw",
    fn: "requestRedemption",
    args: () => [toWad(20_000)],
    say: "Bola wants ₦20,000 back",
    why: "A withdrawal is not paid at once. Bola joins the list of people waiting.",
    button: "Withdraw ₦20,000 for Bola",
    done: "Bola asked to withdraw ₦20,000",
  },
  {
    by: "time",
    days: 7,
    say: "Wait a week for Bola to be paid",
    why: "The fund pays on the due date.",
    button: "Skip one week",
    done: "A week passed",
  },
];
