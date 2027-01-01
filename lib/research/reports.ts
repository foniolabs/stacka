/** Research agenda. "live" means there is something to open today. Keep statuses honest. */
export type Report = { id: string; title: string; question: string; status: string; link?: { label: string; href: string } };

export const SEC_NAV_URL = "https://sec.gov.ng/for-operators/keep-track-of-capital-market-data/net-asset-value-data/weekly-net-asset-value-for-cis/2026-weekly-nav-for-cis/";
export const PAPER_URL = "https://github.com/foniolabs/stacka/tree/main/research/mmf-tokenization/paper1";

export const NEXT_REPORTS: Report[] = [
  { id: "02", title: "Pricing of tokenized ETFs", question: "How closely do tokenized ETF prices follow the value of the fund, and what opens the gap?", status: "Planned" },
  { id: "03", title: "Nigeria's rules for tokenized securities", question: "How do the CBN and the SEC treat tokenized securities and funds today?", status: "Tracker live, report planned", link: { label: "Open the tracker", href: "/tracker" } },
  { id: "04", title: "Bank and fintech routes", question: "By what routes can Nigerians reach tokenized assets, and what do they cost?", status: "Planned" },
  { id: "05", title: "Risks inside a tokenized share", question: "What can go wrong between a tokenized share and the share itself?", status: "Planned" },
];

/** Share of each sell order paid in cash at the daily cut-off. Output of prototype/run_scenarios.py. */
export const SELL_SCENARIOS = [
  { name: "Calm day", selling: 2, paid: 100, rest: "Nobody waits" },
  { name: "Busy day", selling: 10, paid: 50, rest: "Rest paid after 7 days" },
  { name: "Panic", selling: 40, paid: 13, rest: "Rest paid after 14 days" },
  { name: "Severe panic, fund low on cash", selling: 80, paid: 6, rest: "Rest paid after 72 days" },
] as const;
