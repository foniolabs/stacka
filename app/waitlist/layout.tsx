import { pageMeta } from "@/lib/research/seo";

// The page itself runs in the browser, so its search details live here.
export const metadata = pageMeta({
  title: "Get new Stacka research by email",
  description: "Get new Stacka reports and blog posts on tokenized funds, shares and ETFs in Nigeria by email.",
  path: "/waitlist",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
