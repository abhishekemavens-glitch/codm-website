/*
 * Save as: components/ExcellenceSection.tsx
 *
 * Our Excellence section:
 * - Content is fetched from the WordPress Our Excellence CPT via WPGraphQL.
 * - Certification cards (image, title and category) are fully managed in WordPress.
 * - Existing heading, feature rows and theme-aware section classes are preserved.
 */

import SectionHeading from "@/components/SectionHeading";

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

type CertificationCard = {
  image: string | null;
  title: string | null;
  category: string | null;
};

type ExcellenceFields = {
  eyebrow: string | null;
  heading1: string | null;
  heading2: string | null;
  description: string | null;
  certificationCards: CertificationCard[] | null;
  feature1Icon: string | null;
  feature1Title: string | null;
  feature2Icon: string | null;
  feature2Title: string | null;
  feature3Icon: string | null;
  feature3Title: string | null;
  feature4Icon: string | null;
  feature4Title: string | null;
  feature5Icon: string | null;
  feature5Title: string | null;
  feature6Icon: string | null;
  feature6Title: string | null;
};

async function getExcellenceData(): Promise<ExcellenceFields | null> {
  try {
    const response = await fetch(WORDPRESS_GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `
          query GetExcellence {
            excellenceEntries(first: 1) {
              nodes {
                excellenceFields {
                  eyebrow
                  heading1
                  heading2
                  description
                  certificationCards {
                    image
                    title
                    category
                  }
                  feature1Icon
                  feature1Title
                  feature2Icon
                  feature2Title
                  feature3Icon
                  feature3Title
                  feature4Icon
                  feature4Title
                  feature5Icon
                  feature5Title
                  feature6Icon
                  feature6Title
                }
              }
            }
          }
        `,
      }),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      console.error("Our Excellence GraphQL request failed:", response.status);
      return null;
    }

    const result = await response.json();

    if (result?.errors?.length) {
      console.error("Our Excellence GraphQL errors:", result.errors);
      return null;
    }

    return result?.data?.excellenceEntries?.nodes?.[0]?.excellenceFields ?? null;
  } catch (error) {
    console.error("Unable to fetch Our Excellence content:", error);
    return null;
  }
}

/* =========================================================
   FEATURE ICONS
========================================================= */

function SalesforceExpertiseIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <path
        d="M8 21C4.7 21 2 18.5 2 15.3C2 12.4 4.2 10 7.1 9.6C8.3 6.3 11.5 4 15.2 4C19.5 4 23.1 6.9 24.2 10.7C27.1 11 29.3 13.3 29.3 16.1C29.3 19 26.9 21.3 24 21.3H8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="15.5" cy="15" r="3" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M11 21.5C11.7 19 13.4 17.7 15.5 17.7C17.6 17.7 19.3 19 20 21.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IntegrationsIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="17" cy="17" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="28" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="6" cy="25" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="28" cy="25" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8.2 10.7L13 14.5M25.8 10.7L21 14.5M8.2 23.3L13 19.5M25.8 23.3L21 19.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function AiIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <path
        d="M17 3C11.5 3 7.3 7.2 7.3 12.4C7.3 15.9 9.2 18.6 12 20.2V23.5C12 24.3 12.7 25 13.5 25H20.5C21.3 25 22 24.3 22 23.5V20.2C24.8 18.6 26.7 15.9 26.7 12.4C26.7 7.2 22.5 3 17 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M13.5 29H20.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M14 12.5L16 16L20 10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <ellipse cx="14" cy="8" rx="9" ry="3.4" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5 8V22C5 23.9 9 25.4 14 25.4C15 25.4 16 25.3 16.9 25.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M23 8V13.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 15C5 16.9 9 18.4 14 18.4" stroke="currentColor" strokeWidth="1.4" />
      <rect x="17" y="17" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M20 21.5C20 19.8 21.3 18.5 23 18.5C24.7 18.5 26 19.8 26 21.5V22.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect x="20" y="22.5" width="6" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function IndustryIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="15" cy="15" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M15 6V24M6 15H24M8.5 8.5L21.5 21.5M21.5 8.5L8.5 21.5"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.6"
      />
      <circle cx="15" cy="15" r="3" fill="currentColor" opacity="0.15" />
      <circle cx="15" cy="15" r="1.6" fill="currentColor" />
      <path d="M21.5 21.5L28 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function NetworkIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="5" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="17" cy="20" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="29" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M7 10L15 18.5M27 10L19 18.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeDasharray="2.5 2.5"
      />
      <rect x="14" y="24" width="6" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M17 22.4V24" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function FeatureIcon({ type }: { type: string | null | undefined }) {
  switch ((type ?? "").toLowerCase().trim()) {
    case "salesforce":
      return <SalesforceExpertiseIcon />;
    case "integrations":
      return <IntegrationsIcon />;
    case "ai":
      return <AiIcon />;
    case "database":
      return <DatabaseIcon />;
    case "industry":
      return <IndustryIcon />;
    case "network":
      return <NetworkIcon />;
    default:
      return <IntegrationsIcon />;
  }
}

