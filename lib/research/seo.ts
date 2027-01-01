import type { Metadata } from "next";

export const SITE = "https://stacka.xyz";
export const AUTHOR = "Emmanuel Doji";
export const ORG = { "@type": "Organization", "@id": `${SITE}/#org`, name: "Stacka", url: SITE, logo: `${SITE}/brand/icons/apple-touch-icon.png`, parentOrganization: { "@type": "Organization", name: "Fonio Labs" } };

/** Title, description, main address and link preview for one page. */
export function pageMeta({ title, description, path, image = "/brand/share.png", article }: { title: string; description: string; path: string; image?: string; article?: { date: string } }): Metadata {
  const images = [{ url: image, width: 1200, height: 627, alt: title }];
  const shared = { title, description, url: path, siteName: "Stacka", locale: "en_GB", images };
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(article && { authors: [{ name: AUTHOR }] }),
    openGraph: article ? { ...shared, type: "article", publishedTime: article.date, authors: [AUTHOR] } : { ...shared, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
