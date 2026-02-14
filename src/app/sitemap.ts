import { MetadataRoute } from "next";
import { ritualsMantras } from "@/data/ritualsMantras";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://vajasaneyasandhya.vercel.app";

  // Static pages
  const staticRoutes = [
    "",
    "/pravarform",
    "/practicetracker",
    "/kshetrasankalpa",
    "/selftest",
    "/quiz",
  ];

  const staticUrls = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Dynamic ritual pages
  const ritualKeys = Object.keys(ritualsMantras);

  const ritualUrls = ritualKeys.map((key) => ({
    url: `${baseUrl}/ritualsMantras/${key}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticUrls, ...ritualUrls];
}
