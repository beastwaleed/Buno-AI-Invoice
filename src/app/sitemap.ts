import { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/tools", priority: 0.9 },
    { path: "/tools/merge-pdf", priority: 0.8 },
    { path: "/tools/pdf-editor", priority: 0.8 },
    { path: "/tools/pdf-password-remover", priority: 0.8 },
    { path: "/tools/image-to-pdf", priority: 0.8 },
    { path: "/auth/login", priority: 0.4 },
    { path: "/auth/register", priority: 0.5 },
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: route.priority,
  }));
}
