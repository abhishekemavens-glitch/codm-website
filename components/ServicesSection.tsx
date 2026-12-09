"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import AnimateOnScroll from "@/components/AnimateOnScroll"; 

/* Optional heading text from WordPress > Homepage Manager.
   When a field is empty (or the prop is not passed, e.g. on other pages),
   the section keeps its own built-in text. */
type SectionHeadingOverride = {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
};

type Service = {
  id: string;
  databaseId: number;
  title: string;
  content: string;
  icon: string;
  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string;
    } | null;
  } | null;
};

const WORDPRESS_GRAPHQL_URL = "/api/wordpress";

/* =========================================================
   FALLBACK SERVICE ICONS
   Used when no Featured Image exists in WordPress.
========================================================= */

function ServiceIcon({ type }: { type: string }) {
  const common =
    "h-[24px] w-[24px] text-[var(--accent)] transition-colors duration-300 group-hover:text-white";

  if (type === "cloud") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={common}
      >
        <path
          d="M7.5 18h9a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 5.4 10.2 4 4 0 0 0 7.5 18Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "code") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={common}
      >
        <path
          d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "database") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={common}
      >
        <ellipse cx="12" cy="5" rx="7" ry="3" />
        <path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5" />
        <path d="M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7" />
      </svg>
    );
  }

  if (type === "ai") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={common}
      >
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
        <path d="M10 10h4v4h-4z" />
      </svg>
    );
  }

  if (type === "integration") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={common}
      >
        <circle cx="7" cy="15" r="2.5" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M9.2 13.7 14.8 10.3" strokeLinecap="round" />
        <path d="M7 12V7" strokeLinecap="round" />
        <path d="M17 12v5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={common}
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M8 12h8M12 8v8" strokeLinecap="round" />
    </svg>
  );
}

/* =========================================================
   SERVICES SECTION
   Antigravity background animation removed.
========================================================= */

