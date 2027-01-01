import { notFound } from "next/navigation";
import TopicPage from "@/components/research/TopicPage";
import { topicsIn } from "@/lib/research/topics";
import { pageMeta } from "@/lib/research/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return topicsIn("nigeria").map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = topicsIn("nigeria").find((x) => x.slug === slug);
  return t ? pageMeta({ title: `${t.label} | Stacka Research`, description: t.intro, path: `/nigeria/${t.slug}` }) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = topicsIn("nigeria").find((x) => x.slug === slug);
  if (!t) notFound();
  return <TopicPage topic={t} />;
}
