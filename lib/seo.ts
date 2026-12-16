import type { Metadata } from "next";

const FRONTEND_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://codmsoftware.co.uk";

// Used when a page has no featured image. Put this file in public/
const DEFAULT_IMAGE = "/og-image.jpg";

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
  image?: string | null;
};

export function buildWordPressMetadata({
  uri,
  fallbackTitle,
  seo,
  fallbackDescription,
  type = "website",
  image,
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
      images: [image || DEFAULT_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [image || DEFAULT_IMAGE],
      title,
      ...(description ? { description } : {}),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/* Page SEO from WordPress Yoast */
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
              featuredImage {
                node {
                  sourceUrl
                }
              }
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
      image: page?.featuredImage?.node?.sourceUrl,
    });
  } catch (error) {
    console.error("Homepage SEO fetch failed:", error);

    return buildWordPressMetadata({
      uri,
      fallbackTitle: "CODM Software Limited",
    });
  }
}
