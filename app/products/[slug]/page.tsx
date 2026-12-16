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
    console.error(
      "WordPress request failed:",
      error
    );
    return null;
  }
}

/* =========================================================
   GET PRODUCT PAGE FROM WORDPRESS
========================================================= */

async function getProductPage(
  slug: string
): Promise<{
  title: string;
  data: ProductPageData;
  seo?: YoastSEO | null;
} | null> {
  try {
    const data = await wpFetch<{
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

    const node = data?.productPage;

    if (!node?.productPageData) {
      return null;
    }

    return {
      title: node.title.replace(/&amp;/g, "&"),
      data: JSON.parse(
        node.productPageData
      ) as ProductPageData,
      seo: node.seo,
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
   YOAST SEO METADATA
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
    };
  }

  // Separate query, so an image problem can never break the page itself
  const media = await wpFetch<{
    productPage: {
      featuredImage?: { node?: { sourceUrl?: string | null } | null } | null;
    } | null;
  }>(
    `
      query GetProductImage($slug: ID!) {
        productPage(id: $slug, idType: SLUG) {
          featuredImage {
            node {
              sourceUrl
            }
          }
        }
      }
    `,
    { slug }
  );

  return buildWordPressMetadata({
    image: media?.productPage?.featuredImage?.node?.sourceUrl,
    uri: `/products/${slug}/`,
    fallbackTitle: `${productPage.title} | CODM`,
    seo: productPage.seo,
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

      {/* WordPress-managed section */}
<BuiltForEveryIndustry
  enabled={shared?.showIndustries === true}
/>

      {/* Latest Blogs */}
      {shared?.showBlogs && (
        <div className="relative z-10">
          <LatestBlogs />
        </div>
      )}

      {/* Contact CTA */}
      {shared?.showCta && (
        <div className="relative z-10">
          <ContactCTA />
        </div>
      )}
    </PageShell>
  );
}
