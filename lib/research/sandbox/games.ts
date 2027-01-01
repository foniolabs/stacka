/** The two live games and their levels. Kept apart from the rules so the first page stays light. */
export const GAMES = {
  manager: {
    hash: "run-the-fund",
    title: "Run the fund",
    who: "Play as the fund manager",
    pitch: "Savers come for their money while the clock runs. Invest what you can, and bring it back in time.",
  },
  group: {
    hash: "save-together",
    title: "Save together",
    who: "Play as a savings group",
    pitch: "Your group puts its money in a fund. Let it grow, and have cash ready when a member needs it.",
  },
} as const;
export type GameId = keyof typeof GAMES;
export const GAME_IDS = Object.keys(GAMES) as GameId[];
export const TRUST = 3;

export const LEVELS: Record<GameId, { name: string; sub: string; goal: number }[]> = {
  manager: [
    { name: "A quiet month", sub: "Learn how it works", goal: 80_000 },
    { name: "School fees", sub: "More savers, closer together", goal: 100_000 },
    { name: "A rumour", sub: "Many savers want out at once", goal: 90_000 },
  ],
  group: [
    { name: "Plenty of notice", sub: "Learn how it works", goal: 12_000 },
    { name: "Short notice", sub: "Some members cannot wait a week", goal: 10_000 },
    { name: "A hard season", sub: "Many needs, little warning", goal: 5_000 },
  ],
};
