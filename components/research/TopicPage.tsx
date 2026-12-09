import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import { Topic, topicHref, topicsIn } from "@/lib/research/topics";

export default function TopicPage({ topic }: { topic: Topic }) {
  const siblings = topicsIn(topic.group).filter((t) => t.slug !== topic.slug);
  const back = topic.group === "nigeria" ? { label: "Starting in Nigeria", href: "/#nigeria" } : { label: "Open by default", href: "/#method" };
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main>
        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <Link href={back.href} className="m-more">&larr; {back.label}</Link>
            <span className="m-label mt-8 block w-fit">{topic.label}</span>
            <h1 className="r-display mt-5 text-4xl sm:text-5xl">{topic.title}</h1>
            <p className="mt-7 text-xl leading-relaxed text-[var(--r-ink-2)]">{topic.intro}</p>
          </div>
        </section>

        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="r-mono text-[var(--r-ink-3)]">What we know</h2>
            <div className="mt-8 divide-y divide-[var(--r-line)] border-y border-[var(--r-line)]">
              {topic.known.map((k) => (
                <article key={k.heading} className="grid gap-3 py-7 md:grid-cols-[1fr_2fr] md:gap-10">
                  <h3 className="r-display text-xl">{k.heading}</h3>
                  <div>
                    <p className="leading-relaxed text-[var(--r-ink-2)]">{k.body}</p>
                    {k.ref && <p className="r-mono mt-3 text-[var(--r-ink-3)]">{k.ref}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="r-mono text-[var(--r-ink-3)]">Not yet known</h2>
            <ul className="mt-6 space-y-3">
              {topic.notYetKnown.map((n) => (
                <li key={n} className="flex gap-3 leading-relaxed text-[var(--r-ink-2)]">
                  <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--r-ink-3)]" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-b border-[var(--r-line)]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="r-mono text-[var(--r-ink-3)]">Sources</h2>
            <ul className="mt-6 space-y-3">
              {topic.sources.map((s) => (
                <li key={s.label}>
                  {s.url ? (
                    s.url.startsWith("/") ? (
                      <Link href={s.url} className="m-more">{s.label} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
                    ) : (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="m-more">{s.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
                    )
                  ) : (
                    <span className="text-[var(--r-ink-2)]">{s.label}</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-[var(--r-ink-3)]">Not legal advice. Check the primary document before relying on anything here.</p>
            {topic.next && <div className="mt-8"><Link href={topic.next.href} className="r-btn r-btn-primary">{topic.next.label}</Link></div>}
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
            <h2 className="r-mono text-[var(--r-ink-3)]">Also in this group</h2>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              {siblings.map((t) => (
                <li key={t.slug}><Link href={topicHref(t)} className="m-more">{t.label} <ArrowRight className="h-4 w-4" aria-hidden /></Link></li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <ResearchFooter />
    </div>
  );
}
