/** The four questions a visitor can pick. Kept apart from the stories so the first page stays light. */
export const QUESTIONS = [
  { id: "leave-early", title: "What if I leave early?", sub: "You take your money out after 10 days" },
  { id: "everyone-leaves", title: "What if everyone wants out?", sub: "The fund does not have enough cash ready" },
  { id: "cash-tonight", title: "Can I get cash tonight?", sub: "You cannot wait a week to be paid" },
  { id: "freeze", title: "Can someone freeze my money?", sub: "There is trouble, and the fund may close for a while" },
] as const;
export type QuestionId = (typeof QUESTIONS)[number]["id"];
