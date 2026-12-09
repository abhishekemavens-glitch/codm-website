
User attachment
User attachment
Pasted text(20261209-203116).txtDocument
I want to remove this Partners in success from my partner page

I checked your uploaded page.tsx file. The "PARTNERS IN SUCCESS" section on your Partner page is coming from the PartnersInSuccess component.

You can remove it from the Partner page without affecting other pages.
Step 1: Find this code

Inside the isPartnerPage section, around line 1382–1389, find:

{/* =================================================
     OUR PURPOSE
     ================================================= */}

<div className="relative z-10">
  <PurposeSection />
</div>

{/* =================================================
     TESTIMONIAL
     ================================================= */}

<div className="relative z-10">
  <PartnersInSuccess />
</div>

Step 2: Replace it with

{/* =================================================
     OUR PURPOSE
     ================================================= */}

<div className="relative z-10">
  <PurposeSection />
</div>

Step 3: Important

    Do not remove the PartnersInSuccess import.

    Do not remove the component from the Industries page (around line 1252).

    The Partner page will no longer display this section.

    All other sections will remain unchanged.

That's it! Save the file and deploy your changes.
User attachment
Pasted text(20261209-203532).txtDocument
I want to show only one which is active if dark mode is selected only light option is showing anf if light mode is selected only dark option should shown

Yes. You want the theme toggle to display only the opposite theme option, not both icons together.

Expected behaviour:

Current theme
	

Visible option

Light mode
	

Dark mode
Moon icon

Dark mode
	

Light mode
Sun icon

Your Header.tsx is already correctly importing and rendering <ThemeToggle /> around line 823.

Please share your ThemeToggle.tsx file.

I'll modify the component so that:

    Only one icon is visible at a time.

    Light mode displays only the moon icon.

    Dark mode displays only the sun icon.

    Clicking the icon switches the theme immediately.

    Existing theme persistence remains unchanged.

I'll share the complete ready-to-paste file.
"use client";

import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${
        theme === "light" ? "dark" : "light"
      } mode`}
      className="relative flex h-10 w-[76px] items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 transition-all duration-300"
    >
      <span
        className={`absolute flex h-8 w-8 items-center justify-center rounded-full bg-[var(--foreground)] text-[var(--background)] transition-transform duration-300 ${
          theme === "dark" ? "translate-x-9" : "translate-x-0"
        }`}
      >
        {theme === "light" ? "☀" : "☾"}
      </span>

      <span className="flex w-full justify-between px-2 text-xs opacity-40">
        <span>☀</span>
        <span>☾</span>
      </span>
    </button>
  );
}

Replace your entire ThemeToggle.tsx file with this code.
Ready to paste


"use client";

import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-all duration-300 hover:scale-105"
    >
      <span className="text-xl leading-none" aria-hidden="true">
        {isLight ? "☾" : "☀"}
      </span>
    </button>
  );
}

Expected result
☾

Light mode

Only dark mode option
☀

Dark mode

Only light mode option

No changes required in Header.tsx or ThemeContext.tsx. Your existing theme switching and persistence logic will remain intact.


