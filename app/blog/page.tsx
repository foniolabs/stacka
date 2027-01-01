import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import { COMING_UP, POSTS, postDate } from "@/lib/research/posts";
import { AUTHOR, pageMeta } from "@/lib/research/seo";

export const metadata = pageMeta({
  title: "Blog: research on Nigerian funds and tokenization | Stacka",
  description: "What we tested, what we found and what we still do not know about money market funds and tokenization in Nigeria.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <h1 className="r-display text-4xl sm:text-5xl">Blog</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">Each post takes one question, says what we tested and shows what we found, including when we were wrong.</p>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((p) => (
            <li key={p.slug} className="group relative flex flex-col overflow-hidden rounded-[0.875rem] border border-[var(--r-line)] bg-[#f8f7f4] transition-colors focus-within:border-[var(--r-ink)] hover:border-[var(--r-ink)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" width={1200} height={627} className="h-auto w-full" />
              <div className="flex flex-1 flex-col p-5">
                <h2 className="r-display text-xl">
                  {/* the link covers the whole card */}
                  <Link href={`/blog/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline group-hover:decoration-1">{p.title}</Link>
                </h2>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--r-ink-2)]">{p.summary}</p>
                <p className="mt-auto pt-4 text-sm text-[var(--r-ink-3)]">{AUTHOR}, <time dateTime={p.date}>{postDate(p.date)}</time></p>
              </div>
            </li>
          ))}
        </ul>

        <h2 className="r-display mt-16 text-2xl">Questions we take up next</h2>
        <ul className="mt-5 space-y-3 leading-relaxed text-[var(--r-ink-2)]">
          {COMING_UP.map((q) => <li key={q}>{q}</li>)}
        </ul>
        <Link href="/waitlist" className="r-btn r-btn-ghost mt-8">Email me new posts</Link>
      </main>
      <ResearchFooter />
    </div>
  );
}
