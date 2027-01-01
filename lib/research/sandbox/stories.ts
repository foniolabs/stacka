import { Engine, PEOPLE, PersonId, explainEvents, naira, toWad, waitDays } from "./engine";

export type Step = { by: PersonId | "time"; title: string; text: string; button: string; run: (e: Engine) => Promise<string[]> };
export type Story = {
  id: string;
  title: string;
  blurb: string;
  setupText: string;
  start: PersonId;
  setup: (e: Engine) => Promise<string[]>;
  steps: Step[];
  lesson: string;
};

const as = (e: Engine, id: PersonId, fn: string, args: unknown[]) => e.send(PEOPLE[id].address, "fund", fn, args);
const saveFor = async (e: Engine, id: PersonId, amount: number) => as(e, id, "subscribe", [toWad(amount)]);
const say = async (e: Engine, r: Awaited<ReturnType<Engine["send"]>>) => (r.ok ? explainEvents(e, r.events) : [r.plain]);
const income = (e: Engine, id: PersonId) => e.view<bigint>("pendingIncome", [PEOPLE[id].address]);
const unpaid = (e: Engine, id: PersonId) => e.view<bigint>("earnedUnpaid", [PEOPLE[id].address]);

export const STORIES: Story[] = [
  {
    id: "penalty",
    title: "Leaving early costs you",
    blurb: "See the early-exit penalty on a withdrawal, and watch it disappear after 30 days.",
    setupText: "Amina saves ₦100,000 and Bola saves ₦900,000, both today.",
    start: "amina",
    setup: async (e) => {
      await saveFor(e, "amina", 100_000);
      await saveFor(e, "bola", 900_000);
      return ["Amina saved ₦100,000 and Bola saved ₦900,000."];
    },
    steps: [
      {
        by: "time",
        title: "Wait 10 days",
        text: "The money earns about 17% a year, a little every day.",
        button: "Wait 10 days",
        run: async (e) => {
          await waitDays(e, 10);
          return [`Amina's ₦100,000 has earned ${naira(await income(e, "amina"))} so far.`];
        },
      },
      {
        by: "amina",
        title: "Amina withdraws ₦20,000",
        text: "She has held it for only 10 days, under the 30-day limit.",
        button: "Amina withdraws ₦20,000",
        run: async (e) => {
          const r = await as(e, "amina", "requestRedemption", [toWad(20_000)]);
          const lines = await say(e, r);
          lines.push(`Amina keeps ${naira(await unpaid(e, "amina"))} of the income her ₦20,000 earned (75%). The other 25% went to the savers who stayed.`);
          return lines;
        },
      },
      {
        by: "time",
        title: "Wait 30 more days",
        text: "Amina's remaining ₦80,000 has now been in the fund for 40 days.",
        button: "Wait 30 days",
        run: async (e) => {
          await waitDays(e, 30);
          return ["Forty days since Amina saved."];
        },
      },
      {
        by: "amina",
        title: "Amina withdraws ₦20,000 again",
        text: "This time she has held it past 30 days.",
        button: "Amina withdraws ₦20,000",
        run: async (e) => {
          const before = await unpaid(e, "amina");
          const r = await as(e, "amina", "requestRedemption", [toWad(20_000)]);
          const lines = await say(e, r);
          const after = await unpaid(e, "amina");
          lines.push(`No penalty this time. She keeps everything her ₦20,000 earned: ${naira(after - before)}, which includes a small share of the earlier penalty.`);
          return lines;
        },
      },
    ],
    lesson: "The penalty protects the savers who stay. It applies whether you withdraw, send to someone or sell to the market maker, and it ends after 30 days.",
  },
  {
    id: "maker",
    title: "When the market maker runs low",
    blurb: "Two savers sell at once. See cash shared fairly instead of first come, first served.",
    setupText: "Amina saved ₦100,000, Bola ₦200,000 and Chidi ₦700,000, and a month has passed. The market maker has only ₦60,000 to buy with.",
    start: "amina",
    setup: async (e) => {
      await saveFor(e, "amina", 100_000);
      await saveFor(e, "bola", 200_000);
      await saveFor(e, "chidi", 700_000);
      await e.send(PEOPLE.maker.address, "fund", "playFundMaker", [toWad(60_000)]);
      await waitDays(e, 31);
      return ["Amina, Bola and Chidi saved, the market maker added ₦60,000, and 31 days passed."];
    },
    steps: [
      {
        by: "amina",
        title: "Amina puts in a sell order for ₦80,000",
        text: "Orders do not settle at once. They settle when the day ends.",
        button: "Amina sells ₦80,000",
        run: async (e) => say(e, await as(e, "amina", "placeSellOrder", [toWad(80_000), toWad(0.02), true])),
      },
      {
        by: "bola",
        title: "Bola puts in a sell order for ₦200,000",
        text: "Together the orders are far more than the market maker can buy.",
        button: "Bola sells ₦200,000",
        run: async (e) => say(e, await as(e, "bola", "placeSellOrder", [toWad(200_000), toWad(0.02), true])),
      },
      {
        by: "time",
        title: "The day ends",
        text: "The fund runs its daily routine and settles every order together.",
        button: "Wait 1 day",
        run: async (e) => {
          const lines = await explainEvents(e, await waitDays(e, 1));
          lines.push("Both sellers got the same price and the same share of their order. Being first made no difference.");
          return lines;
        },
      },
      {
        by: "time",
        title: "A week passes",
        text: "What the market maker could not buy went into the fund's normal withdrawal queue.",
        button: "Wait 1 week",
        run: async (e) => explainEvents(e, await waitDays(e, 7)),
      },
    ],
    lesson: "Sharing the market maker's cash removes the reward for rushing to sell first, which is what makes people run.",
  },
  {
    id: "short",
    title: "The fund runs short of cash",
    blurb: "Most of the fund is invested, and two savers withdraw the same day.",
    setupText: "Amina and Bola each saved ₦500,000. The fund will keep only ₦150,000 as ready cash.",
    start: "manager",
    setup: async (e) => {
      await saveFor(e, "amina", 500_000);
      await saveFor(e, "bola", 500_000);
      return ["Amina and Bola each saved ₦500,000."];
    },
    steps: [
      {
        by: "manager",
        title: "The manager invests ₦850,000",
        text: "The fund must keep at least 10% of what it owes as cash. ₦150,000 is enough to be allowed.",
        button: "Invest ₦850,000",
        run: async (e) => say(e, await as(e, "manager", "playMoveToInvestments", [toWad(850_000)])).then((l) => (l.length ? l : ["₦850,000 moved into investments. ₦150,000 stays as cash."])),
      },
      {
        by: "amina",
        title: "Amina asks to withdraw ₦400,000",
        text: "Payment is due in 5 working days, or 10 when a lot is requested in one day.",
        button: "Amina withdraws ₦400,000",
        run: async (e) => say(e, await as(e, "amina", "requestRedemption", [toWad(400_000)])),
      },
      {
        by: "bola",
        title: "Bola asks to withdraw ₦400,000, the same day",
        text: "Together this is far more than the cash on hand.",
        button: "Bola withdraws ₦400,000",
        run: async (e) => say(e, await as(e, "bola", "requestRedemption", [toWad(400_000)])),
      },
      {
        by: "time",
        title: "Three weeks pass",
        text: "The fund pays what it can on the due date.",
        button: "Wait 3 weeks",
        run: async (e) => {
          const lines = await explainEvents(e, await waitDays(e, 21));
          lines.push("Both received the same share of what they asked, because they asked on the same day. The rest stays owed and is paid as cash comes in.");
          return lines;
        },
      },
    ],
    lesson: "When cash is short, everyone who asked on the same day is treated the same, and earlier days are paid before later ones.",
  },
  {
    id: "pause",
    title: "Pausing the fund",
    blurb: "One signature is not enough. Two parties must agree, and the pause ends by itself.",
    setupText: "Amina saved ₦100,000.",
    start: "manager",
    setup: async (e) => {
      await saveFor(e, "amina", 100_000);
      return ["Amina saved ₦100,000."];
    },
    steps: [
      {
        by: "manager",
        title: "The manager signs a pause",
        text: "Reason: bank default under review. Length: 3 working days.",
        button: "Manager signs",
        run: async (e) => {
          await as(e, "manager", "playSignPauseAsManager", ["Bank default under review", BigInt(3)]);
          const paused = await e.view<boolean>("paused");
          return [paused ? "The fund is paused." : "One signature is not enough. The fund is still open."];
        },
      },
      {
        by: "trustee",
        title: "The trustee signs the same pause",
        text: "Same reason, same length.",
        button: "Trustee signs",
        run: async (e) => say(e, await as(e, "trustee", "playSignPauseAsTrustee", ["Bank default under review", BigInt(3)])),
      },
      {
        by: "amina",
        title: "Amina tries to save more",
        text: "While paused, saving, sending, selling and new withdrawals are all blocked.",
        button: "Amina saves ₦1,000",
        run: async (e) => {
          const r = await saveFor(e, "amina", 1000);
          return r.ok ? ["That worked, which it should not have."] : [`Refused: ${r.plain}`];
        },
      },
      {
        by: "time",
        title: "A week passes",
        text: "The pause ends by itself. Income kept building during it.",
        button: "Wait 1 week",
        run: async (e) => {
          await waitDays(e, 7);
          const r = await saveFor(e, "amina", 1000);
          return [r.ok ? "The fund is open again, and Amina can save." : `Still refused: ${r.plain}`, `Amina's savings earned ${naira(await income(e, "amina"))} in the meantime.`];
        },
      },
    ],
    lesson: "A pause needs two parties, a stated reason and an end date. It cannot be used to trap savers indefinitely.",
  },
];
