/**
 * Detail pages behind the "Read more" cards on the home page.
 * Facts come from documents we read: see research/nigeria-rules-verification.md and
 * research/mmf-tokenization/paper1. Anything not yet checked is listed under "notYetKnown".
 * Not legal advice.
 */

export type Topic = {
  group: "nigeria" | "method";
  slug: string;
  label: string;
  title: string;
  intro: string;
  known: { heading: string; body: string; ref?: string }[];
  notYetKnown: string[];
  sources: { label: string; url?: string }[];
  next?: { label: string; href: string };
};

const CBN_PDF = "https://www.cbn.gov.ng/Out/2026/CCD/REGULATIONS%20FOR%20THE%20OPERATIONS%20OF%20NON-SECURITY%20VIRTUAL%20ASSETS%20IN%20NIGERIA.pdf";
const SEC_PDF = "https://sec.gov.ng/documents/1503/Proposed_Rules_on_Digital_and_Virtual_Asset_Operations_Custody_and_Markets.pdf";
const SEC_NAV = "https://sec.gov.ng/for-operators/keep-track-of-capital-market-data/net-asset-value-data/weekly-net-asset-value-for-cis/2026-weekly-nav-for-cis/";

export const TOPICS: Topic[] = [
  {
    group: "nigeria",
    slug: "regulators",
    label: "Regulators",
    title: "Two regulators, one transaction",
    intro:
      "A tokenized fund unit touches two Nigerian regulators at once. The Securities and Exchange Commission (SEC) governs the unit as a security. The Central Bank of Nigeria (CBN) governs the money that pays for it and settles it.",
    known: [
      {
        heading: "The CBN rules are in force",
        body: "The CBN issued its Regulations for the Operations of Non-Security Virtual Assets in a circular dated 5 November 2026, effective the same day. They cover stablecoins, virtual asset service providers, custody, transfer and settlement.",
        ref: "CBN circular PSP/DIR/PUB/CIR/001/004, s4.0",
      },
      {
        heading: "The split of authority",
        body: "The CBN regulates non-security virtual assets and the payment, settlement, remittance, foreign-exchange and custody services around them. The SEC regulates security virtual assets. When a security trade settles in naira, foreign currency or a regulated token, the settlement leg is the CBN's and the security stays with the SEC.",
        ref: "CBN Regulations s4.1, s4.2, s4.4",
      },
      {
        heading: "Listing does not authorise payment use",
        body: "Listing or trading a stablecoin on an SEC-regulated platform does not by itself authorise payment use. That needs CBN authorisation.",
        ref: "CBN Regulations s4.9, s4.10",
      },
      {
        heading: "The SEC tokenization rules are a draft",
        body: "The SEC text is titled “Proposed”, and a law-firm note says it does not yet have the force of law. It would let a registered operator tokenize “equities, bonds, loans, receivables or money market instruments” with SEC approval, require an independent legal opinion per project, and require each token to be classed liquid, less liquid or illiquid. A token is not liquid merely because it is tokenized. Secondary trading of tokenized treasury bills and money market instruments would be allowed only where the SEC authorises it.",
        ref: "SEC draft Part 14: 14(4), 14(5)(a)(iv), 14(6), 14(7)(b)",
      },
      {
        heading: "Money market funds already have SEC rules",
        body: "Nigerian money market funds are collective investment schemes under SEC rules and report net asset value to the SEC weekly. A tokenized unit would sit on top of that structure, not replace it.",
        ref: "SEC Nigeria weekly NAV data; fund documents (research Paper 1, Section 1)",
      },
    ],
    notYetKnown: [
      "Whether the SEC has adopted the digital-asset rules. We found no dated SEC notice or consultation deadline.",
      "Minimum capital for tokenization operators: the draft schedule says ₦500m, a law-firm note reports ₦1bn from separate guidelines we have not seen.",
      "Whether the SEC's 2025 move to mark-to-market valuation applies to money market funds. We have not read the circular.",
      "The Presidential Executive Order on Virtual Assets Coordination, 2026, and the Council it refers to. The CBN text mentions them; we have not read them.",
    ],
    sources: [
      { label: "CBN Regulations for the Operations of Non-Security Virtual Assets (PDF)", url: CBN_PDF },
      { label: "SEC Nigeria, Rules on Digital and Virtual Assets Operations, Custody and Markets: proposed text (PDF)", url: SEC_PDF },
      { label: "Stacka verification note, 20 November 2026", url: "/tracker" },
    ],
    next: { label: "See every rule in the tracker", href: "/tracker" },
  },
  {
    group: "nigeria",
    slug: "traditional-banks",
    label: "Traditional banks",
    title: "Banks hold the cash, the assets and the legal record",
    intro:
      "Before any token exists, a Nigerian money market fund already depends on banks and bank-owned firms. They matter for tokenization because the legal record and the cash both stay in the traditional system.",
    known: [
      {
        heading: "Who does what in a fund today",
        body: "A fund has a manager, a trustee, a custodian and a registrar. In the Stanbic IBTC Money Market Fund 2024 annual report, the trustee is FBNQuest Trustees and the custodian is UBA Global Investor Services. The registrar keeps the list of who owns what.",
        ref: "Stanbic IBTC MMF Annual Report 2024, pp. 3, 30",
      },
      {
        heading: "The register is the legal record",
        body: "In a typical Nigerian fund document, unit statements “constitute evidence of title”. A token would have to be tied legally to that register, or it would not prove ownership.",
        ref: "Norrenberger fund document template, p. 18",
      },
      {
        heading: "Cash in and out is a bank job",
        body: "Under the CBN rules the money leg of a securities trade, whether naira or a stablecoin, is the CBN's. Banks and licensed payment firms are the routes through which that money moves.",
        ref: "CBN Regulations s4.4",
      },
      {
        heading: "Redemption runs on bank time",
        body: "A fund pays redemptions within five business days and may take longer for large requests (Stanbic: requests over 25% of net assets). A token that trades all day does not change how fast the fund can turn investments into cash.",
        ref: "Stanbic IBTC MMF Annual Report 2024; Paper 1 Section 3",
      },
    ],
    notYetKnown: [
      "Which banks would act as on-ramp, custodian or settlement partner for a tokenized fund. We have not spoken to any, and we do not assume any will.",
      "The fees and settlement times banks would charge for these routes. This is the subject of planned Report 04.",
      "Whether the custodian and registrar of a given fund would agree to link a token to the register.",
    ],
    sources: [
      { label: "Stanbic IBTC Money Market Fund, Annual Report 2024" },
      { label: "Norrenberger money market fund document (template)" },
      { label: "CBN Regulations for the Operations of Non-Security Virtual Assets (PDF)", url: CBN_PDF },
      { label: "Paper 1 draft, Sections 1 to 4 (claims logs with page numbers)" },
    ],
    next: { label: "See the research agenda", href: "/#agenda" },
  },
  {
    group: "nigeria",
    slug: "crypto-native-banks",
    label: "Crypto-native banks",
    title: "New institutions face the same rules, with higher capital",
    intro:
      "Crypto-native firms in Nigeria move value with dollar stablecoins today. The new CBN rules decide who may keep doing that, and on what terms.",
    known: [
      {
        heading: "Stablecoins are sorted into classes",
        body: "Class 1 is naira-referenced and must be fully backed one to one in naira reserve assets. Class 2 is foreign-currency-referenced, such as a dollar stablecoin. There are also Prohibited Tokens. Each class needs a licensed issuer.",
        ref: "CBN Regulations s3.2, s3.8, s3.9",
      },
      {
        heading: "Capital is high",
        body: "Minimum paid-up capital is ₦10bn for a Class 1 issuer, ₦15bn for a Class 2 issuer and ₦1bn for other non-security virtual asset services, on top of any SEC capital. There is no exemption for offshore issuers.",
        ref: "CBN Regulations s15.1, s15.2, s15.3, s16.1",
      },
      {
        heading: "No yield on a naira stablecoin",
        body: "A naira stablecoin may not pay interest or yield. This is why a tokenized fund unit that passes on income cannot be designed as a stablecoin. It is a security and belongs with the SEC.",
        ref: "CBN Regulations s3.8 with s13.3",
      },
      {
        heading: "Existing operators have a transition period (reported)",
        body: "Two news outlets report a 180-day window for existing operators to comply. We have not found it in the CBN text.",
        ref: "BusinessDay and Finance Magnates, 6 November 2026",
      },
    ],
    notYetKnown: [
      "Which Nigerian crypto firms will apply for which licence. We name no firm until we have a source.",
      "How these firms handle dollar stablecoins today, and how the rules change it. This is part of planned Report 04.",
      "Whether any of them would distribute a tokenized fund, and under whose licence.",
    ],
    sources: [
      { label: "CBN Regulations for the Operations of Non-Security Virtual Assets (PDF)", url: CBN_PDF },
      { label: "BusinessDay explainer, 6 November 2026", url: "https://businessday.ng/business-economy/article/explainer-what-cbns-new-crypto-rules-mean-for-your-wallet-p2p-trades-and-stablecoins/" },
      { label: "Finance Magnates, 6 November 2026", url: "https://www.financemagnates.com/cryptocurrency/regulation/nigeria-erects-strict-stablecoin-wall-demanding-11m-local-subsidiaries-for-us-dollar-tokens/" },
    ],
    next: { label: "See every rule in the tracker", href: "/tracker" },
  },
  {
    group: "method",
    slug: "primary-sources",
    label: "Primary sources",
    title: "We cite the document, the page and the exact words",
    intro:
      "Every claim in our research has a source we opened and read. If we could not find the source, we say the claim is unknown instead of writing it.",
    known: [
      {
        heading: "The claims log",
        body: "Each paper section ends with a log: the claim, the source, the page, the exact wording and a status (verified, inferred or unknown). Anything we only saw reported by a news outlet or law firm is labelled that way.",
      },
      {
        heading: "Official fund data",
        body: "Our dataset of Nigerian money market funds is built from the SEC's own weekly net asset value spreadsheets: 46 files for the weeks from 2 January to 13 November 2026, covering 51 funds. A manifest lists each file's address, size and SHA-256 checksum, so anyone can confirm they have the same input.",
        ref: "SEC Nigeria weekly NAV for CIS",
      },
      {
        heading: "Known gaps in the data",
        body: "The published QA report lists what is missing or doubtful, including two missing values and the fact that the SEC's weekly and year-to-date yield columns are identical in 98.9% of rows, so we do not treat them as separate measures.",
      },
      {
        heading: "Rules",
        body: "Regulation is read from the regulator's own document with the section number. Two earlier claims we could not verify were dropped, not softened.",
      },
    ],
    notYetKnown: [
      "Some regulator pages return errors or block automated access. Where we could not open a source, it is listed as not read.",
    ],
    sources: [
      { label: "SEC Nigeria, weekly NAV for CIS, 2026", url: SEC_NAV },
      { label: "Stacka verification note, 20 November 2026" },
    ],
    next: { label: "See the research agenda", href: "/#agenda" },
  },
  {
    group: "method",
    slug: "open-models-and-code",
    label: "Open models and code",
    title: "Models you can run and check",
    intro:
      "Alongside each paper we build the model behind it. The rules are written as code, with tests that fail if the code breaks a rule.",
    known: [
      {
        heading: "A reference model in Python",
        body: "A small standard-library Python model of a tokenized money market fund: daily income, a stable ₦1 unit, a penalty for early exit, a two-party pause, a shared market-maker cash pool and a redemption queue. It has 23 tests, including that the books always balance.",
      },
      {
        heading: "Test-network contracts",
        body: "The same rules are written as Solidity contracts with 30 tests, run with Foundry, plus five cross-check tests that replay Python-model scenarios on the contract and compare the numbers. They use pretend naira with no value and are for a test network only. They are not audited and not for real money.",
      },
      {
        heading: "Design choices are marked",
        body: "Where a rule is our choice, not something a fund document says, the code is marked CHOICE. The market-maker price curve and the 10-business-day pause limit are examples.",
      },
      {
        heading: "Try it yourself",
        body: "A playground runs the same compiled contracts inside your browser, with no wallet or sign-up, and a clock you can move forward. You can act as a saver, the manager, the trustee or the market maker, and try the penalty, the pause, the shared market-maker cash and the redemption queue with pretend money. People with a crypto wallet can also use the same contracts on the Base Sepolia test network.",
      },
      {
        heading: "Code location",
        body: "The code lives in the project's public repository under research/mmf-tokenization/prototype.",
      },
    ],
    notYetKnown: [
      "The cross-check covers five scenarios, with differences from rounding of at most a fraction of a kobo. Penalty sharing, cash sources and weekend payment differ in design in ways those scenarios do not exercise; they are listed in the prototype README.",
      "The contracts are unaudited.",
      "Real-world operation would need SEC authorisation and a licensed fund manager; the model is evidence, not a product.",
    ],
    sources: [
      { label: "Stacka repository on GitHub", url: "https://github.com/foniolabs/stacka" },
    ],
    next: { label: "Open the playground", href: "/playground" },
  },
  {
    group: "method",
    slug: "disclosed-interests",
    label: "Disclosed interests",
    title: "No paid placements, and our interests are stated",
    intro:
      "Readers should know who is behind the research and what we gain from it. We do not take payment to feature, rank or favour any product or firm.",
    known: [
      {
        heading: "Who runs this",
        body: "Stacka is an independent research and engineering project under Fonio Labs. It is led by someone who builds tokenized-finance products and is completing a master's degree in financial engineering.",
      },
      {
        heading: "Why that matters",
        body: "Someone who builds products in this field has a view on it. We state this so readers can weigh our conclusions, and every claim carries a source so they can check it without trusting us.",
      },
      {
        heading: "No paid placements",
        body: "No fund, bank, exchange or token pays to appear in our research. If that changes for any report, the report will say so at the top.",
      },
      {
        heading: "Not advice",
        body: "Nothing here is investment, legal or tax advice. The test-network code uses pretend money.",
      },
    ],
    notYetKnown: [
      "A full per-report disclosure block (affiliations and positions) is planned for each published report.",
    ],
    sources: [
      { label: "About Stacka Research", url: "/about" },
      { label: "Disclaimer", url: "/disclaimer" },
    ],
    next: { label: "Read the disclaimer", href: "/disclaimer" },
  },
];

export const topicHref = (t: Pick<Topic, "group" | "slug">) => `/${t.group}/${t.slug}`;
export const topicsIn = (g: Topic["group"]) => TOPICS.filter((t) => t.group === g);
