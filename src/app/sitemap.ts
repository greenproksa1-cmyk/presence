import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/crypto";

const PATHS = ["", "/register", "/about", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  return (["ar", "en"] as const).flatMap((locale) =>
    PATHS.map((path) => ({
      url: `${site}/${locale}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path === "/register" ? 0.9 : 0.5,
      alternates: {
        languages: {
          ar: `${site}/ar${path}`,
          en: `${site}/en${path}`,
        },
      },
    })),
  );
}
