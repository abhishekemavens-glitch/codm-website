
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  buildWordPressMetadata,
  type YoastSEO,
} from "@/lib/seo";

import PageShell from "@/components/PageShell";
import ProductPage, {
  type ProductPageData,
} from "@/components/ProductPage";
import LatestBlogs from "@/components/LatestBlogs";
import ContactCTA from "@/components/ContactCTA";
import BuiltForEveryIndustry from "@/components/BuiltForEveryIndustry";

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

/* =========================================================
   WORDPRESS GRAPHQL FETCH
========================================================= */

async function wpFetch<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T | null> {
  try {
    const response = await fetch(WORDPRESS_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables,
      }),
      next: {
        revalidate: 60,
      },
    });

    if (!response.ok) {
      console.error("WordPress HTTP error:", response.status);
      return null;
    }

    const result = await response.json();

    if (result.errors) {
      console.error("WordPress GraphQL error:", result.errors);
      return null;
    }

    return result?.data ?? null;
  } catch (error) {
    console.error("WordPress request failed:", error);
    return null;
  }
}

/* =========================================================
   PRODUCT PAGE TYPES
========================================================= */

type ProductPageResponse = {
  title: string;
  data: ProductPageData;
  seo?: YoastSEO | null;
  featuredImage?: string;
};

/* =========================================================
   GET PRODUCT PAGE FROM WORDPRESS
========================================================= */

async function getProductPage(
  slug: string
): Promise<ProductPageResponse | null> {
  const response = await wpFetch<{
    productPage: {
      title: string;
      productPageData: string | null;
      seo?: YoastSEO | null;
    } | null;
  }>(
    `
      query GetProductPage($slug: ID!) {
        productPage(id: $slug, idType: SLUG) {
          title
          productPageData
          seo {
            title
            metaDesc
          }
        }
      }
    `,
    {
      slug,
    }
  );

  const node = response?.productPage;

  if (!node?.productPageData) {
    console.error("Product page data missing:", slug);
    return null;
  }

  /* Parse product page content */

  let productData: ProductPageData;

  try {
    productData = JSON.parse(
      node.productPageData
    ) as ProductPageData;
  } catch (error) {
    console.error("Product page JSON parsing failed:", {
      slug,
      error,
    });

    return null;
  }

  /* Extract hero image for social sharing */

  const heroImage = (
    productData as ProductPageData & {
      hero?: {
        image?: {
          light?: string;
          dark?: string;
        };
      };
    }
  ).hero?.image?.light;

  const featuredImage =
    typeof heroImage === "string" &&
    heroImage.startsWith("https://")
      ? heroImage
      : undefined;

  console.log("Product page loaded:", {
    slug,
    title: node.title,
    featuredImage,
  });

  return {
    title: node.title.replace(/&amp;/g, "&"),
    data: productData,
    seo: node.seo,
    featuredImage,
  };
}

/* =========================================================
   GENERATE STATIC PARAMS
========================================================= */

export async function generateStaticParams() {
  const response = await wpFetch<{
    productPages: {
      nodes: {
        slug: string | null;
      }[];
    };
  }>(
    `
      query AllProductPages {
        productPages(first: 100) {
          nodes {
            slug
          }
        }
      }
    `
  );

  return (response?.productPages?.nodes ?? [])
    .map((node) => node.slug)
    .filter(
      (slug): slug is string =>
        typeof slug === "string" && slug.length > 0
    )
    .map((slug) => ({
      slug,
    }));
}

/* =========================================================
   YOAST SEO + OPEN GRAPH METADATA
========================================================= */

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const productPage = await getProductPage(slug);

  if (!productPage) {
    return {
      title: "Product not found | CODM",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildWordPressMetadata({
    uri: `/products/${slug}/`,
    fallbackTitle: `${productPage.title} | CODM`,
    seo: productPage.seo,
    image: productPage.featuredImage,
  });
}

/* =========================================================
   PRODUCT DETAIL PAGE
========================================================= */

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const { slug } = await params;

  const productPage = await getProductPage(slug);

  if (!productPage) {
    notFound();
  }

  const shared = productPage.data.shared;

  return (
    <PageShell>
      <ProductPage
        title={productPage.title}
        data={productPage.data}
      />

      <BuiltForEveryIndustry
        enabled={shared?.showIndustries === true}
      />

      {shared?.showBlogs && (
        <div className="relative z-10">
          <LatestBlogs />
        </div>
      )}

      {shared?.showCta && (
        <div className="relative z-10">
          <ContactCTA />
        </div>
      )}
    </PageShell>
  );
}
