"use client";

import { useEffect, useMemo, useState } from "react";

const PER_PAGE = 12;

/* =========================================================
   CASE STUDY TAXONOMIES
   Case studies use their own taxonomies ("Case Study Categories"
   and "Case Study Tags"), NOT the normal WordPress categories/tags.
   These two names must match the GraphQL field names on the
   CaseStudy type. Check them in WordPress > GraphQL > GraphiQL IDE
   (or in the register_taxonomy() code: graphql_plural_name).
   ========================================================= */
const CATEGORY_FIELD = "caseStudyCategories";
const TAG_FIELD = "caseStudyTags";

/* What to ask for inside each field.
   caseStudyCategories is a custom field that returns the category objects
   directly, so it is queried with just "name" (no "nodes").
   caseStudyTags is the normal taxonomy field, so it uses "nodes { name }". */
const CATEGORY_SELECTION = "name";
const TAG_SELECTION = "nodes { name }";

/* Text shown as the first option of each dropdown */
const CATEGORY_LABEL = "Case Study Categories";
const TAG_LABEL = "Case Study Tags";

type Term = { name: string };

type CaseStudy = {
  id: string;
  title: string;
  uri: string;
  date: string;
  excerpt?: string | null;

  featuredImage?: {
    node?: {
      sourceUrl?: string;
      altText?: string;
    } | null;
  } | null;

  categories?: { nodes: Term[] } | null;
  tags?: { nodes: Term[] } | null;
};

/* Raw node from WordPress: taxonomy fields are named by CATEGORY_FIELD / TAG_FIELD */
type RawCaseStudy = Omit<CaseStudy, "categories" | "tags"> &
  Record<string, unknown>;

/* WordPress stores each case study at /case-studies/<slug>/ internally
   (that prefix comes from the CPT's rewrite slug), but the public-facing
   URL should be flat: /<slug>. Strip the prefix here when building links. */
function caseStudyHref(uri: string) {
  const clean = uri.replace(/^\/+|\/+$/g, "").toLowerCase();
  const slug = clean.split("/").filter(Boolean).pop() ?? "";
  return `/${slug}`;
}

type CaseStudiesResponse = {
  data?: {
    caseStudies?: {
      nodes: RawCaseStudy[];
      pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
      };
    };
  };
  errors?: { message?: string }[];
};

/* Accepts every shape WordPress may return:
   a list [{name}], a connection {nodes:[{name}]}, or a single {name} */
function termNodes(value: unknown): Term[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter((t): t is Term => !!t && typeof t.name === "string");
  }

  const obj = value as { nodes?: unknown; name?: unknown };

  if (Array.isArray(obj.nodes)) {
    return obj.nodes.filter(
      (t): t is Term => !!t && typeof (t as Term).name === "string"
    );
  }

  if (typeof obj.name === "string") {
    return [{ name: obj.name }];
  }

  return [];
}

