import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import { POSTS, postDate } from "@/lib/research/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return {};
  const images = [{ url: p.image, width: 1200, height: 627 }];
  return {
    title: `${p.title} | Stacka`,
    description: p.summary,
    openGraph: { type: "article", title: p.title, description: p.summary, url: `/blog/${p.slug}`, siteName: "Stacka", publishedTime: p.date, images },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6 md:py-20">
        <Link href="/blog" className="m-more">&larr; Blog</Link>
        <h1 className="r-display mt-8 text-4xl sm:text-5xl">{p.title}</h1>
        <p className="mt-5 text-[var(--r-ink-3)]"><time dateTime={p.date}>{postDate(p.date)}</time></p>
        <article className="r-post mt-10">{p.body}</article>
        <div className="mt-14 flex flex-wrap gap-3 border-t border-[var(--r-line)] pt-8">
          <Link href="/reports/money-market-funds" className="r-btn r-btn-primary">See all findings so far</Link>
          <Link href="/waitlist" className="r-btn r-btn-ghost">Email me new posts</Link>
        </div>
        <p className="mt-8 text-sm text-[var(--r-ink-3)]">Research, not investment advice.</p>
      </main>
      <ResearchFooter />
    </div>
  );
}
