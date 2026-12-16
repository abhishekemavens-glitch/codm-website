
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
      console.error(
        "WordPress HTTP error:",
        response.status
      );
      return null;
    }

    const result = await response.json();

    if (result.errors) {
      console.error(
        "WordPress GraphQL error:",
        result.errors
      );
      return null;
    }

    return result?.data ?? null;

  } catch (error) {
    console.error("WordPress request failed:", error);
    return null;
  }
}

/* =========================================================
   GET PRODUCT PAGE FROM WORDPRESS
========================================================= */

type ProductPageResponse = {
  title: string;
  data: ProductPageData;
  seo?: YoastSEO | null;
  featuredImage?: string;
};

async function getProductPage(
  slug: string
): Promise<ProductPageResponse | null> {
  try {
    const data = await wpFetch<{
      productPage: {
        title: string;
        productPageData: string | null;

        featuredImage?: {
          node?: {
            sourceUrl?: string | null;
          } | null;
        } | null;

        seo?: YoastSEO | null;
      } | null;
    }>(
      `
        query GetProductPage($slug: ID!) {
          productPage(id: $slug, idType: SLUG) {
            title

            productPageData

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
      {
        slug,
      }
    );

    const node = data?.productPage;

    if (!node?.productPageData) {
      return null;
    }

    /* Featured image from WordPress */
    const imageUrl =
      node.featuredImage?.node?.sourceUrl;

    const featuredImage =
      typeof imageUrl === "string" &&
      imageUrl.startsWith("https://")
        ? imageUrl
        : undefined;

    console.log("Product SEO image:", {
      slug,
      featuredImage,
    });

    /* Parse product page content */
    let productData: ProductPageData;

    try {
      productData = JSON.parse(
        node.productPageData
      ) as ProductPageData;

    } catch (error) {
      console.error(
        "Product page JSON parsing failed:",
        error
      );

      return null;
    }

    return {
      title: node.title.replace(/&amp;/g, "&"),

      data: productData,

      seo: node.seo,

      featuredImage,
    };

  } catch (error) {
    console.error(
      "Failed to load product page:",
      error
    );

    return null;
  }
}

/* =========================================================
   GENERATE STATIC PARAMS
========================================================= */

export async function generateStaticParams() {
  const data = await wpFetch<{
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

  return (data?.productPages?.nodes ?? [])
    .map((node) => node.slug)
    .filter(
      (slug): slug is string =>
        typeof slug === "string" &&
        slug.length > 0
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

  console.log("Generating product metadata:", {
    slug,
    title: productPage.title,
    featuredImage: productPage.featuredImage,
  });

  return buildWordPressMetadata({
    uri: `/products/${slug}/`,

    fallbackTitle:
      `${productPage.title} | CODM`,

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

      {/* PRODUCT PAGE CONTENT */}

      <ProductPage
        title={productPage.title}
        data={productPage.data}
      />

      {/* BUILT FOR EVERY INDUSTRY */}

      <BuiltForEveryIndustry
        enabled={shared?.showIndustries === true}
      />

      {/* LATEST BLOGS */}

      {shared?.showBlogs && (
        <div className="relative z-10">
          <LatestBlogs />
        </div>
      )}

      {/* CONTACT CTA */}

      {shared?.showCta && (
        <div className="relative z-10">
          <ContactCTA />
        </div>
      )}

    </PageShell>
  );
}
