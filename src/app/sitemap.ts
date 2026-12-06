import type { MetadataRoute } from "next";
import { getAllFacultySlugs } from "@/lib/faculty-service";

const BASE_URL = "https://findmyfaculty.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getAllFacultySlugs();
  const now = new Date();

  const facultyRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${BASE_URL}/faculty/${slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    ...facultyRoutes,
  ];
}
