"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import SectionHeading from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

/* =========================================================
   EXECUTIVE GUIDE
   Copy comes from WordPress (Executive Guides). The "Get the
   guide" button opens a form that submits a Lead to Salesforce.
   PDF delivery is handled separately by the CRM.

     <ExecutiveGuideSalesCloud serviceSlug="education-cloud" />
   Place at: components/ExecutiveGuideSalesCloud.tsx
   ========================================================= */

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

type SalesforceConfig = {
  sfUrl: string | null;
  sfOid: string | null;
};

type ExecutiveGuide = {
  databaseId: number;
  serviceSlug?: string | null;
  eyebrow: string | null;
  headingLine1: string | null;
  headingLine2: string | null;
  intro: string | null;
  question: string | null;
  questionBody: string | null;
  ctaText: string | null;
  microcopy: string | null;
  cardBrand: string | null;
  cardCategory: string | null;
  cardTitle: string | null;
  cardSubtitle: string | null;
  stat1Label: string | null;
  stat1Value: string | null;
  stat2Label: string | null;
  stat2Value: string | null;
};

function DownloadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

const GUIDE_FIELDS = `
  databaseId
  serviceSlug
  eyebrow
  headingLine1
  headingLine2
  intro
  question
  questionBody
  ctaText
  microcopy
  cardBrand
  cardCategory
  cardTitle
  cardSubtitle
  stat1Label
  stat1Value
  stat2Label
  stat2Value
`;

/** "sales-cloud, salesforce-crm" -> ["sales-cloud", "salesforce-crm"] */
const splitSlugs = (value: string | null | undefined) =>
  (value ?? "")
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

/* =========================================================
   REQUEST FORM (modal)
   ========================================================= */