export default function ServicesSection({
  // kept so existing <ServicesSection heading={...} /> calls still compile;
  // the heading now comes only from WordPress > Services > Section Heading
  heading: _ignoredHeading,
}: {
  heading?: SectionHeadingOverride;
}) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* Heading from WordPress: Services > Section Heading.
     Empty fields keep the built-in text. */
  const [wpHeading, setWpHeading] = useState<SectionHeadingOverride>({});

  useEffect(() => {
    let cancelled = false;

    async function loadHeading() {
      try {
        const response = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              query ServicesHeading {
                codmServicesHeading {
                  eyebrow
                  title
                  highlight
                  description
                }
              }
            `,
          }),
        });

        const result = await response.json();
        const data = result?.data?.codmServicesHeading;

        if (data && !cancelled) {
          setWpHeading({
            eyebrow: data.eyebrow || undefined,
            title: data.title || undefined,
            highlight: data.highlight || undefined,
            description: data.description || undefined,
          });
        }
      } catch {
        /* keep the built-in heading */
      }
    }

    loadHeading();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =======================================================
     SLIDER (tablet + mobile). Desktop (lg+) stays a grid.
  ======================================================= */

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateSlider = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);

    let closest = 0;
    let best = Infinity;
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      const d = Math.abs(el.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (d < best) {
        best = d;
        closest = i;
      }
    });
    setActiveSlide(closest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateSlider();
    track.addEventListener("scroll", updateSlider, { passive: true });

    const ro = new ResizeObserver(updateSlider);
    ro.observe(track);

    return () => {
      track.removeEventListener("scroll", updateSlider);
      ro.disconnect();
    };
  }, [services.length, updateSlider]);

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    const el = slideRefs.current[index];
    if (!track || !el) return;
    track.scrollTo({
      left: el.offsetLeft - track.offsetLeft,
      behavior: "smooth",
    });
  };

  const stepSlide = (dir: 1 | -1) => {
    const next = Math.min(services.length - 1, Math.max(0, activeSlide + dir));
    goToSlide(next);
  };

  /* =======================================================
     LOAD SERVICES FROM WORDPRESS
  ======================================================= */

  useEffect(() => {
    async function loadServices() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `
              query GetServices {
                services(
                  first: 20
                  where: {
  orderby: {
    field: MENU_ORDER
    order: ASC
  }
}
                ) {
                  nodes {
                    id
                    databaseId
                    title
                    content
                    icon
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
          throw new Error(
            `WordPress request failed: ${response.status}`
          );
        }

        const result = await response.json();

        if (result.errors) {
          console.error("Services GraphQL Error:", result.errors);
          throw new Error("Could not load Services.");
        }

        const nodes: Service[] =
          result?.data?.services?.nodes ?? [];

        setServices(nodes);
      } catch (err) {
        console.error("Failed to load Services:", err);
        setError("Unable to load Services.");
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  return (
    <section
      id="services"
      className="
        relative
        isolate
        overflow-hidden
        bg-[var(--background)]
        py-[72px]
        transition-colors
        duration-500
        md:py-[86px]
      "
    >
      <div className="relative z-10 mx-auto max-w-[1060px] px-6">
        {/* SECTION HEADING */}
        <Reveal distance={20}>
          <SectionHeading
            eyebrow={wpHeading.eyebrow || "What We Do"}
            title={
              wpHeading.title ||
              "Engineering the systems that run"
            }
            gradientText={
              wpHeading.highlight || "modern enterprises."
            }
            description={
              wpHeading.description ||
              "We combine Salesforce depth with product-grade engineering, so transformation lands as working software not slideware."
            }
          />
        </Reveal>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-[var(--muted)]">
              Loading services...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && services.length === 0 && (
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-[var(--muted)]">
              No services have been published in WordPress.
            </p>
          </div>
        )}

        {/* SERVICES */}
        {!loading && !error && services.length > 0 && (
          <>
          <div
            ref={trackRef}
            className="
              codm-svc-track
              mt-9
              flex
              w-full
              snap-x
              snap-mandatory
              gap-4
              overflow-x-auto
              overscroll-x-contain
              scroll-smooth
              pb-2
              lg:grid
              lg:grid-cols-3
              lg:snap-none
              lg:overflow-visible
              lg:pb-0
            "
          >
            {services.map((service, index) => (
              <div
                key={service.id}
                ref={(el) => {
                  slideRefs.current[index] = el;
                }}
                className="w-[100%] shrink-0 snap-start sm:w-[calc(50%-8px)] lg:w-auto"
              >
              <AnimateOnScroll
                animation="fadeInUp"
                /* 3 columns on desktop: stagger within each row */
                delay={(index % 3) * 120}
                className="h-full"
              >
                <article
                  className="
                    group
                    h-full
                    min-h-[166px]
                    w-full
                    rounded-[18px]
                    border
                    border-[var(--border)]
                    bg-[var(--surface)]/70
                    px-[22px]
                    py-[22px]
                    backdrop-blur-[2px]
                    transition-all
                    duration-500
                    ease-out
                    hover:-translate-y-[2px]
                    hover:border-[var(--accent)]/40
                    hover:bg-gradient-to-br
                    hover:from-[#11143a]
                    hover:via-[#24206f]
                    hover:to-[#5038e8]
                    hover:shadow-[0_20px_60px_rgba(80,56,232,0.20)]
                  "
                >
                  {/* FEATURED IMAGE / ICON */}
                  <div
                    className="
                      mb-[18px]
                      flex
                      h-[28px]
                      w-[28px]
                      items-center
                      justify-start
                      transition-all
                      duration-300
                      group-hover:scale-105
                    "
                  >
                    {service.featuredImage?.node?.sourceUrl ? (
                      <img
                        src={service.featuredImage.node.sourceUrl}
                        alt={
                          service.featuredImage.node.altText ||
                          service.title
                        }
                        className="h-[28px] w-[28px] object-contain"
                      />
                    ) : (
                      <ServiceIcon type={service.icon} />
                    )}
                  </div>

                  {/* TITLE */}
                  <h3
                    className="
                      text-[14px]
                      font-semibold
                      tracking-[-0.02em]
                      text-[var(--foreground)]
                      transition-colors
                      duration-300
                      group-hover:text-white
                    "
                  >
                    {service.title}
                  </h3>

                  {/* DESCRIPTION */}
                  <div
                    className="
                      mt-[7px]
                      max-w-[285px]
                      text-[11px]
                      leading-[1.5]
                      text-[var(--muted)]
                      transition-colors
                      duration-300
                      group-hover:text-white/70
                    "
                    dangerouslySetInnerHTML={{
                      __html: service.content,
                    }}
                  />
                </article>
              </AnimateOnScroll>
              </div>
            ))}
          </div>

          {/* Slider controls: tablet + mobile only */}
          <div className="mt-5 flex items-center justify-center gap-4 lg:hidden">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => stepSlide(-1)}
              disabled={!canPrev}
              className="codm-svc-arrow"
            >
              {"\u2190"}
            </button>

            <div className="flex items-center gap-2">
              {services.map((service, i) => (
                <button
                  key={service.id}
                  type="button"
                  aria-label={`Go to service ${i + 1}`}
                  aria-current={i === activeSlide}
                  onClick={() => goToSlide(i)}
                  className={
                    "h-2 rounded-full transition-all duration-300 " +
                    (i === activeSlide
                      ? "w-6 bg-[var(--accent)]"
                      : "w-2 bg-[var(--border)]")
                  }
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next"
              onClick={() => stepSlide(1)}
              disabled={!canNext}
              className="codm-svc-arrow"
            >
              {"\u2192"}
            </button>
          </div>
          </>
        )}

        {/* CTA */}
        <div className="mt-7 flex justify-center">
          <a
            href="/contact-us"
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-[var(--border)]
              bg-[var(--surface)]
              px-5
              py-[9px]
              text-[14px]
              font-medium
              text-[var(--foreground)]
              shadow-sm
              transition-all
              duration-300
              hover:border-[var(--accent)]/40
              hover:bg-[var(--accent)]/[0.06]
            "
          >
            Discuss your roadmap

            <span className="codm-cta-arrow" aria-hidden="true">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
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
      </div>
      <style>{`
        .codm-svc-track {
          scrollbar-width: none;
          -ms-overflow-style: none;
          -webkit-overflow-scrolling: touch;
        }
        .codm-svc-track::-webkit-scrollbar {
          display: none;
        }
        .codm-svc-arrow {
          width: 36px;
          height: 36px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--foreground);
          font-size: 14px;
          cursor: pointer;
          transition: opacity 250ms ease, border-color 250ms ease, color 250ms ease;
        }
        .codm-svc-arrow:hover:not(:disabled) {
          border-color: var(--accent);
          color: var(--accent);
        }
        .codm-svc-arrow:disabled {
          opacity: 0.35;
          cursor: default;
        }
      `}</style>
    </section>
  );
}
