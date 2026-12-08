
import type { Metadata } from "next";

const FRONTEND_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://codmsoftware.co.uk";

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

/* Homepage SEO from WordPress Yoast */
export async function getWordPressSEO(
  uri: string = "/"
): Promise<Metadata> {
  const WORDPRESS_GRAPHQL_URL =
    process.env.WORDPRESS_GRAPHQL_URL ||
    "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

  try {
    const response = await fetch(WORDPRESS_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query GetHomepageSEO($uri: String!) {
            pageBy(uri: $uri) {
              title
              seo {
                title
                metaDesc
              }
            }
          }
        `,
        variables: { uri },
      }),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error("WordPress SEO request failed");
    }

    const result = await response.json();
    const page = result?.data?.pageBy;

    return buildWordPressMetadata({
      uri,
      fallbackTitle: page?.title
        ? `${page.title} | CODM`
        : "CODM Software Limited",
      seo: page?.seo,
    });
  } catch (error) {
    console.error("Homepage SEO fetch failed:", error);

    return buildWordPressMetadata({
      uri,
      fallbackTitle: "CODM Software Limited",
    });
  }
}