function GuideRequestModal({
  guide,
  salesforce,
  onClose,
}: {
  guide: ExecutiveGuide;
  salesforce: SalesforceConfig | null;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = new FormData(e.currentTarget);

    // Honeypot: ignore automated submissions without sending a Lead.
    if (String(form.get("website") ?? "").trim() !== "") {
      setStatus("success");
      return;
    }

    if (!salesforce?.sfUrl || !salesforce?.sfOid) {
      setErrorMessage(
        "The form is not configured yet. Please try again later or contact us directly."
      );
      setStatus("error");
      return;
    }

    const pageUrl = window.location.href;
    const guideName =
      guide.cardTitle ||
      [guide.headingLine1, guide.headingLine2].filter(Boolean).join(" ") ||
      "Executive Guide";

    const description = [
      `Executive Guide requested: ${guideName}`,
      `Executive Guide ID: ${guide.databaseId}`,
      `Page URL: ${pageUrl}`,
    ].join("\n\n");

    const body = new URLSearchParams({
      oid: salesforce.sfOid,
      retURL: pageUrl,
      lead_source: pageUrl.slice(0, 255),
      first_name: String(form.get("firstName") ?? "").trim(),
      last_name: String(form.get("lastName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      company: "[Not provided]",
      description,
    });

    setStatus("sending");
    setErrorMessage("");

    try {
      // Salesforce Web-to-Lead uses an opaque response (no-cors).
      // PDF delivery is handled separately by the CRM automation.
      await fetch(salesforce.sfUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });

      setStatus("success");
    } catch (error) {
      console.error("Executive Guide Salesforce submission failed:", error);
      setErrorMessage("Network error. Please try again.");
      setStatus("error");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#d9dbe6] bg-white px-4 py-3.5 text-[15px] text-[#0f1230] outline-none transition placeholder:text-[#9aa0b4] focus:border-[#7257ee] focus:ring-2 focus:ring-[#7257ee]/20 dark:border-[#2a2e52] dark:bg-[#1b1e3a] dark:text-white";

  const labelClass =
    "block text-sm font-semibold text-[#2b2f45] dark:text-[#d6d9ee]";

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Request the executive guide"
    >
      <div className="relative my-auto w-full max-w-[440px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_rgba(20,15,60,0.35)] dark:bg-[#12142a]">
        <div className="h-2 bg-gradient-to-r from-[#8B5CF6] to-[#6D4AFF]" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-6 flex h-8 w-8 items-center justify-center rounded-full text-[#6b7086] transition hover:bg-black/5 hover:text-[#0f1230] dark:hover:bg-white/10 dark:hover:text-white"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="px-8 pb-8 pt-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#6D4AFF]">
            Executive Guide
          </p>

          {status === "success" ? (
            <div className="py-6">
              <h3 className="text-[26px] font-semibold leading-[1.25] text-[#0f1230] dark:text-white">
                Check your inbox
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#5b5f73] dark:text-[#a3a8c3]">
                Your request has been submitted successfully. Please check your
                inbox for the guide from our team.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-7 w-full rounded-xl bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] px-6 py-4 text-sm font-semibold uppercase tracking-[0.1em] text-white"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <h3 className="mt-3 text-[26px] font-semibold leading-[1.25] text-[#0f1230] dark:text-white">
                Where should we send your copy?
              </h3>

              <form onSubmit={handleSubmit} className="mt-7" noValidate={false}>
                {/* honeypot: hidden from people, bots fill it */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    height: 0,
                    overflow: "hidden",
                  }}
                >
                  <label>
                    Website
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass} htmlFor="guide-first">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="guide-first"
                      name="firstName"
                      type="text"
                      required
                      autoComplete="given-name"
                      placeholder="John"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="guide-last">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="guide-last"
                      name="lastName"
                      type="text"
                      required
                      autoComplete="family-name"
                      placeholder="Doe"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label className={labelClass} htmlFor="guide-email">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="guide-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="john.doe@example.com"
                    className={inputClass}
                  />
                </div>

                <div className="mt-5">
                  <label className={labelClass} htmlFor="guide-phone">
                    Phone{" "}
                    <span className="font-normal text-[#8a8fa6]">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="guide-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+44 7XXX XXXXXX"
                    className={inputClass}
                  />
                </div>

                {status === "error" && (
                  <p
                    role="alert"
                    className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="mt-7 w-full rounded-xl bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] px-6 py-4 text-sm font-semibold uppercase tracking-[0.1em] text-white shadow-[0_14px_34px_rgba(99,79,240,0.32)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {status === "sending" ? "Sending..." : "Send me the guide"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* =========================================================
   SECTION
   ========================================================= */

export default function ExecutiveGuideSalesCloud({
  serviceSlug,
  slug,
}: {
  /** Service page this guide belongs to, e.g. "education-cloud" */
  serviceSlug?: string;
  /** Or: one specific guide entry by its own URL slug */
  slug?: string;
}) {
  const [guide, setGuide] = useState<ExecutiveGuide | null>(null);
  const [salesforce, setSalesforce] = useState<SalesforceConfig | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadGuide() {
      try {
        const response = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            slug
              ? {
                  query: `
                    query GetExecutiveGuide($slug: ID!) {
                      executiveGuide(id: $slug, idType: SLUG) {
                        ${GUIDE_FIELDS}
                      }
                      contactForm {
                        sfUrl
                        sfOid
                      }
                    }
                  `,
                  variables: { slug },
                }
              : {
                  query: `
                    query GetExecutiveGuides {
                      contactForm {
                        sfUrl
                        sfOid
                      }
                      executiveGuides(
                        first: 100
                        where: {
                          orderby: [
                            { field: MENU_ORDER, order: ASC }
                            { field: DATE, order: ASC }
                          ]
                        }
                      ) {
                        nodes {
                          ${GUIDE_FIELDS}
                        }
                      }
                    }
                  `,
                }
          ),
        });

        const result = await response.json();

        if (result.errors) {
          console.error("GraphQL Error:", result.errors);
          return;
        }

        if (!cancelled) {
          setSalesforce(result.data?.contactForm ?? null);

          if (slug) {
            setGuide(result.data?.executiveGuide ?? null);
          } else {
            const wanted = (serviceSlug ?? "").trim().toLowerCase();
            const nodes: ExecutiveGuide[] =
              result.data?.executiveGuides?.nodes ?? [];

            setGuide(
              wanted
                ? nodes.find((node) =>
                    splitSlugs(node.serviceSlug).includes(wanted)
                  ) ?? null
                : null
            );
          }
        }
      } catch (error) {
        console.error("Failed to load executive guide:", error);
      }
    }

    loadGuide();

    return () => {
      cancelled = true;
    };
  }, [slug, serviceSlug]);

  /* nothing published (or still loading): render nothing */
  if (!guide) {
    return null;
  }

  const stats = [
    { label: guide.stat1Label, value: guide.stat1Value },
    { label: guide.stat2Label, value: guide.stat2Value },
  ].filter((s) => s.label && s.value);

  return (
    <section
      id="guide"
      className="relative overflow-hidden bg-[var(--background)] py-20 transition-colors duration-500 md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(114,92,255,0.14),transparent_70%)] blur-[90px]"
      />

      <div className="relative mx-auto grid max-w-[1250px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* =================================================
            COPY
            ================================================= */}
        <Reveal distance={30} duration={0.8}>
          <div className="max-w-[560px]">
            <SectionHeading
              align="left"
              eyebrow={guide.eyebrow ?? ""}
              title={guide.headingLine1 ?? ""}
              gradientText={guide.headingLine2 ?? ""}
              description={guide.intro ?? undefined}
            />

            {guide.question && (
              <h3 className="mt-8 text-xl font-normal leading-[1.4] tracking-[-0.01em] text-[var(--foreground)] md:text-[24px]">
                {guide.question}
              </h3>
            )}

            {guide.questionBody && (
              <p className="mt-3 text-[17px] font-normal leading-[1.75] text-[var(--muted)] md:text-lg">
                {guide.questionBody}
              </p>
            )}

            {guide.ctaText && (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] px-8 py-4 text-sm font-medium uppercase tracking-[0.1em] text-white shadow-[0_14px_34px_rgba(99,79,240,0.32)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(99,79,240,0.42)]"
              >
                <DownloadIcon />
                <span>{guide.ctaText}</span>
              </button>
            )}

            {guide.microcopy && (
              <p className="mt-4 text-[13px] text-[var(--muted)] opacity-80">
                {guide.microcopy}
              </p>
            )}
          </div>
        </Reveal>

        {/* =================================================
            GUIDE COVER CARD
            ================================================= */}
        <Reveal distance={40} duration={0.9}>
          <div className="mx-auto w-full max-w-[470px] lg:ml-auto lg:mr-6">
            <div
              style={{
                transform:
                  "perspective(1400px) rotateX(5deg) rotateY(-9deg) rotateZ(-3deg)",
              }}
              className="overflow-hidden rounded-[26px] border border-[var(--border)] bg-white shadow-[0_40px_90px_rgba(40,30,110,0.16)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:!transform-none dark:bg-[#12142a]"
            >
              <div className="h-3 bg-gradient-to-r from-[#8B5CF6] to-[#6D4AFF]" />

              <div className="px-8 pb-9 pt-8">
                {guide.cardBrand && (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5b5f73] dark:text-[#a3a8c3]">
                    {guide.cardBrand}
                  </p>
                )}

                {guide.cardCategory && (
                  <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6D4AFF]">
                    {guide.cardCategory}
                  </p>
                )}

                {guide.cardTitle && (
                  <h4 className="mt-3 text-[27px] font-medium leading-[1.22] tracking-[-0.02em] text-[#0f1230] dark:text-white">
                    {guide.cardTitle}
                  </h4>
                )}

                {guide.cardSubtitle && (
                  <p className="mt-3 text-sm text-[#5b5f73] dark:text-[#a3a8c3]">
                    {guide.cardSubtitle}
                  </p>
                )}

                <div className="mt-6 h-[3px] w-9 rounded-full bg-[#8B5CF6]" />

                {stats.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="border-l-[3px] border-[#8B5CF6] bg-[#f4f3fb] px-4 py-3.5 dark:bg-[#1b1e3a]"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5b5f73] dark:text-[#a3a8c3]">
                          {stat.label}
                        </p>

                        <p className="mt-1.5 text-xl font-medium tracking-[-0.01em] text-[#0f1230] dark:text-white">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {formOpen && (
        <GuideRequestModal
          guide={guide}
          salesforce={salesforce}
          onClose={() => setFormOpen(false)}
        />
      )}
    </section>
  );
}
