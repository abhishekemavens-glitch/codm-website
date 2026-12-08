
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

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },

  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://codm-frontend.vercel.app/",
    siteName: "CODM Software Limited",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
