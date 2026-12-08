import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "../context/ThemeContext";
import ScrollReset from "../components/ScrollReset";
import PageLoader from "../components/PageLoader";

import Header from "../components/Header";
import Footer from "../components/Footer";


export const metadata: Metadata = {
  title: "CODM Software Limited | Top Salesforce Partner",
  description:
    "Expert Salesforce consulting, AI development, and custom software solutions from CODM Software Limited.",

  metadataBase: new URL("https://codm-frontend.vercel.app"),

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
  },

  openGraph: {
    title: "CODM Software Limited | Top Salesforce Partner",
    description:
      "Expert Salesforce consulting, AI development, and custom software solutions from CODM Software Limited.",
    url: "https://codm-frontend.vercel.app/",
    siteName: "CODM Software Limited",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "CODM Software Limited | Top Salesforce Partner",
    description:
      "Expert Salesforce consulting, AI development, and custom software solutions from CODM Software Limited.",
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