/* Category styling follows the reference design. Unknown categories get
   the standard blue consultant-style pill rather than an unstyled label. */
function getCategoryClass(category: string) {
  const normalized = category.toLowerCase().trim();

  if (normalized.includes("admin")) {
    return "bg-[#f3edff] text-[#6540c8]";
  }

  if (normalized.includes("architect")) {
    return "bg-[#e9faf5] text-[#187c6c]";
  }

  if (normalized === "ai" || normalized.includes("artificial")) {
    return "bg-[#fff0f5] text-[#bd3268]";
  }

  if (normalized.includes("developer")) {
    return "bg-[#fff8e9] text-[#a85b12]";
  }

  return "bg-[#edf5ff] text-[#2458b8]";
}

/* =========================================================
   COMPONENT
========================================================= */

export default async function ExcellenceSection() {
  const data = await getExcellenceData();

  if (!data) return null;

  const hasHeading = Boolean(data.eyebrow && data.heading1 && data.heading2);

  const features = ([1, 2, 3, 4, 5, 6] as const)
    .map((n) => ({
      icon: data[`feature${n}Icon` as keyof ExcellenceFields] as string | null,
      title: data[`feature${n}Title` as keyof ExcellenceFields] as string | null,
    }))
    .filter((feature) => feature.title);

  const certificationCards = (data.certificationCards ?? []).filter(
    (card): card is CertificationCard =>
      Boolean(card && (card.image || card.title || card.category))
  );

  if (!hasHeading && features.length === 0 && certificationCards.length === 0) {
    return null;
  }

  return (
    <section className="codm-alt-section px-5 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px]">
        {hasHeading && (
          <SectionHeading
            eyebrow={data.eyebrow!}
            title={data.heading1!}
            gradientText={data.heading2!}
            description={data.description ?? undefined}
          />
        )}

        {features.length > 0 && (
          <div className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={`${feature.title}-${index}`}
                className="codm-feature-row flex items-center justify-between gap-4 pb-4"
              >
                <div className="flex items-center gap-4">
                  <span className="codm-feature-icon">
                    <FeatureIcon type={feature.icon} />
                  </span>
                  <span className="codm-feature-title text-[17px]">{feature.title}</span>
                </div>

                <span
                  aria-hidden="true"
                  className="codm-feature-plus flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M6 1V11M1 6H11"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </div>
            ))}
          </div>
        )}

        {certificationCards.length > 0 && (
          <div className="mx-auto mt-14 grid max-w-[1200px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-[18px]">
            {certificationCards.map((card, index) => {
              const title = card.title?.trim() ?? "";
              const category = card.category?.trim() ?? "";

              return (
                <article
                  key={`${title || "certification"}-${index}`}
                  className="flex min-h-[218px] flex-col items-center rounded-[20px] border border-[#e9e9ef] bg-white px-3 pb-4 pt-5 text-center shadow-[0_5px_22px_rgba(27,27,48,0.055)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(27,27,48,0.10)] sm:min-h-[228px] sm:px-4 sm:pt-6"
                >
                  <div className="flex h-[112px] w-full shrink-0 items-center justify-center">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={title ? `${title} certification badge` : "Certification badge"}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-[104px] w-[120px] select-none object-contain drop-shadow-[0_5px_7px_rgba(48,38,130,0.12)]"
                      />
                    ) : (
                      <div className="flex h-[96px] w-[96px] items-center justify-center rounded-full bg-[#f4f1ff] text-xs font-semibold text-[#38218f]">
                        CERTIFIED
                      </div>
                    )}
                  </div>

                  <h3 className="mt-2 flex min-h-[42px] items-center justify-center text-[14px] font-bold leading-[1.35] tracking-[-0.02em] text-[#191827] sm:text-[14px]">
                    {title}
                  </h3>

                  {category && (
                    <span
                      className={`mt-2 inline-flex min-h-[24px] items-center justify-center rounded-full px-3 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.09em] ${getCategoryClass(category)}`}
                    >
                      {category}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
