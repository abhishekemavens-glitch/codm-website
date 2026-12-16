
import type { Metadata } from "next";

const FRONTEND_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://codm-frontend.vercel.app"
).replace(/\/+$/, "");

const WORDPRESS_HOST =
  "lightyellow-echidna-411021.hostingersite.com";

const DEFAULT_IMAGE = "/og-image.jpg";

const SITE_NAME = "CODM Software Limited";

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

/* =========================================
   GET SOCIAL SHARING IMAGE
========================================= */

function getSocialImageUrl(
  image?: string | null
): string {
  try {
    const imageUrl = new URL(
      image || DEFAULT_IMAGE,
      `${FRONTEND_URL}/`
    );

    // Automatically convert WordPress WebP and GIF images.
if (
  imageUrl.protocol === "https:" &&
  imageUrl.hostname === WORDPRESS_HOST &&
  imageUrl.pathname.startsWith("/wp-content/uploads/") &&
  /\.(webp|gif)$/i.test(imageUrl.pathname)
) {
      const apiUrl = new URL(
        "/api/og-image",
        `${FRONTEND_URL}/`
      );

      apiUrl.searchParams.set(
        "src",
        imageUrl.toString()
      );

      return apiUrl.toString();
    }

    // JPG, PNG and other images remain unchanged.
    return imageUrl.toString();

  } catch (error) {
    console.error("Social image URL error:", error);

    return new URL(
      DEFAULT_IMAGE,
      `${FRONTEND_URL}/`
    ).toString();
  }
}

/* =========================================
   BUILD WORDPRESS METADATA
========================================= */

export function buildWordPressMetadata({
  uri,
  fallbackTitle,
  seo,
  fallbackDescription,
  type = "website",
  image,
}: SEOOptions): Metadata {

  const title =
    seo?.title?.trim() || fallbackTitle;

  const description =
    seo?.metaDesc?.trim() ||
    fallbackDescription?.trim() ||
    undefined;

  const canonicalUrl = new URL(
    uri,
    `${FRONTEND_URL}/`
  ).toString();

  const imageUrl = getSocialImageUrl(image);

  return {
    metadataBase: new URL(`${FRONTEND_URL}/`),

    title,

    ...(description ? { description } : {}),

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type,
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,

      ...(description ? { description } : {}),

      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,

      ...(description ? { description } : {}),

      images: [
        {
          url: imageUrl,
          alt: title,
        },
      ],
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

/* =========================================
   PAGE SEO FROM WORDPRESS YOAST
========================================= */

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
          variables: { uri },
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
      throw new Error("WordPress GraphQL error");
    }

    const page = result?.data?.pageBy;

    return buildWordPressMetadata({
      uri,

      fallbackTitle: page?.title
        ? `${page.title} | CODM`
        : SITE_NAME,

      seo: page?.seo,

      image: page?.featuredImage?.node?.sourceUrl,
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
