import type { ReactNode } from "react";
import Link from "next/link";
import WeekBars from "@/components/research/WeekBars";
import { SEC_NAV_URL } from "@/lib/research/reports";

/** Blog posts, newest first. Add one object per post; the index and the page are built from it. */
export type Post = { slug: string; title: string; date: string; summary: string; image: string; body: ReactNode; /** Shown on a local dev server only. Remove to publish, and set the date to that day. */ draft?: boolean };

/** Units in the fund with the largest weekly fall, 25 September 2026 = 100. From the H2 test on SEC weekly files. */
const WORST_FUND = [
  { week: "25 Sep", value: 100 },
  { week: "2 Oct", value: 100 },
  { week: "9 Oct", value: 103 },
  { week: "16 Oct", value: 126 },
  { week: "23 Oct", value: 127 },
  { week: "30 Oct", value: 105 },
  { week: "6 Nov", value: 106 },
  { week: "13 Nov", value: 107 },
];

const ALL: Post[] = [
  {
    slug: "did-a-nigerian-fund-see-a-run-in-2026",
    title: "Did any Nigerian money market fund see a run in 2026?",
    date: "2027-01-01",
    summary: "Four large funds each lost more than 10% of their units in a single week. We expected none.",
    image: "/blog/did-a-nigerian-fund-see-a-run-in-2026.png",
    body: (
      <>
        <p>A run is when many people ask for their money back at the same time. The fund may not have enough cash ready, so it has to sell investments in a hurry, and the last people to ask can wait longest.</p>
        <p>We are studying whether turning fund units into tokens would make a run more likely. To test that, we first need to know how bad a bad week has been in real life.</p>

        <h2>What we expected</h2>
        <p>We guessed that nothing in 2026 would be big enough to learn from. We decided the guess would be wrong if any large fund lost more than 10% of its units in one week.</p>

        <h2>What we did</h2>
        <p>SEC Nigeria publishes a file every week with the size and unit price of each fund. We took the files from 2 January to 13 November 2026 and divided size by price to get the number of units. Then we compared each week with the one before.</p>
        <p>We counted a fund as large if it held at least ₦10 billion the week before. That gave us 26 funds and 1,043 weekly changes.</p>

        <h2>What we found</h2>
        <p>We were wrong. Four large funds each had a week in which they lost more than 10% of their units. The worst lost 17.6%.</p>
        <p>That fund&apos;s story is worth seeing week by week.</p>
        <WeekBars title="Units in the fund with the worst week" note="25 September 2026 = 100. Source: our calculation from SEC Nigeria weekly files." points={WORST_FUND} highlight="30 Oct" />
        <p>In the week to 16 October the fund grew by about ₦18.7 billion. In the week to 30 October it shrank by about ₦18.3 billion. One explanation is a large investor putting money in for a short time and taking it out again. The files do not say who moved the money, so we cannot confirm it.</p>
        <p>Three of the four funds had grown quickly in the weeks before they fell. For the fourth, the fall came in the first week we could measure.</p>
        <p>Smaller funds moved more. Counting every fund from ₦1 billion up, there were 12 falls of more than 10%, and the worst was 30.6%.</p>

        <h2>Were these runs?</h2>
        <p>We do not know. A fund can shrink quickly because one big customer left, and that is different from a crowd rushing out. The number of holders in the four large funds barely changed, but at least one fund appears not to update that number every week.</p>

        <h2>What the data cannot show</h2>
        <ul>
          <li>Anything that started and ended within a few days, because the files are weekly.</li>
          <li>How much was withdrawn in total. We only see money in minus money out.</li>
          <li>How funds behave in a crisis. The whole sector shrank in only one week of the period, by 0.28%.</li>
        </ul>
        <p>We also chose the ₦10 billion line after seeing that some funds of that size had fallen, so it was not a blind choice. We have left fund names out because a fast week is not proof of a problem.</p>

        <h2>What we do with this</h2>
        <p>Our model can now include a week where 20% of units leave, because something close to that has happened. Cases where 40% or 80% leave are still our own assumptions, and we label them that way.</p>
        <p>Next we test whether a market maker, a firm that buys units from people who want cash sooner, can shorten the wait. You can <Link href="/playground">try the current version in the playground</Link>.</p>
        <p>Source: <a href={SEC_NAV_URL} target="_blank" rel="noopener noreferrer">SEC Nigeria, weekly net asset values, 2026</a>. If you work at a fund manager or trustee and think we have read something wrong, please tell us.</p>
      </>
    ),
  },
];

export const POSTS = ALL.filter((p) => !p.draft || process.env.NODE_ENV === "development");

/** Questions for the coming posts. No dates here, so the site never promises one. */
export const COMING_UP = [
  ...ALL.filter((p) => !POSTS.includes(p)).map((p) => p.title),
  "Can a market maker stop a queue for cash?",
  "If you leave a day before everyone else, do you get a better deal?",
  "Would a token make a fund cheaper or easier to join?",
  "Who would be the market maker, and at what price?",
];

export const postDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
