"use client";

import { useEffect, useState } from "react";
import type { Ref } from "react";
import {
  useMagneticButton,
  useRevealSequence,
} from "@/lib/codm-animations";

type HeroData = {
  id: string;
  databaseId: number;
  title: string;

  mainHeading: string;
  description: string;
  highlight: string;

  button1Text: string;
  button1Url: string;

  button2Text: string;
  button2Url: string;

  // Optional for backward compatibility until the WordPress fields are deployed.
  button1NewTab?: boolean;
  button2NewTab?: boolean;

  heroLogos?: { light?: string | null; dark?: string | null }[] | null;

  videoId?: string;
  videoUrl?: string;

  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string;
    } | null;
  } | null;
};

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

/* Detects the site's current theme (follows the theme toggle).
   Checks the usual signals (a "dark" class, data-theme, color-scheme),
   and falls back to how dark the page background actually is. */
function detectDark(): boolean {
  if (typeof document === "undefined") return false;

  const html = document.documentElement;
  const body = document.body;

  const attr = (
    html.getAttribute("data-theme") ||
    html.getAttribute("data-mode") ||
    body?.getAttribute("data-theme") ||
    ""
  ).toLowerCase();

  if (attr === "dark") return true;
  if (attr === "light") return false;

  if (html.classList.contains("dark") || body?.classList.contains("dark")) {
    return true;
  }
  if (html.classList.contains("light") || body?.classList.contains("light")) {
    return false;
  }

  // Fallback: measure the real background colour.
  const probe = getComputedStyle(body || html).backgroundColor;
  const match = probe.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    const [r, g, b] = [Number(match[1]), Number(match[2]), Number(match[3])];
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function useIsDark() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const update = () => setIsDark(detectDark());
    update();

    const observer = new MutationObserver(update);
    const opts = {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode", "style"],
    };
    observer.observe(document.documentElement, opts);
    if (document.body) observer.observe(document.body, opts);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);

    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);

  return isDark;
}

