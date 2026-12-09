"use client";

import { useEffect, useState, type FormEvent } from "react";

/* =========================================================
   EXPERT FORM
   Submits exactly like ContactForm: straight to Salesforce
   Web-to-Lead. The Salesforce URL, org ID and lead source come
   from WordPress (Contact Cards > Contact Form), so nothing is
   hard-coded here.

   Includes a hidden "page_url" field that records which page
   the enquiry was sent from.
   ========================================================= */

const WORDPRESS_GRAPHQL_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/graphql/";

type SalesforceConfig = {
  sfUrl: string | null;
  sfOid: string | null;
  leadSource: string | null;
};

type Status = "idle" | "submitting" | "success" | "error";

export default function ExpertForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); /* spam trap: stays empty */
  const [pageUrl, setPageUrl] = useState(""); /* hidden field: current page */
  const [config, setConfig] = useState<SalesforceConfig | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  /* Record the page the visitor is on (hidden field) */
  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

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
                  leadSource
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

    const currentPage = pageUrl || window.location.href;
    const description = [message.trim(), `Page: ${currentPage}`]
      .filter(Boolean)
      .join("\n\n");

    const body = new URLSearchParams({
      oid: config.sfOid,
      retURL: currentPage,
      /* must exactly match a value in the Salesforce Lead Source picklist */
      lead_source: config.leadSource || "Website",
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

        {/* Hidden field: the page this enquiry was sent from */}
        <input type="hidden" name="page_url" value={pageUrl} readOnly />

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
