import type { MetadataRoute } from "next";
import { loadOfficialCareers } from "@/lib/data-loader";

const SITE_URL = "https://rumbo-vocacional.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const careerEntries: MetadataRoute.Sitemap = loadOfficialCareers().map(
    (career) => ({
      url: `${SITE_URL}/carreras/${career.id}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...careerEntries,
  ];
}
