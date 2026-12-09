"use client";

import { useEffect, useState } from "react";

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

type PartnerAtAGlanceData = {
  eyebrow: string | null;
  headingLine1: string | null;
  headingLine2: string | null;
  stats: { value: string | null; label: string | null }[] | null;
  badges: { text: string | null }[] | null;
};

type Props = {
  data?: PartnerAtAGlanceData | null;
};

const FALLBACK = {
  eyebrow: "Partner with CODM",
  headingLine1: "Grow your business",
  headingLine2: "with a partner you can trust",
  stats: [
    { value: "15+", label: "Projects" },
    { value: "10+", label: "Clients" },
    { value: "5+", label: "Experts" },
    { value: "24/7", label: "Support" },
  ],
  badges: [
    { text: "White-label delivery" },
    { text: "Salesforce expertise" },
    { text: "Flexible engagement" },
    { text: "Dedicated support" },
  ],
};

export default function PartnerAtAGlance({ data: dataProp }: Props) {
  const [fetched, setFetched] = useState<PartnerAtAGlanceData | null>(null);
  const [loading, setLoading] = useState(!dataProp);

  useEffect(() => {
    // If a parent already passed data, don't fetch again.
    if (dataProp) return;

    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              {
                partnerAtAGlance {
                  eyebrow
                  headingLine1
                  headingLine2
                  stats { value label }
                  badges { text }
                }
              }
            `,
          }),
        });

        const json = await res.json();

        if (json.errors) {
          console.error("PartnerAtAGlance GraphQL error:", json.errors);
          return;
        }

        if (!cancelled) {
          setFetched(json?.data?.partnerAtAGlance ?? null);
        }
      } catch (error) {
        console.error("Failed to load PartnerAtAGlance:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [dataProp]);

  // Wait for WordPress so the old text never flashes before the real text.
  if (loading) return null;

  const data = dataProp ?? fetched;

  const eyebrow = data?.eyebrow || FALLBACK.eyebrow;
  const line1 = data?.headingLine1 || FALLBACK.headingLine1;
  const line2 = data?.headingLine2 || FALLBACK.headingLine2;
  const stats = data?.stats?.length ? data.stats : FALLBACK.stats;
  const badges = data?.badges?.length ? data.badges : FALLBACK.badges;

  return (
    <section className="pis-section">
      <div className="pis-inner">
        <div className="pis-eyebrow">
          <span className="pis-eyebrow-line" />
          <span className="pis-eyebrow-dot" />
          <span>{eyebrow}</span>
          <span className="pis-eyebrow-dot" />
          <span className="pis-eyebrow-line pis-eyebrow-line--r" />
        </div>

        <h2 className="pis-title">
          {line1}
          <br />
          <span className="pis-title-gradient">{line2}</span>
        </h2>

        <div className="pis-stats">
          {stats.map((s, i) => (
            <div className="pis-stat" key={i}>
              <div className="pis-stat-value">{s.value}</div>
              <div className="pis-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="pis-badges">
          {badges.map((b, i) => (
            <div className="pis-badge" key={i}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8.5l3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{b.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
