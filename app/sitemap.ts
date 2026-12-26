import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/research", "/about", "/contact", "/privacy", "/disclaimer"].map((p) => ({ url: SITE.url + p })),
    ...articles.map((a) => ({ url: `${SITE.url}/research/${a.slug}`, lastModified: a.date })),
  ];
}
