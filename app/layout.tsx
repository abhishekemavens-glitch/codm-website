import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "../context/ThemeContext";
import ScrollReset from "../components/ScrollReset";
import PageLoader from "../components/PageLoader";

import Header from "../components/Header";
import Footer from "../components/Footer";

const SITE_TITLE = "CODM Software Limited | Top Salesforce Partner";
const SITE_DESCRIPTION =
  "Expert Salesforce consulting, AI development, and custom software solutions from CODM Software Limited.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,

  metadataBase: new URL("https://codm-frontend.vercel.app"),

  // Browser favicon, kept separate from social preview images
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },

  // WhatsApp, Facebook and LinkedIn preview metadata
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "CODM Software Limited",
    type: "website",
    images: [
      {
        url: "/og-image.png", // place a 1200x630 image at public/og-image.png
        width: 1200,
        height: 630,
        alt: "CODM Software Limited",
      },
    ],
  },

  // Twitter / X preview metadata
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <PageLoader />

        <ScrollReset />

        <ThemeProvider>
          <Header />

          {children}

          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
