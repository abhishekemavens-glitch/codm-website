
import type { Metadata } from "next";

const WORDPRESS_GRAPHQL_URL =
  process.env.WORDPRESS_GRAPHQL_URL ||
  "https://lightyellow-echidna-411021.hostingersite.com/graphql";

const FRONTEND_URL = "https://codm-frontend.vercel.app";

const DEFAULT_TITLE =
  "CODM Software Limited | Top Salesforce Partner - CRM & AI Solutions";

const DEFAULT_DESCRIPTION =
  "CODM Software provides expert Salesforce consulting, AI & LLM development, CRM solutions, and custom software development for enterprises worldwide.";

type YoastSEO = {
  title?: string | null;
  metaDesc?: string | null;
};

type PageSEOResponse = {
  data?: {
    pageBy?: {
      id: string;
      title: string;
      uri: string;
      seo?: YoastSEO | null;
    } | null;
  };
  errors?: Array<{ message: string }>;
};

export async function getWordPressSEO(
  uri: string
): Promise<Metadata> {
  const canonicalUrl = new URL(uri, FRONTEND_URL).toString();

  try {
    const query = `
      query PageSEO($uri: String!) {
        pageBy(uri: $uri) {
          id
          title
          uri
          seo {
            title
            metaDesc
          }
        }
      }
    `;

    const response = await fetch(WORDPRESS_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { uri },
      }),
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(
        `WordPress GraphQL returned HTTP ${response.status}`
      );
    }

    const result: PageSEOResponse = await response.json();

    if (result.errors?.length) {
      throw new Error(result.errors[0].message);
    }

    const page = result.data?.pageBy;

    const title = page?.seo?.title?.trim() || DEFAULT_TITLE;
    const description =
      page?.seo?.metaDesc?.trim() || DEFAULT_DESCRIPTION;

    return {
      metadataBase: new URL(FRONTEND_URL),

      title,
      description,

      alternates: {
        canonical: canonicalUrl,
      },

      openGraph: {
        type: "website",
        url: canonicalUrl,
        siteName: "CODM Software Limited",
        title,
        description,
      },

      twitter: {
        card: "summary",
        title,
        description,
      },

      robots: {
        index: true,
        follow: true,
      },
    };
  } catch (error) {
    console.error("Yoast SEO fetch error:", error);

    return {
      metadataBase: new URL(FRONTEND_URL),
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      alternates: {
        canonical: canonicalUrl,
      },
    };
  }
}
