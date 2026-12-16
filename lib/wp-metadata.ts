import type { Metadata } from "next";

// Environment variable: WP_URL = https://your-wordpress-domain.com (no trailing slash)
const SITE_URL = "https://codm-frontend.vercel.app"; // change when you move to your own domain
const DEFAULT_IMAGE = "/og-image.jpg"; // put this file in public/

export async function getWpMetadata(
  slug: string,
  path: string,
  type: string = "pages" // "posts" or a custom post type such as "portfolio"
): Promise<Metadata> {
  try {
    const res = await fetch(
      `${process.env.WP_URL}/wp-json/wp/v2/${type}?slug=${encodeURIComponent(slug)}&_embed=wp:featuredmedia`,
      { next: { revalidate: 300 } } // refresh every 5 minutes
    );
    if (!res.ok) return {};

    const [item] = await res.json();
    if (!item) return {};

    const seo = item.yoast_head_json ?? {};
    const title: string = seo.title || item.title?.rendered || "";
    const description: string = seo.description || seo.og_description || "";
    const image: string =
      item._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
      seo.og_image?.[0]?.url ||
      DEFAULT_IMAGE;

    return {
      metadataBase: new URL(SITE_URL),
      title: { absolute: title },
      description,
      openGraph: { type: "website", url: path, title, description, images: [image] },
      twitter: { card: "summary_large_image", title, description, images: [image] },
    };
  } catch {
    return {}; // keep the layout's default metadata
  }
}
