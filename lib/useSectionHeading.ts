"use client";

import { useEffect, useState } from "react";

/* =========================================================
   SECTION HEADING FROM WORDPRESS
   Reads the heading of a shared section from
   WordPress > Homepage Manager, so one edit changes it on
   every page where the section is used.

   key: whyCodm | services | trustedBy | testimonials |
        latestBlogs | contactCta | industries
   Any field left empty in WordPress falls back to `fallback`.
   Place at: lib/useSectionHeading.ts
   ========================================================= */

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

export type SectionHeading = {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
};

type Remote = Partial<Record<keyof SectionHeading, string | null>> & {
  key: string;
};

/* one request shared by every section on the page */
let cache: Promise<Remote[]> | null = null;

function loadAll(): Promise<Remote[]> {
  if (!cache) {
    cache = fetch(WORDPRESS_GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `
          query SectionHeadings {
            codmHomepageSettings {
              sections { key eyebrow title highlight description }
            }
          }
        `,
      }),
    })
      .then((r) => r.json())
      .then((r) => r?.data?.codmHomepageSettings?.sections ?? [])
      .catch(() => {
        cache = null;
        return [];
      });
  }
  return cache;
}

/* Raw WordPress values for a section (empty string = not set), or null
   until loaded / if the section does not exist. */
export function useSectionOverride(key: string): SectionHeading | null {
  const [value, setValue] = useState<SectionHeading | null>(null);

  useEffect(() => {
    if (!key) return; /* headings without a sectionKey never call WordPress */

    let cancelled = false;

    loadAll().then((sections) => {
      const found = sections.find((s) => s.key === key);
      if (!found || cancelled) return;

      setValue({
        eyebrow: found.eyebrow || "",
        title: found.title || "",
        highlight: found.highlight || "",
        description: found.description || "",
      });
    });

    return () => {
      cancelled = true;
    };
  }, [key]);

  return value;
}

export function useSectionHeading(
  key: string,
  fallback: SectionHeading
): SectionHeading {
  const [heading, setHeading] = useState<SectionHeading>(fallback);

  useEffect(() => {
    let cancelled = false;

    loadAll().then((sections) => {
      const found = sections.find((s) => s.key === key);
      if (!found || cancelled) return;

      setHeading({
        eyebrow: found.eyebrow || fallback.eyebrow,
        title: found.title || fallback.title,
        highlight: found.highlight || fallback.highlight,
        description: found.description || fallback.description,
      });
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return heading;
}
