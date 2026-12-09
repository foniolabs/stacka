/**
 * Playground configuration: a shared test deployment on Base Sepolia (chain 84532).
 * Pretend money only. Contracts: research/mmf-tokenization/prototype/contracts.
 */

export const CHAIN = {
  id: 84532,
  hex: "0x14a34",
  name: "Base Sepolia",
  rpc: "https://sepolia.base.org",
  explorer: "https://sepolia.basescan.org",
  faucets: [
    { label: "Coinbase faucet", url: "https://portal.cdp.coinbase.com/products/faucet" },
    { label: "Alchemy faucet", url: "https://www.alchemy.com/faucets/base-sepolia" },
  ],
};

export const ADDRESSES = {
  fund: "0x7e8Df68C3CEe893e73327f15886D0433a265b2bB",
  naira: "0x2CCC57D07AD445A1eaC22b4596FeCB5CCB6aA241",
};

export const NAIRA_ABI = [
  "function mint(address to, uint256 amount)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address, address) view returns (uint256)",
];

export const FUND_ABI = [
  "function today() view returns (uint256)",
  "function weekday() view returns (string)",
  "function paused() view returns (bool)",
  "function pausedUntil() view returns (uint256)",
  "function pauseReason() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function treasury() view returns (uint256)",
  "function makerCash() view returns (uint256)",
  "function pendingTotal() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function reserved(address) view returns (uint256)",
  "function pendingIncome(address) view returns (uint256)",
  "function verified(address) view returns (bool)",
  "function queueLength() view returns (uint256)",
  "function ordersLength() view returns (uint256)",
  "function queue(uint256) view returns (address holder, uint256 left, uint256 requestedDay, uint256 dueDay, bool finalised)",
  "function orders(uint256) view returns (address seller, uint256 units, uint256 maxDiscount, bool queueRest, uint256 day, uint256 filled, uint256 queued, uint256 kept, uint256 discount, uint8 status)",
  "function makerDiscount(uint256) view returns (uint256)",
  "function joinAsHolder()",
  "function subscribe(uint256 amount)",
  "function transfer(address to, uint256 units)",
  "function claimIncome() returns (uint256)",
  "function requestRedemption(uint256 units)",
  "function placeSellOrder(uint256 units, uint256 maxDiscount, bool queueRest) returns (uint256)",
  "function settleSales()",
  "function payDue()",
  "function redeemMakerInventory()",
  "function advanceDays(uint256 count)",
  "function playSignPauseAsManager(string reason, uint256 businessDays)",
  "function playSignPauseAsTrustee(string reason, uint256 businessDays)",
  "function playFundMaker(uint256 amount)",
  "function playMoveToInvestments(uint256 amount)",
  "function playReturnFromInvestments(uint256 amount)",
  "function playSetRate(uint256 newRateWad)",
];

export type InputKind = "naira" | "int" | "percent" | "bool" | "text" | "address";
export type ActionInput = { name: string; label: string; kind: InputKind; value: string };
export type Action = {
  id: string;
  contract: "fund" | "naira";
  fn: string;
  title: string;
  blurb: string;
  inputs: ActionInput[];
  /** When set, the first input is filled with the connected address. */
  useMe?: boolean;
};

export type Group = { id: string; title: string; intro: string; actions: Action[] };

