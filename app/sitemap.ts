import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/research/posts";
import { topicsIn } from "@/lib/research/topics";
import { SITE } from "@/lib/research/seo";

export const dynamic = "force-static";

const PAGES = ["", "/blog", "/reports/money-market-funds", "/tracker", "/playground", "/about", "/waitlist", "/whitepaper", "/disclaimer", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({ url: `${SITE}${p}` })),
    ...(["nigeria", "method"] as const).flatMap((g) => topicsIn(g).map((t) => ({ url: `${SITE}/${g}/${t.slug}` }))),
    ...POSTS.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
