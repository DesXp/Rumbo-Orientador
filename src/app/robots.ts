import type { MetadataRoute } from "next";

const SITE_URL = "https://rumbo-vocacional.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/carreras/"],
      disallow: ["/api/", "/demo"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
