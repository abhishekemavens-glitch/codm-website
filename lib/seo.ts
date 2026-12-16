
import type { Metadata } from "next";

/* =========================================================
   WEBSITE CONFIGURATION
========================================================= */

const FRONTEND_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://codm-frontend.vercel.app"
).replace(/\/+$/, "");

// Default image stored inside public/
const DEFAULT_IMAGE = "/og-image.jpg";

const SITE_NAME = "CODM Software Limited";

/* =========================================================
   YOAST SEO TYPE
========================================================= */

export type YoastSEO = {
  title?: string | null;
  metaDesc?: string | null;
};

/* =========================================================
   SEO OPTIONS
========================================================= */

type SEOOptions = {
  uri: string;
  fallbackTitle: string;
  seo?: YoastSEO | null;
  fallbackDescription?: string | null;
  type?: "website" | "article";
  image?: string | null;
};

/* =========================================================
   IMAGE URL HELPER
========================================================= */

function getAbsoluteImageUrl(
  image?: string | null
): string {
  const imageUrl = image?.trim() || DEFAULT_IMAGE;

  try {
    return new URL(imageUrl, `${FRONTEND_URL}/`).toString();
  } catch {
    return new URL(DEFAULT_IMAGE, `${FRONTEND_URL}/`).toString();
  }
}

/* =========================================================
   BUILD WORDPRESS METADATA
========================================================= */

export function buildWordPressMetadata({
  uri,
  fallbackTitle,
  seo,
  fallbackDescription,
  type = "website",
  image,
}: SEOOptions): Metadata {

  // Yoast SEO title
  const title =
    seo?.title?.trim() || fallbackTitle;

  // Yoast SEO description
  const description =
    seo?.metaDesc?.trim() ||
    fallbackDescription?.trim() ||
    undefined;

  // Correct canonical URL
  const canonicalUrl =
    new URL(uri, `${FRONTEND_URL}/`).toString();

  // Absolute featured image URL
  const imageUrl =
    getAbsoluteImageUrl(image);

  return {
    metadataBase: new URL(`${FRONTEND_URL}/`),

    title,

    ...(description
      ? { description }
      : {}),

    alternates: {
      canonical: canonicalUrl,
    },

    /* =========================================
       OPEN GRAPH - WHATSAPP / FACEBOOK / LINKEDIN
    ========================================= */

    openGraph: {
      type,

      url: canonicalUrl,

      siteName: SITE_NAME,

      title,

      ...(description
        ? { description }
        : {}),

      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },

    /* =========================================
       TWITTER / X PREVIEW
    ========================================= */

    twitter: {
      card: "summary_large_image",

      title,

      ...(description
        ? { description }
        : {}),

      images: [
        {
          url: imageUrl,
          alt: title,
        },
      ],
    },

    /* =========================================
       ROBOTS
    ========================================= */

    robots: {
      index: true,
      follow: true,
    },
  };
}

/* =========================================================
   PAGE SEO FROM WORDPRESS YOAST
========================================================= */

export async function getWordPressSEO(
  uri: string = "/"
): Promise<Metadata> {

  const WORDPRESS_GRAPHQL_URL =
    process.env.WORDPRESS_GRAPHQL_URL ||
    "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

  try {

    const response = await fetch(
      WORDPRESS_GRAPHQL_URL,
      {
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

          variables: {
            uri,
          },
        }),

        next: {
          revalidate: 60,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `WordPress SEO request failed: ${response.status}`
      );
    }

    const result = await response.json();

    if (result.errors) {
      throw new Error(
        "WordPress GraphQL SEO error"
      );
    }

    const page = result?.data?.pageBy;

    return buildWordPressMetadata({

      uri,

      fallbackTitle: page?.title
        ? `${page.title} | CODM`
        : SITE_NAME,

      seo: page?.seo,

      image:
        page?.featuredImage?.node?.sourceUrl,

    });

  } catch (error) {

    console.error(
      "WordPress SEO fetch failed:",
      error
    );

    return buildWordPressMetadata({
      uri,
      fallbackTitle: SITE_NAME,
    });
  }
}
