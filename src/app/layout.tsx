import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getSiteCopy } from "@/lib/site-copy-server";
import { defaultSiteCopy } from "@/lib/site-copy";
import { getSiteDetails } from "@/lib/site-details-server";
import { defaultSiteDetails } from "@/lib/site-details";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getSiteCopy().catch(() => defaultSiteCopy);
  return {
    metadataBase: new URL("https://darisav.by"),
    title: { default: copy.seoTitle, template: copy.seoTemplate },
    description: copy.seoDescription,
    keywords: copy.seoKeywords.split(",").map((item) => item.trim()).filter(Boolean),
    openGraph: { title: copy.seoSocialTitle, description: copy.seoSocialDescription, locale: "ru_BY", type: "website", images: [{ url: "/images/hero-daria-mobile.jpg", width: 1122, height: 1402, alt: copy.seoImageAlt }] },
    twitter: { card: "summary_large_image", title: copy.seoSocialTitle, description: copy.seoSocialDescription, images: ["/images/hero-daria-mobile.jpg"] },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [copy, details] = await Promise.all([getSiteCopy().catch(() => defaultSiteCopy), getSiteDetails().catch(() => defaultSiteDetails)]);
  const structuredData = { "@context": "https://schema.org", "@type": "Person", name: copy.seoPersonName, jobTitle: copy.seoPersonJob, knowsAbout: copy.seoPersonKnows.split("\n").map((item) => item.trim()).filter(Boolean), sameAs: [details.instagramUrl, details.telegramUrl] };
  return <html lang="ru"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />{children}</body></html>;
}
