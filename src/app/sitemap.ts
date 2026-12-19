import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://minggiradasirene.vercel.app";
  const routes = [
    { path: "", priority: 1.0 },
    { path: "/kenali", priority: 0.9 },
    { path: "/game", priority: 0.95 },
    { path: "/tebak-suara", priority: 0.85 },
    { path: "/video", priority: 0.8 },
    { path: "/kuis", priority: 0.85 },
    { path: "/pendamping", priority: 0.75 },
    { path: "/tentang", priority: 0.6 },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: r.priority,
  }));
}