export default function Hero() {
  const isDark = useIsDark();

  const { ref: heroRevealRef, isVisible: heroVisible } =
    useRevealSequence<HTMLDivElement>(0);

  const [hero, setHero] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const primaryButtonRef = useMagneticButton(24);
  const secondaryButtonRef = useMagneticButton(24);

  useEffect(() => {
    async function loadHero() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `
              query GetHero {
                heroes(first: 1) {
                  nodes {
                    id
                    databaseId
                    title
                    mainHeading
                    description
                    highlight
                    button1Text
                    button1Url
                    button2Text
                    button2Url
                    button1NewTab
                    heroLogos {
                      light
                      dark
                    }
                    videoId
                    videoUrl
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

        console.log("HERO DATA:", result);

        if (result?.errors) {
          console.error("HERO GRAPHQL ERRORS:", result.errors);

          setError(
            result.errors
              .map(
                (item: { message?: string }) =>
                  item.message || "Unknown GraphQL error"
              )
              .join(", ")
          );

          setHero(null);
          return;
        }

        const heroData = result?.data?.heroes?.nodes?.[0] ?? null;

        if (!heroData) {
          setError("WordPress returned no Hero posts.");
          setHero(null);
          return;
        }

        setHero(heroData);
      } catch (err) {
        console.error("HERO FETCH ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Hero from WordPress."
        );

        setHero(null);
      } finally {
        setLoading(false);
      }
    }

    loadHero();
  }, []);

  /* =========================================
     LOADING
     ========================================= */

  if (loading) {
    return (
      <section
        className="relative min-h-[calc(100svh-78px)] overflow-hidden bg-[var(--background)]"
        aria-hidden="true"
      >
        <div className="mx-auto flex min-h-[calc(100svh-78px)] max-w-[1200px] items-center px-5">
          <div className="min-h-[1px] w-full" />
        </div>
      </section>
    );
  }

  /* =========================================
     ERROR
     ========================================= */

  if (error) {
    return (
      <section className="bg-[var(--background)] py-20">
        <div className="mx-auto max-w-[1200px] px-5 text-center">
          <p className="mb-2 text-sm font-medium text-red-400">
            Unable to load Hero from WordPress.
          </p>

          <p className="text-xs text-red-300">{error}</p>
        </div>
      </section>
    );
  }

  if (!hero) {
    return null;
  }

  /* =========================================
     WORDPRESS CONTENT
     ========================================= */

  const mainHeading = hero.mainHeading || "";
  const highlight = hero.highlight || "";
  const description = hero.description || "";
  const heroVideoUrl = hero.videoUrl || "";
  const heroImageUrl = hero.featuredImage?.node?.sourceUrl || "";

  /* =========================================
     LOGOS
     ========================================= */

  /* Each logo has a light-mode image and an optional dark-mode image.
     If no dark image is uploaded in WordPress, the normal one is used. */
  const logos = (hero.heroLogos ?? [])
    .map((logo) => ({
      light: logo?.light || "",
      dark: logo?.dark || "",
    }))
    .filter((logo) => Boolean(logo.light || logo.dark));

  /* =========================================
     HERO
     ========================================= */

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[calc(100svh-78px)] w-full items-center overflow-hidden bg-[var(--background)] transition-colors duration-500"
    >
      {/* FULL-VIEWPORT HERO VIDEO / IMAGE BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {heroVideoUrl ? (
          <video
            className="absolute inset-0 h-full w-full object-cover object-center"
            src={heroVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={heroImageUrl || undefined}
            tabIndex={-1}
          />
        ) : heroImageUrl ? (
          <img
            src={heroImageUrl}
            alt={hero.featuredImage?.node?.altText || hero.title || "CODM Hero"}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}

        {/* Soft overlay keeps the heading and buttons readable. */}
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(8,12,24,0.48) 0%, rgba(8,12,24,0.30) 55%, rgba(8,12,24,0.58) 100%)"
              : "linear-gradient(180deg, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.30) 55%, rgba(255,255,255,0.58) 100%)",
          }}
        />
      </div>

      {/* BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 z-[1] h-[500px] w-[800px] -translate-x-1/2 rounded-full blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(114,92,255,0.12), transparent 70%)",
        }}
      />

      {/* HERO CONTENT - REMAINS INSIDE THE FIRST SCREEN */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col justify-center px-5 py-12 md:px-8 md:py-16">
        {/* REVEAL WRAPPER */}
        <div ref={heroRevealRef}>
          {/* LOGOS */}
          {logos.length > 0 && (
            <div
              className={`
                codm-hero-logos
                codm-reveal
                ${heroVisible ? "codm-visible" : ""}
                mb-8
                flex
                flex-wrap
                items-center
                justify-center
                gap-5
                md:gap-7
              `}
              style={{ transitionDelay: "0.05s" }}
            >
              {logos.map((logo, index) => {
                const src =
                  (isDark
                    ? logo.dark || logo.light
                    : logo.light || logo.dark) || "";

                return (
                  <div
                    key={`${src}-${index}`}
                    className="flex h-14 min-w-[70px] items-center justify-center overflow-visible md:h-16"
                    style={{
                      animation: "none",
                      transition: "none",
                      maskImage: "none",
                      WebkitMaskImage: "none",
                      opacity: 1,
                      transform: "none",
                      visibility: "visible",
                    }}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full max-h-14 w-auto max-w-[160px] object-contain md:max-h-16"
                      style={{
                        animation: "none",
                        transition: "none",
                        maskImage: "none",
                        WebkitMaskImage: "none",
                        filter: "none",
                        opacity: 1,
                        transform: "none",
                        visibility: "visible",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* HEADING */}
          <h1
            className={`
              codm-hero-title
              codm-reveal-heading
              ${heroVisible ? "codm-visible" : ""}
              mx-auto
              max-w-[950px]
              text-center
              text-[44px]
              font-medium
              leading-[1.03]
              tracking-[-0.055em]
              text-[var(--foreground)]
              md:text-[64px]
            `}
            style={{ transitionDelay: "0.15s" }}
          >
            {mainHeading && <span className="block">{mainHeading}</span>}

            {highlight && (
              <span className="codm-highlight block bg-clip-text text-transparent">
                {highlight}
              </span>
            )}
          </h1>

          {/* DESCRIPTION */}
          {description && (
            <p
              className={`
                codm-hero-description
                codm-reveal
                ${heroVisible ? "codm-visible" : ""}
                mx-auto
                mt-5
                max-w-[700px]
                text-center
                font-['Inter']
                text-[18px]
                font-normal
                leading-[28px]
                text-[#737B8D]
                md:text-[20px]
              `}
              style={{ transitionDelay: "0.3s" }}
            >
              {description}
            </p>
          )}

          {/* BUTTONS */}
          {(hero.button1Text || hero.button2Text) && (
            <div
              className={`
                codm-hero-buttons
                codm-reveal
                ${heroVisible ? "codm-visible" : ""}
                mt-8
                flex
                flex-wrap
                items-center
                justify-center
                gap-3
              `}
              style={{ transitionDelay: "0.42s" }}
            >
              {/* PRIMARY */}
              {hero.button1Text && (
                <a
                  ref={primaryButtonRef as Ref<HTMLAnchorElement>}
                  href={hero.button1Url || "/contact"}
                  target={hero.button1NewTab ? "_blank" : "_self"}
                  rel={hero.button1NewTab ? "noopener noreferrer" : undefined}
                  className="
                    codm-hero-primary-button
                    codm-magnetic
                    codm-press
                    inline-flex
                    h-[53px]
                    min-w-[227px]
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-transparent
                    px-5
                    text-center
                    font-['Plus_Jakarta_Sans']
                    text-[18px]
                    font-medium
                    leading-none
                    text-white
                    transition-all
                    duration-300
                    hover:opacity-90
                  "
                >
                  {hero.button1Text}
                </a>
              )}

              {/* SECONDARY */}
              {hero.button2Text && (
                <a
                  ref={secondaryButtonRef as Ref<HTMLAnchorElement>}
                  href={hero.button2Url || "/services"}
                  target={hero.button2NewTab ? "_blank" : "_self"}
                  rel={hero.button2NewTab ? "noopener noreferrer" : undefined}
                  className="
                    codm-hero-secondary-button
                    codm-magnetic
                    codm-press
                    inline-flex
                    h-[53px]
                    min-w-[177px]
                    items-center
                    justify-center
                    rounded-full
                    border
                    px-5
                    text-center
                    font-['Google_Sans_Flex']
                    text-[18px]
                    font-medium
                    leading-none
                    transition-all
                    duration-300
                    hover:scale-[1.02]
                  "
                >
                  {hero.button2Text}
                </a>
              )}
            </div>
          )}
        </div>
        {/* END REVEAL WRAPPER */}
      </div>
    </section>
  );
}
