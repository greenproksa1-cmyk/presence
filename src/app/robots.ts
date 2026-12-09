import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/crypto";

export default function robots(): MetadataRoute.Robots {
  const site = getSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/ar/ticket", "/en/ticket", "/ar/registration-success", "/en/registration-success"] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
