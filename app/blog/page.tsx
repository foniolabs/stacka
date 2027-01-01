import Link from "next/link";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import { COMING_UP, POSTS, postDate } from "@/lib/research/posts";

export const metadata = {
  title: "Blog | Stacka",
  description: "What we tested, what we found and what we still do not know about tokenized funds in Nigeria.",
};

export default function BlogPage() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <h1 className="r-display text-4xl sm:text-5xl">Blog</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--r-ink-2)]">Each post takes one question, says what we tested and shows what we found, including when we were wrong.</p>

        <ul className="mt-12 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
          {POSTS.map((p) => (
            <li key={p.slug} className="grid gap-2 py-8 md:grid-cols-[10rem_1fr] md:gap-8">
              <time dateTime={p.date} className="pt-1.5 text-[0.9375rem] text-[var(--r-ink-3)]">{postDate(p.date)}</time>
              <div>
                <h2 className="r-display text-2xl sm:text-3xl"><Link href={`/blog/${p.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">{p.title}</Link></h2>
                <p className="mt-3 leading-relaxed text-[var(--r-ink-2)]">{p.summary}</p>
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
