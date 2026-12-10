"use client";

import { Fragment } from "react";

export type MegaMenuColumn = {
  icon: string;
  title: string;
  description: string;
  links: string;
};

export type MegaMenuData = {
  enabled: boolean;
  columns: MegaMenuColumn[];
  bannerLabel: string;
  bannerTitle: string;
  bannerDescription: string;
  bannerButtonText: string;
  bannerButtonUrl: string;
  allServicesButtonText: string;
  allServicesButtonUrl: string;
};

export type MegaMenuLink = {
  label: string;
  url: string;
};

export const BASE_URL = "https://codm-frontend.vercel.app";

const URLS: Record<string, string> = {
  // Salesforce CRM
  "Salesforce CRM": `${BASE_URL}/services/salesforce-crm`,
  "Salesforce Education Cloud": `${BASE_URL}/services/education-cloud`,
  "Salesforce Financial Services": `${BASE_URL}/services/sales-force-financial-services-cloud`,
  "Salesforce Financial Services Cloud": `${BASE_URL}/services/sales-force-financial-services-cloud`,
  "Salesforce Health & Insurance Cloud": `${BASE_URL}/services/health-cloud`,
  "Health Cloud": `${BASE_URL}/services/health-cloud`,
  "Salesforce Data Cloud": `${BASE_URL}/services/data-cloud`,
  "Data Cloud": `${BASE_URL}/services/data-cloud`,
  "Salesforce Marketing Cloud": `${BASE_URL}/services/marketing-cloud`,
  "Marketing Cloud": `${BASE_URL}/services/marketing-cloud`,
  "Salesforce Sales Cloud": `${BASE_URL}/services/sales-cloud`,
  "Sales Cloud": `${BASE_URL}/services/sales-cloud`,
  "Salesforce Service Cloud": `${BASE_URL}/services/service-cloud`,
  "Service Cloud": `${BASE_URL}/services/service-cloud`,
  "Salesforce Energy and Utilities Cloud": `${BASE_URL}/services/energy-utilities-cloud`,
  "Energy Utilities & Cloud": `${BASE_URL}/services/energy-utilities-cloud`,
  "Salesforce Manufacturing Cloud": `${BASE_URL}/services/manufacturing-cloud`,
  "Manufacturing Cloud": `${BASE_URL}/services/manufacturing-cloud`,
  "Salesforce Nonprofit Cloud": `${BASE_URL}/services/non-profit-cloud`,
  "Non Profit Cloud": `${BASE_URL}/services/non-profit-cloud`,

  // Data and Integration
  "API Integration": `${BASE_URL}/services/api-integration`,
  "Data Integration": `${BASE_URL}/services/data-integration-migration`,
  "Data Migration": `${BASE_URL}/services/data-integration-migration`,
  "Data Integration/Migration": `${BASE_URL}/services/data-integration-migration`,
  "Data Integration and Migration": `${BASE_URL}/services/data-integration-migration`,

  // Development
  "CRM Development": `${BASE_URL}/services/salesforce-crm`,
  "Building LLM": `${BASE_URL}/services/building-llm`,
  ".NET Application": `${BASE_URL}/services/net-application`,
  ".Net Application": `${BASE_URL}/services/net-application`,
  "React Application": `${BASE_URL}/services/react-application`,
  "Python Application": `${BASE_URL}/services/python-application`,

  // Support
  "Technical Support": `${BASE_URL}/services/technical-support`,
  "Deployment Support": `${BASE_URL}/services/deployment-support`,
};

/* LEGACY: PRODUCT_LINKS, MENU_COLUMNS and MobileMegaMenu below are no longer
   used by Header.tsx (the menus now come from WordPress). Delete them once
   you have confirmed that no other file imports them. */

/**
 * Products shown in the Products menu (desktop dropdown + mobile accordion).
 * TODO: replace the URLs with your real product routes.
 */
export const PRODUCT_LINKS: MegaMenuLink[] = [
  { label: "Zero Click", url: `${BASE_URL}/products/zero-click` },
  { label: "Smart Portal", url: `${BASE_URL}/products/smart-portal` },
  { label: "Futura", url: `${BASE_URL}/products/futura` },
  { label: "PrasarOne", url: `${BASE_URL}/products/prasarone` },
  { label: "CM Helpline", url: `${BASE_URL}/products/cm-helpline` },
  { label: "LeadPulse", url: `${BASE_URL}/products/leadpulse` },
  { label: "Democast", url: `${BASE_URL}/products/democast` },
];

