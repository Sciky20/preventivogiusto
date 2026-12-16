import { MetadataRoute } from "next";
import { SEO_VERTICALS } from "@/lib/seo-verticals";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://preventivogiusto.vercel.app";

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/termini`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const verticalPages: MetadataRoute.Sitemap = SEO_VERTICALS.map((vertical) => ({
    url: `${baseUrl}/preventivo/${vertical.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...verticalPages];
}
