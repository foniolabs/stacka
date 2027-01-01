import { pageMeta } from "@/lib/research/seo";

// The page itself runs in the browser, so its search details live here.
export const metadata = pageMeta({
  title: "Stacka product whitepaper (archive, November 2025)",
  description: "The archived November 2025 whitepaper for the earlier Stacka product. Stacka is now an independent research project.",
  path: "/whitepaper",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