export const MENU_COLUMNS: {
  icon: string;
  title: string;
  description: string;
  split?: boolean;
  links: MegaMenuLink[];
}[] = [
  {
    icon: "cloud",
    title: "Salesforce CRM",
    description:
      "End-to-end Salesforce solutions to transform and grow your business.",
    split: true,
    links: [
      { label: "Salesforce Education Cloud", url: URLS["Salesforce Education Cloud"] },
      { label: "Salesforce Financial Services", url: URLS["Salesforce Financial Services"] },
      { label: "Salesforce Health & Insurance Cloud", url: URLS["Salesforce Health & Insurance Cloud"] },
      { label: "Salesforce Data Cloud", url: URLS["Salesforce Data Cloud"] },
      { label: "Salesforce Marketing Cloud", url: URLS["Salesforce Marketing Cloud"] },
      { label: "Salesforce Sales Cloud", url: URLS["Salesforce Sales Cloud"] },
      { label: "Salesforce Service Cloud", url: URLS["Salesforce Service Cloud"] },
      { label: "Salesforce Energy and Utilities Cloud", url: URLS["Salesforce Energy and Utilities Cloud"] },
      { label: "Salesforce Manufacturing Cloud", url: URLS["Salesforce Manufacturing Cloud"] },
      { label: "Salesforce Nonprofit Cloud", url: URLS["Salesforce Nonprofit Cloud"] },
    ],
  },
  {
    icon: "database",
    title: "Data",
    description: "Connect, integrate and migrate your data with confidence.",
    links: [
      { label: "API Integration", url: URLS["API Integration"] },
      { label: "Data Integration", url: URLS["Data Integration"] },
      { label: "Data Migration", url: URLS["Data Migration"] },
    ],
  },
  {
    icon: "code",
    title: "Development",
    description: "Scalable and secure custom solutions built for your needs.",
    links: [
      { label: "CRM Development", url: URLS["CRM Development"] },
      { label: "Building LLM", url: URLS["Building LLM"] },
      { label: ".NET Application", url: URLS[".NET Application"] },
      { label: "React Application", url: URLS["React Application"] },
      { label: "Python Application", url: URLS["Python Application"] },
    ],
  },
  {
    icon: "support",
    title: "Support",
    description: "Reliable run, release and technical support services.",
    links: [
      { label: "Technical Support", url: URLS["Technical Support"] },
      { label: "Deployment Support", url: URLS["Deployment Support"] },
    ],
  },
];

const ICONS: Record<string, string> = {
  cloud: "☁",
  sparkle: "✦",
  code: "</>",
  database: "▤",
  integration: "⇄",
  support: "◎",
};

/* One line from the WordPress "Links" box. Accepted formats:
     Label|/url        (recommended)
     Label/url         (no pipe, URL starts with a slash and has no spaces)
     Label             (no URL: looked up in URLS above, otherwise "#")
   A URL typed in WordPress always wins over the built-in table. */
export function parseMegaMenuLinks(value: string = ""): MegaMenuLink[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const pipeIndex = line.indexOf("|");

      if (pipeIndex !== -1) {
        const label = line.substring(0, pipeIndex).trim();
        const suppliedUrl = line.substring(pipeIndex + 1).trim();

        return { label, url: suppliedUrl || URLS[label] || "#" };
      }

      /* "Sales Cloud/services/sales-cloud" (pipe missing) */
      const slashMatch = line.match(/^(.*?)\s*(\/\S+)$/);

      if (slashMatch && slashMatch[1].trim()) {
        return { label: slashMatch[1].trim(), url: slashMatch[2] };
      }

      return { label: line, url: URLS[line] || "#" };
    });
}

export type ResolvedColumn = {
  icon: string;
  title: string;
  description: string;
  split: boolean;
  links: MegaMenuLink[];
};

/* Turns the raw WordPress columns into render-ready columns.
   Empty columns are dropped; long link lists are shown in two halves. */
export function buildServiceColumns(
  columns: MegaMenuColumn[] = []
): ResolvedColumn[] {
  return columns
    .map((col) => ({
      icon: col.icon || "",
      title: (col.title || "").trim(),
      description: (col.description || "").trim(),
      links: parseMegaMenuLinks(col.links || ""),
    }))
    .filter((col) => col.title || col.links.length > 0)
    .map((col) => ({ ...col, split: col.links.length > 6 }));
}

/* "Government Commercial Agency Supplier": last word is highlighted */
export function BannerLabel({ text }: { text: string }) {
  const trimmed = (text || "").trim();
  const lastSpace = trimmed.lastIndexOf(" ");

  if (lastSpace === -1) return <>{trimmed}</>;

  return (
    <>
      {trimmed.slice(0, lastSpace)} <em>{trimmed.slice(lastSpace + 1)}</em>
    </>
  );
}

/* "G-Cloud 15 • Lot 3: Cloud Support": bullet keeps its own styling */
export function BannerTitle({ text }: { text: string }) {
  const parts = (text || "").split("\u2022");

  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              {" "}
              <i aria-hidden="true">{"\u2022"}</i>{" "}
            </>
          )}
          {part.trim()}
        </Fragment>
      ))}
    </>
  );
}

