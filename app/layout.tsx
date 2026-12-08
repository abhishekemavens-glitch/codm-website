import type { Metadata } from "next";
import "./globals.css";

import { ThemeProvider } from "../context/ThemeContext";
import ScrollReset from "../components/ScrollReset";
import PageLoader from "../components/PageLoader";

import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "CODM Software | Salesforce, AI & Enterprise Technology",
  description:
    "CODM delivers Salesforce, AI, Agentforce and custom software solutions for modern enterprises.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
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
