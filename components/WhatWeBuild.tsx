"use client";

import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import SectionHeading from "@/components/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/Reveal";

type CardLayout = "feature-left" | "compact" | "feature-right" | "card-top";

type SectionHeadingSettings = {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
};

type ProductNode = {
  id: string;
  title: string;
  excerpt: string | null;
  iconUrl: string | null;
  productTags: string[] | null;
  cardLayout: string | null;
  cardUrl: string | null;
  cardOpenInNewTab: boolean;
  buttonText: string | null;
  buttonUrl: string | null;
  buttonOpenInNewTab: boolean;
  featuredImage?: {
    node?: {
      sourceUrl?: string;
      altText?: string;
    } | null;
  } | null;
};

const LAYOUTS: CardLayout[] = [
  "feature-left",
  "compact",
  "feature-right",
  "card-top",
];

function normalizeLayout(value: string | null): CardLayout {
  return LAYOUTS.includes(value as CardLayout)
    ? (value as CardLayout)
    : "card-top";
}

/* WordPress sends titles with HTML entities (e.g. &#038;) */
function decodeEntities(text: string): string {
  if (typeof document === "undefined") return text;
  const el = document.createElement("textarea");
  el.innerHTML = text;
  return el.value;
}

/* =========================================================
   SINGLE CARD
   ========================================================= */

function ProductCard({ product }: { product: ProductNode }) {
  const layout = normalizeLayout(product.cardLayout);
  const image = product.featuredImage?.node;
  const tags = product.productTags ?? [];
  const hasCardLink = Boolean(product.cardUrl);

  const handleCardClick = () => {
    if (!product.cardUrl) return;

    if (product.cardOpenInNewTab) {
      window.open(product.cardUrl, "_blank", "noopener,noreferrer");
    } else {
      window.location.assign(product.cardUrl);
    }
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Let the independent button/link handle its own keyboard interaction.
    if ((event.target as HTMLElement).closest("a, button")) return;

    if (hasCardLink && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleCardClick();
    }
  };

  const media = image?.sourceUrl ? (
    <div className="wwb-media">
      <img
        src={image.sourceUrl}
        alt={image.altText || decodeEntities(product.title)}
        loading="lazy"
      />
    </div>
  ) : null;

  const body = (
    <div className="wwb-body">
      {product.iconUrl && (
        <div className="wwb-icon">
          <img src={product.iconUrl} alt="" />
        </div>
      )}

      <h3 className="wwb-title">{decodeEntities(product.title)}</h3>

      {product.excerpt && (
        <div
          className="wwb-desc"
          dangerouslySetInnerHTML={{ __html: product.excerpt }}
        />
      )}

      {tags.length > 0 && (
        <ul className="wwb-tags">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}

      {product.buttonText && product.buttonUrl && (
        <a
          href={product.buttonUrl}
          target={product.buttonOpenInNewTab ? "_blank" : undefined}
          rel={product.buttonOpenInNewTab ? "noopener noreferrer" : undefined}
          className="wwb-button"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          {product.buttonText}
          <span aria-hidden="true"> →</span>
        </a>
      )}
    </div>
  );

  let cardContent;

  if (layout === "feature-right") {
    cardContent = (
      <>
        {body}
        {media}
      </>
    );
  } else if (layout === "feature-left") {
    cardContent = (
      <>
        {media}
        {body}
      </>
    );
  } else if (layout === "compact") {
    cardContent = (
      <>
        <div className="wwb-glow" aria-hidden="true" />
        {body}
      </>
    );
  } else {
    cardContent = (
      <>
        {media}
        {body}
      </>
    );
  }

  const cardClassName =
    layout === "compact"
      ? "wwb-card wwb-compact"
      : layout === "card-top"
        ? "wwb-card wwb-card-top"
        : `wwb-card wwb-feature wwb-feature-${
            layout === "feature-right" ? "right" : "left"
          }`;

  return (
    <article
      className={cardClassName}
      onClick={hasCardLink ? handleCardClick : undefined}
      onKeyDown={hasCardLink ? handleCardKeyDown : undefined}
      role={hasCardLink ? "link" : undefined}
      tabIndex={hasCardLink ? 0 : undefined}
      aria-label={hasCardLink ? `View ${decodeEntities(product.title)}` : undefined}
      style={{ cursor: hasCardLink ? "pointer" : undefined }}
    >
      {cardContent}
    </article>
  );
}

/* =========================================================
   SECTION
   ========================================================= */

export default function WhatWeBuild({
  eyebrow = "What We Build",
  title = "Meet the products",
  highlight = "we're building.",
  description = "A full spectrum of AI capabilities — designed, engineered and delivered as secure, scalable systems your teams can actually use.",
}: {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
}) {
  const [products, setProducts] = useState<ProductNode[]>([]);
  const [sectionHeading, setSectionHeading] = useState<SectionHeadingSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/wordpress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              query WhatWeBuild {
                whatWeBuildSectionHeading {
                  eyebrow
                  title
                  highlight
                  description
                }
                aiProducts(
                  first: 20
                  where: {
                    status: PUBLISH
                    orderby: { field: MENU_ORDER, order: ASC }
                  }
                ) {
                  nodes {
                    id
                    title
                    excerpt
                    iconUrl
                    productTags
                    cardLayout
                    cardUrl
                    cardOpenInNewTab
                    buttonText
                    buttonUrl
                    buttonOpenInNewTab
                    featuredImage {
                      node {
                        sourceUrl
                        altText
                      }
                    }
                  }
                }
              }
            `,
          }),
        });

        if (!response.ok) {
          throw new Error(`WordPress request failed: ${response.status}`);
        }

        const result = await response.json();

        if (result.errors) {
          console.error("What We Build GraphQL Error:", result.errors);
          return;
        }

        setProducts(result?.data?.aiProducts?.nodes ?? []);
        setSectionHeading(result?.data?.whatWeBuildSectionHeading ?? null);
      } catch (error) {
        console.error("Failed to load What We Build:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  /* Nothing published yet: hide the whole section */
  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section id="what-we-build" className="wwb-section">
      <div className="wwb-container">
        <Reveal distance={20}>
          <SectionHeading
            eyebrow={sectionHeading?.eyebrow ?? eyebrow}
            title={sectionHeading?.title ?? title}
            gradientText={sectionHeading?.highlight ?? highlight}
            description={sectionHeading?.description ?? description}
          />
        </Reveal>

        {loading ? (
          <p className="wwb-status">Loading products...</p>
        ) : (
          <Stagger className="wwb-grid">
            {products.map((product) => (
              <StaggerItem
                key={product.id}
                className={`wwb-cell wwb-cell--${normalizeLayout(
                  product.cardLayout
                )}`}
              >
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