function LinkItem({ link }: { link: MegaMenuLink }) {
  return (
    <li>
      <a href={link.url} className="codm-megamenu-link">
        <span className="codm-megamenu-link-dot" aria-hidden="true" />
        <span className="codm-megamenu-link-text">{link.label}</span>
        <span className="codm-megamenu-link-arrow" aria-hidden="true">
          ›
        </span>
      </a>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop mega menu: columns + banner come from WordPress             */
/* (Header > Services Mega Menu)                                       */
/* ------------------------------------------------------------------ */
export default function MegaMenu({
  data,
  servicesHref = "/services",
  onMouseEnter,
  onMouseLeave,
}: {
  data: MegaMenuData;
  servicesHref?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  if (!data.enabled) return null;

  const columns = buildServiceColumns(data.columns);

  if (columns.length === 0) return null;

  const hasBanner = Boolean(
    data.bannerLabel ||
      data.bannerTitle ||
      data.bannerDescription ||
      data.bannerButtonText ||
      data.allServicesButtonText
  );

  /* One grid track per column that really exists, so the columns always
     fill the full width (no empty space on the right when WordPress has
     3 columns instead of 4). The column with long links gets a wider track. */
  const gridTemplate = columns
    .map((col) => (col.split ? "minmax(0, 1.5fr)" : "minmax(0, 1fr)"))
    .join(" ");

  return (
    <div
      className="codm-megamenu codm-megamenu-services"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <style>{`
        @media (min-width: 1024px) {
          .codm-megamenu.codm-megamenu-services .codm-megamenu-columns {
            display: grid !important;
            grid-template-columns: var(--codm-mm-services-grid) !important;
          }

          .codm-megamenu.codm-megamenu-services
            .codm-megamenu-columns
            > .codm-megamenu-column {
            grid-column: auto !important;
            min-width: 0;
          }
        }
      `}</style>

      <div
        className="codm-megamenu-columns"
        style={{ ["--codm-mm-services-grid" as string]: gridTemplate }}
      >
        {columns.map((col, colIndex) => {
          const halves = col.split
            ? [
                col.links.slice(0, Math.ceil(col.links.length / 2)),
                col.links.slice(Math.ceil(col.links.length / 2)),
              ]
            : [col.links];

          return (
            <div
              key={`${col.title}-${colIndex}`}
              className={`codm-megamenu-column ${
                col.split ? "codm-megamenu-column-salesforce" : ""
              }`}
            >
              <div className="codm-megamenu-column-header">
                <span className="codm-megamenu-icon">
                  {ICONS[col.icon] || "\u2022"}
                </span>

                <div className="codm-megamenu-column-heading">
                  <div className="codm-megamenu-column-title">{col.title}</div>

                  {col.description && (
                    <div className="codm-megamenu-column-description">
                      {col.description}
                    </div>
                  )}
                </div>
              </div>

              {col.split ? (
                <div className="codm-megamenu-links-split">
                  {halves.map((half, i) => (
                    <ul key={i} className="codm-megamenu-links">
                      {half.map((link, linkIndex) => (
                        <LinkItem key={`${link.label}-${linkIndex}`} link={link} />
                      ))}
                    </ul>
                  ))}
                </div>
              ) : (
                <ul className="codm-megamenu-links">
                  {col.links.map((link, linkIndex) => (
                    <LinkItem key={`${link.label}-${linkIndex}`} link={link} />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom banner: one bordered box, three sections (all from WordPress) */}
      {hasBanner && (
        <div className="codm-megamenu-banner">
          <div className="codm-megamenu-banner-label">
            <BannerLabel text={data.bannerLabel} />
          </div>

          <div className="codm-megamenu-banner-content">
            {data.bannerTitle && (
              <span className="codm-megamenu-banner-title">
                <BannerTitle text={data.bannerTitle} />
              </span>
            )}

            {data.bannerDescription && (
              <span className="codm-megamenu-banner-description">
                {data.bannerDescription}
              </span>
            )}
          </div>

          <div className="codm-megamenu-banner-actions">
            {data.bannerButtonText && (
              <a
                href={data.bannerButtonUrl || "#"}
                className="codm-megamenu-banner-button"
              >
                <span>{data.bannerButtonText}</span>
                <span aria-hidden="true">{"\u2192"}</span>
              </a>
            )}

            {(data.allServicesButtonText || "View all services") && (
              <a
                href={data.allServicesButtonUrl || servicesHref}
                className="codm-megamenu-all-services"
              >
                <span>{data.allServicesButtonText || "View all services"}</span>
                <span aria-hidden="true">{"\u2192"}</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile accordion panels (Services + Products)                       */
/* ------------------------------------------------------------------ */
export function MobileMegaMenu({
  type,
  open,
  onNavigate,
}: {
  type: "services" | "products";
  open: boolean;
  onNavigate?: () => void;
}) {
  const renderLinks = (links: MegaMenuLink[]) => (
    <ul className="codm-m-links">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.url}
            className="codm-m-link"
            onClick={onNavigate}
            tabIndex={open ? 0 : -1}
          >
            <span className="codm-megamenu-link-dot" aria-hidden="true" />
            <span>{link.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`codm-m-panel ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="codm-m-panel-inner">
        {type === "services"
          ? MENU_COLUMNS.map((col) => (
              <div key={col.title} className="codm-m-group">
                <div className="codm-m-group-title">{col.title}</div>
                {renderLinks(col.links)}
              </div>
            ))
          : renderLinks(PRODUCT_LINKS)}
      </div>
    </div>
  );
}
