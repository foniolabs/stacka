import ResearchHeader from "@/components/research/ResearchHeader";
import ResearchFooter from "@/components/research/ResearchFooter";
import PlaygroundHome from "@/components/research/PlaygroundHome";
import { pageMeta } from "@/lib/research/seo";

export const metadata = pageMeta({
  title: "Playground: what would happen to your money? | Stacka",
  description: "Four short stories about your savings in a tokenized money market fund. Leave early, leave with everyone else, get cash tonight or see it frozen.",
  path: "/playground",
});

export default function PlaygroundPage() {
  return (
    <div className="research min-h-screen">
      <ResearchHeader />
      <main><PlaygroundHome /></main>
      <ResearchFooter />
    </div>
  );
}
