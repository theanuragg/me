import type { MetadataRoute } from "next";
import { listHtmlFiles } from "@/lib/html";
import { metadata } from "./layout";

export const dynamic = "force-static";

const LAST_UPDATED = new Date("2026-12-06");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = metadata.metadataBase;
  if (!baseUrl) throw new Error("metadataBase is required to generate the sitemap");

  return listHtmlFiles().map((file) => {
    const pathname = file === "index.html" ? "/" : `/${file}`;

    return {
      url: new URL(pathname, baseUrl).toString(),
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: file === "index.html" ? 1 : file === "articles.html" ? 0.9 : 0.8,
    };
  });
}