export default function CaseStudiesGrid() {
  const [items, setItems] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");

  useEffect(() => {
    async function fetchAllCaseStudies() {
      try {
        const allItems: CaseStudy[] = [];

        let hasNextPage = true;
        let after: string | null = null;

        while (hasNextPage) {
          const response = await fetch("/api/wordpress", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              query: `
                query AllCaseStudies($after: String) {
                  caseStudies(
                    first: 100
                    after: $after
                    where: {
                      status: PUBLISH
                    }
                  ) {
                    nodes {
                      id
                      title
                      uri
                      date
                      excerpt

                      featuredImage {
                        node {
                          sourceUrl
                          altText
                        }
                      }

                      ${CATEGORY_FIELD} {
                        ${CATEGORY_SELECTION}
                      }

                      ${TAG_FIELD} {
                        ${TAG_SELECTION}
                      }
                    }

                    pageInfo {
                      hasNextPage
                      endCursor
                    }
                  }
                }
              `,

              variables: {
                after,
              },
            }),
          });

          if (!response.ok) {
            throw new Error(
              `WordPress request failed: ${response.status}`
            );
          }

          const result: CaseStudiesResponse = await response.json();

          if (result.errors) {
            console.error("GraphQL Error:", result.errors);
            setError(
              result.errors
                .map((e) => e.message || "Unknown GraphQL error")
                .join(" | ")
            );
            break;
          }

          const caseStudies = result.data?.caseStudies;

          if (!caseStudies) {
            break;
          }

          /* Map the taxonomy fields to categories / tags */
          caseStudies.nodes.forEach((node) => {
            allItems.push({
              ...(node as unknown as CaseStudy),
              categories: { nodes: termNodes(node[CATEGORY_FIELD]) },
              tags: { nodes: termNodes(node[TAG_FIELD]) },
            });
          });

          hasNextPage = caseStudies.pageInfo.hasNextPage;
          after = caseStudies.pageInfo.endCursor;

          if (hasNextPage && !after) {
            console.error(
              "WordPress returned hasNextPage=true but no cursor."
            );
            break;
          }
        }

        setItems(allItems);
      } catch (err) {
        console.error("Unable to load case studies:", err);
        setError(
          err instanceof Error ? err.message : "Unable to load case studies."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAllCaseStudies();
  }, []);

  /*
   * -----------------------------------------
   * FILTER OPTIONS (built from real data)
   * -----------------------------------------
   */

  const industryOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      item.categories?.nodes.forEach((c) => set.add(c.name));
    });
    return Array.from(set).sort();
  }, [items]);

  const productOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      item.tags?.nodes.forEach((t) => set.add(t.name));
    });
    return Array.from(set).sort();
  }, [items]);

  /*
   * -----------------------------------------
   * FILTERING
   * -----------------------------------------
   */

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = searchTerm.trim()
        ? item.title.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
          (item.excerpt ?? "")
            .toLowerCase()
            .includes(searchTerm.trim().toLowerCase())
        : true;

      const matchesIndustry = selectedIndustry
        ? item.categories?.nodes.some((c) => c.name === selectedIndustry)
        : true;

      const matchesProduct = selectedProduct
        ? item.tags?.nodes.some((t) => t.name === selectedProduct)
        : true;

      return matchesSearch && matchesIndustry && matchesProduct;
    });
  }, [items, searchTerm, selectedIndustry, selectedProduct]);

  /* reset to page 1 whenever a filter changes */
  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedIndustry, selectedProduct]);

  /*
   * -----------------------------------------
   * PAGINATION
   * -----------------------------------------
   */

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));

  const visibleItems = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filteredItems.slice(start, start + PER_PAGE);
  }, [filteredItems, page]);

  function goToPage(newPage: number) {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getPageNumbers() {
    const pages: (number | "ellipsis")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (page > 3) pages.push("ellipsis");

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (page < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);

    return pages;
  }

  /*
   * -----------------------------------------
   * LOADING / ERROR
   * -----------------------------------------
   */

  if (loading) {
    return (
      <section className="case-studies-grid-section">
        <div className="case-studies-loading">Loading case studies...</div>
      </section>
    );
  }

  if (error && items.length === 0) {
    return (
      <section className="case-studies-grid-section">
        <div className="case-studies-loading">
          Unable to load case studies.
          <br />
          <small>{error}</small>
        </div>
      </section>
    );
  }

  return (
    <section className="case-studies-grid-section">
      {/* FILTERS */}
      <div className="case-studies-toolbar">
        <select
          className="case-studies-filter"
          value={selectedIndustry}
          onChange={(e) => setSelectedIndustry(e.target.value)}
        >
          <option value="">{CATEGORY_LABEL}</option>
          {industryOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select
          className="case-studies-filter"
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">{TAG_LABEL}</option>
          {productOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <div className="case-studies-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* GRID / EMPTY STATE */}
      {filteredItems.length === 0 ? (
        <div className="case-studies-loading">
          No case studies match your filters.
        </div>
      ) : (
        <>
          <div className="case-studies-grid">
            {visibleItems.map((item) => (
              <article className="case-study-card" key={item.id}>
                {item.featuredImage?.node?.sourceUrl && (
                  <div className="case-study-image">
                    <img
                      src={item.featuredImage.node.sourceUrl}
                      alt={item.featuredImage.node.altText || item.title}
                    />
                  </div>
                )}

                <div className="case-study-content">
                  <div className="case-study-category">
                    {item.categories?.nodes[0]?.name || "Case Study"}
                  </div>

                  <h3>{item.title}</h3>

                  {item.excerpt && (
                    <div
                      className="case-study-excerpt"
                      dangerouslySetInnerHTML={{
                        __html: item.excerpt,
                      }}
                    />
                  )}

                  <a href={caseStudyHref(item.uri)} className="case-study-link">
                    Read More
                    <span>
                      {" "}
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 10.5L10.5 3.5M4.5 3.5h6v6"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </a>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              className="case-studies-pagination"
              aria-label="Case study pagination"
            >
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                aria-label="Previous page"
              >
                ←
              </button>

              {getPageNumbers().map((pageNumber, index) => {
                if (pageNumber === "ellipsis") {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      className="pagination-ellipsis"
                    >
                      ...
                    </span>
                  );
                }

                return (
                  <button
                    type="button"
                    key={pageNumber}
                    onClick={() => goToPage(pageNumber)}
                    className={pageNumber === page ? "active" : ""}
                    aria-current={pageNumber === page ? "page" : undefined}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                aria-label="Next page"
              >
                Next Page{" "}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 10.5L10.5 3.5M4.5 3.5h6v6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