export const GROUPS: Group[] = [
  {
    id: "setup",
    title: "1. Get set up",
    intro: "You need a little Base Sepolia ETH for gas (free from a faucet), some pretend naira, and permission to spend it.",
    actions: [
      { id: "mint", contract: "naira", fn: "mint", title: "Get pretend naira", blurb: "Mints test naira (tNGN) to your wallet. It has no value.", useMe: true, inputs: [
        { name: "to", label: "To", kind: "address", value: "" },
        { name: "amount", label: "Amount (naira)", kind: "naira", value: "1000000" },
      ] },
      { id: "approve", contract: "naira", fn: "approve", title: "Allow the fund to take your naira", blurb: "One-time permission so you can subscribe.", inputs: [
        { name: "spender", label: "Spender", kind: "address", value: "FUND" },
        { name: "amount", label: "Amount (naira)", kind: "naira", value: "100000000" },
      ] },
      { id: "join", contract: "fund", fn: "joinAsHolder", title: "Become a verified holder", blurb: "The real fund checks identity first. In the playground anyone can join. Only verified holders can hold or receive units.", inputs: [] },
    ],
  },
  {
    id: "hold",
    title: "2. Hold, send and earn",
    intro: "One unit is worth ₦1 and earns income every day at the fund's annual rate (17% at the start).",
    actions: [
      { id: "subscribe", contract: "fund", fn: "subscribe", title: "Buy units from the fund", blurb: "Pay naira, receive the same number of units. Your clock for the 30-day penalty starts now.", inputs: [{ name: "amount", label: "Amount (naira)", kind: "naira", value: "100000" }] },
      { id: "transfer", contract: "fund", fn: "transfer", title: "Send units to another holder", blurb: "The receiver must be verified. If you held the units under 30 days, the penalty applies. You keep the income you earned.", inputs: [
        { name: "to", label: "To", kind: "address", value: "" },
        { name: "units", label: "Units", kind: "naira", value: "10000" },
      ] },
      { id: "claim", contract: "fund", fn: "claimIncome", title: "Claim your income", blurb: "Pays the income you have earned, including income on units you already sold. Needs cash in the fund.", inputs: [] },
    ],
  },
  {
    id: "time",
    title: "3. Move the clock",
    intro: "Rules run on days. The playground clock is shared: anyone can move it forward, and it never goes back. Other visitors may have moved it.",
    actions: [
      { id: "advance", contract: "fund", fn: "advanceDays", title: "Move the clock forward", blurb: "Between 1 and 60 days. Income, penalties, pauses and payment dates all follow it.", inputs: [{ name: "count", label: "Days", kind: "int", value: "1" }] },
    ],
  },
  {
    id: "exit",
    title: "4. Leave the fund",
    intro: "There are two ways out: ask the fund to redeem (paid within 5 business days) or sell to the market maker (paid at the next cut-off). The penalty follows you either way.",
    actions: [
      { id: "redeem", contract: "fund", fn: "requestRedemption", title: "Ask the fund to redeem", blurb: "Your units are cancelled now and stop earning. Payment comes within 5 business days, or 10 if the day's requests were large.", inputs: [{ name: "units", label: "Units", kind: "naira", value: "10000" }] },
      { id: "sell", contract: "fund", fn: "placeSellOrder", title: "Place a sell order to the market maker", blurb: "Settles at the next cut-off together with everyone else's orders, so being first gives no advantage. Everyone gets the same price and the same fraction.", inputs: [
        { name: "units", label: "Units", kind: "naira", value: "10000" },
        { name: "maxDiscount", label: "Worst discount you accept (%)", kind: "percent", value: "2" },
        { name: "queueRest", label: "Send what is left to the fund's queue", kind: "bool", value: "true" },
      ] },
      { id: "settle", contract: "fund", fn: "settleSales", title: "Run the cut-off (settle sell orders)", blurb: "Settles orders placed before today. Anyone can call it. Move the clock a day first.", inputs: [] },
      { id: "pay", contract: "fund", fn: "payDue", title: "Pay the redemption queue", blurb: "Pays what is due, oldest day first. If the fund is short of cash, everyone from the same day gets the same fraction.", inputs: [] },
    ],
  },
  {
    id: "maker",
    title: "5. Act as the market maker",
    intro: "In the real fund the maker is a separate firm. Here anyone can try its side.",
    actions: [
      { id: "fundmaker", contract: "fund", fn: "playFundMaker", title: "Add cash to the maker", blurb: "The more cash it has, the more it can buy and the better the price.", inputs: [{ name: "amount", label: "Amount (naira)", kind: "naira", value: "60000" }] },
      { id: "redeemmaker", contract: "fund", fn: "redeemMakerInventory", title: "Maker redeems the units it bought", blurb: "Turns the maker's tokens back into cash through the fund's queue.", inputs: [] },
    ],
  },
  {
    id: "manager",
    title: "6. Act as the fund manager",
    intro: "Test what happens when the fund runs short of cash.",
    actions: [
      { id: "invest", contract: "fund", fn: "playMoveToInvestments", title: "Move cash into investments", blurb: "Cash leaves the fund. The contract refuses if it would leave less than 10% of what is owed.", inputs: [{ name: "amount", label: "Amount (naira)", kind: "naira", value: "500000" }] },
      { id: "return", contract: "fund", fn: "playReturnFromInvestments", title: "Bring cash back", blurb: "You supply the test naira.", inputs: [{ name: "amount", label: "Amount (naira)", kind: "naira", value: "500000" }] },
    ],
  },
  {
    id: "pause",
    title: "7. Pause the fund",
    intro: "A pause needs two parties to agree on the same reason and length, within a day of each other. Sign once as the manager and once as the trustee. A pause ends by itself.",
    actions: [
      { id: "pausem", contract: "fund", fn: "playSignPauseAsManager", title: "Sign the pause as the manager", blurb: "Stops subscriptions, transfers, sell orders and new redemptions. Accepted redemptions are still paid; income keeps accruing.", inputs: [
        { name: "reason", label: "Reason", kind: "text", value: "bank default under review" },
        { name: "businessDays", label: "Business days (1 to 10)", kind: "int", value: "3" },
      ] },
      { id: "pauset", contract: "fund", fn: "playSignPauseAsTrustee", title: "Sign the pause as the trustee", blurb: "Use exactly the same reason and length.", inputs: [
        { name: "reason", label: "Reason", kind: "text", value: "bank default under review" },
        { name: "businessDays", label: "Business days (1 to 10)", kind: "int", value: "3" },
      ] },
    ],
  },
];

