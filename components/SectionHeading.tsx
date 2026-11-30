// components/SectionHeading.tsx
"use client";

import { splitWords, useInViewOnce } from "@/lib/codm-animations"; 
import { useSectionOverride } from "@/lib/useSectionHeading";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  gradientText: string;
  description?: string;
  inline?: boolean;
  /* "center" (default, unchanged) or "left" for split / two-column layouts */
  align?: "center" | "left";
  /* Optional: Homepage Manager key of this section (industries, whyCodm,
     services, trustedBy, testimonials, latestBlogs, contactCta). When set,
     any heading field filled in under WordPress > Homepage Manager replaces
     the text passed in here; empty fields keep the text passed in. */
  sectionKey?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  gradientText,
  description,
  inline = false,
  align = "center",
  sectionKey,
}: SectionHeadingProps) {
  const { ref, isVisible } = useInViewOnce<HTMLDivElement>(0.2);

  const remote = useSectionOverride(sectionKey ?? "");
  eyebrow = remote?.eyebrow || eyebrow;
  title = remote?.title || title;
  gradientText = remote?.highlight || gradientText;
  description = remote?.description || description;

  const isLeft = align === "left";

  return (
    <div
      ref={ref}
      className={`heading-codm-wrap max-w-[900px] ${
        isLeft ? "text-left" : "mx-auto text-center"
      } ${isVisible ? "codm-visible" : ""}`}
    >
      {/* EYEBROW */}
      {eyebrow && (
        /* Same eyebrow as "Partners in Success": faded lines, dots next
           to the text. Uses the existing .pis-eyebrow* styles. */
        <div
          className="pis-eyebrow"
          style={
            isLeft
              ? { justifyContent: "flex-start", marginLeft: 0 }
              : undefined
          }
        >
          <span className="pis-eyebrow-line" />
          <span className="pis-eyebrow-dot" />
          <span>{eyebrow}</span>
          <span className="pis-eyebrow-dot" />
          <span className="pis-eyebrow-line pis-eyebrow-line--r" />
        </div>
      )}

      {/* MAIN HEADING */}
      <h2
        className="heading-codm-title"
        style={
          isLeft
            ? { textAlign: "left", marginLeft: 0 }
            : undefined
        }
      >
        {/* NORMAL TEXT */}
        <span className="codm-word-stagger">
          {splitWords(title)}
        </span>

        {/* GRADIENT TEXT */}
        {gradientText && (
          <>
            {" "}
            <span className="heading-codm-title-gradient codm-gradient-text">
              {splitWords(gradientText)}
            </span>
          </>
        )}
      </h2>

      {/* DESCRIPTION */}
      {description && (
        <p
          className={`heading-codm-description mt-6 max-w-[650px] text-sm leading-6 text-[var(--muted)] md:text-base ${
            isLeft ? "" : "mx-auto"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
