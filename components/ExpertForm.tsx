"use client";

import { useEffect, useState, type FormEvent } from "react";

/* =========================================================
   EXPERT FORM
   Submits exactly like ContactForm: straight to Salesforce
   Web-to-Lead. The Salesforce URL and org ID come from
   WordPress (Contact Cards > Contact Form), so nothing is
   hard-coded here.

   LeadSource = the page URL the form was submitted from.
   (Salesforce: Lead Source picklist must NOT be restricted,
   otherwise the URL is rejected and the default is used.)
   ========================================================= */

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

/* Salesforce picklist values are limited to 255 characters */
const SF_PICKLIST_MAX = 255;

/* Salesforce custom field "Page URL" (Lead). Replace with your real
   Field ID: Setup > Object Manager > Lead > Fields > Page URL.
   It starts with "00N". While it is still the placeholder, it is
   simply not sent. */
const SF_PAGE_URL_FIELD_ID = "00N_PASTE_YOUR_FIELD_ID_HERE";
const hasPageUrlField = /^00N[A-Za-z0-9]{12,15}$/.test(SF_PAGE_URL_FIELD_ID);

type SalesforceConfig = {
  sfUrl: string | null;
  sfOid: string | null;
};

type Status = "idle" | "submitting" | "success" | "error";

export default function ExpertForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); /* spam trap: stays empty */
  const [config, setConfig] = useState<SalesforceConfig | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  /* Salesforce settings from WordPress (same source as ContactForm) */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(WORDPRESS_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              query GetExpertFormConfig {
                contactForm {
                  sfUrl
                  sfOid
                }
              }
            `,
          }),
        });

        const result = await response.json();

        if (result.errors) {
          console.error("GraphQL Error:", result.errors);
          return;
        }

        if (!cancelled) {
          setConfig(result.data?.contactForm ?? null);
        }
      } catch (error) {
        console.error("Failed to load expert form settings:", error);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    /* spam trap: real visitors never fill this hidden field */
    if (website.trim() !== "") {
      setStatus("success");
      return;
    }

    if (!config?.sfUrl || !config?.sfOid) {
      setStatus("error");
      return;
    }

    setStatus("submitting");

    /* Salesforce needs a first and last name. "Jane Smith" becomes
       first "Jane", last "Smith". A single word becomes the last name. */
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const lastName = parts.length > 0 ? parts[parts.length - 1] : "";
    const firstName = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";

    /* Page the visitor submitted from — read at submit time so it is
       always the real, current URL. */
    const pageUrl = window.location.href;

    /* LeadSource = page URL (trimmed to Salesforce's 255-char limit) */
    const leadSource = pageUrl.slice(0, SF_PICKLIST_MAX);

    const description = [message.trim(), `Page URL: ${pageUrl}`]
      .filter(Boolean)
      .join("\n\n");

    const body = new URLSearchParams({
      oid: config.sfOid,
      retURL: pageUrl,
      /* Salesforce standard Web-to-Lead field for Lead Source */
      lead_source: leadSource,
      /* Same URL in a custom field that automation won't overwrite */
      ...(hasPageUrlField ? { [SF_PAGE_URL_FIELD_ID]: pageUrl } : {}),
      first_name: firstName,
      last_name: lastName,
      email: email.trim(),
      /* Salesforce requires a Company on every lead */
      company: company.trim() || "[Not provided]",
      description,
    });

    try {
      /* Salesforce doesn't allow cross-site reads, so the reply is
         opaque (no-cors). If the request leaves, we treat it as sent. */
      await fetch(config.sfUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });

      setStatus("success");
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch (error) {
      console.error("Expert form submission failed:", error);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="codm-expert-form codm-expert-form-success">
        <h2 className="codm-expert-title">Thanks — we'll be in touch!</h2>
        <p>Your message has been sent. A CODM expert will reach out shortly.</p>
      </div>
    );
  }

  return (
    <div className="codm-expert-form">
      <h2 className="codm-expert-title">Talk to our Experts today!</h2>

      <form onSubmit={handleSubmit}>
        <label className="codm-expert-field">
          <span>Name</span>
          <input
            type="text"
            name="name"
            placeholder="Full name...."
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            autoComplete="name"
            required
          />
        </label>

        <label className="codm-expert-field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            placeholder="Enter Email id...."
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={80}
            autoComplete="email"
            required
          />
        </label>

        <label className="codm-expert-field">
          <span>Company Name</span>
          <input
            type="text"
            name="company"
            placeholder="Enter"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            maxLength={40}
            autoComplete="organization"
          />
        </label>

        <label className="codm-expert-field">
          <span>Message</span>
          <textarea
            name="message"
            placeholder="Value"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={3000}
          />
        </label>

        {/* Hidden spam trap: people never see or fill this */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", opacity: 0 }}
        />

        {status === "error" && (
          <p role="alert" className="codm-expert-error">
            Sorry, something went wrong sending your message. Please try again
            or email us directly.
          </p>
        )}

        <button
          type="submit"
          className="codm-expert-submit"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
