
import type { Metadata } from "next";

const FRONTEND_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://codm-frontend.vercel.app";

export type YoastSEO = {
  title?: string | null;
  metaDesc?: string | null;
};

type SEOOptions = {
  uri: string;
  fallbackTitle: string;
  seo?: YoastSEO | null;
  fallbackDescription?: string | null;
  type?: "website" | "article";
};

export function buildWordPressMetadata({
  uri,
  fallbackTitle,
  seo,
  fallbackDescription,
  type = "website",
}: SEOOptions): Metadata {
  const title = seo?.title?.trim() || fallbackTitle;
  const description =
    seo?.metaDesc?.trim() ||
    fallbackDescription?.trim() ||
    undefined;

  const canonicalUrl = new URL(uri, FRONTEND_URL).toString();

  return {
    metadataBase: new URL(FRONTEND_URL),
    title,
    ...(description ? { description } : {}),

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type,
      url: canonicalUrl,
      siteName: "CODM Software Limited",
      title,
      ...(description ? { description } : {}),
    },

    twitter: {
      card: "summary",
      title,
      ...(description ? { description } : {}),
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}