export type Scenario = { title: string; goal: string; steps: string[]; expect: string };

export const SCENARIOS: Scenario[] = [
  {
    title: "The penalty follows every exit",
    goal: "See the early-exit penalty on a redemption, and see it disappear after 30 days.",
    steps: [
      "Do section 1 (naira, permission, join).",
      "Buy 100,000 units.",
      "Move the clock 10 days, then ask the fund to redeem 20,000 units.",
      "Read “Your income waiting”. It is 75% of what 20,000 units earned. The other 25% went to the holders who stayed.",
      "Move the clock 30 more days and redeem again. This time there is no penalty.",
    ],
    expect: "10 days at 17% on ₦20,000 is about ₦93.15. With the penalty you keep about ₦69.86.",
  },
  {
    title: "The market maker's cash is shared",
    goal: "See two sellers get the same price and the same fraction when the maker runs short.",
    steps: [
      "Use two wallets (two browser profiles, or switch accounts in your wallet). Set both up and buy units. Move the clock 30 days.",
      "Add 60,000 to the maker's cash.",
      "From each wallet, place a sell order for most of its units.",
      "Move the clock 1 day and run the cut-off.",
      "Open the orders table: both orders have the same price and sold the same fraction. The rest went to the fund's queue.",
    ],
    expect: "In the live run, ₦80,000 and ₦200,000 orders each sold 21.63% at a 0.9333% discount, and the maker's cash was all used.",
  },
  {
    title: "The fund runs short of cash",
    goal: "See redemptions shared fairly when the fund cannot pay everyone in full.",
    steps: [
      "Buy units from two or more wallets and ask the fund to redeem on the same day.",
      "As the manager, move most of the fund's cash into investments.",
      "Move the clock until the due date (shown in the queue table), then pay the queue.",
      "Everyone who asked on the same day received the same fraction, and the oldest day was paid first.",
    ],
    expect: "In the live run, two requests from the same day were each paid 59.2% of what they asked.",
  },
  {
    title: "Pause",
    goal: "See one signature fail, two succeed, and the pause end by itself.",
    steps: [
      "Sign the pause as the manager. The fund is not paused.",
      "Sign as the trustee with the same reason and length. The fund is paused.",
      "Try to buy units: it is refused.",
      "Move the clock past the end date: the fund opens again.",
    ],
    expect: "Anything accepted before the pause is still paid during it.",
  },
];
