import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { games } from "@/lib/games";
import { platforms } from "@/lib/projects";
import { seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";

const lastModified = new Date(siteConfig.updatedAt);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/games`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/series`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/platforms`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/articles`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/faq`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteConfig.url}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${siteConfig.url}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${siteConfig.url}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const gameEntries: MetadataRoute.Sitemap = games.map((game) => ({
    url: `${siteConfig.url}/games/${game.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.8,
    images: [`${siteConfig.url}${game.image}`],
  }));

  const seriesEntries: MetadataRoute.Sitemap = seriesList.map((series) => ({
    url: `${siteConfig.url}/series/${series.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const platformEntries: MetadataRoute.Sitemap = platforms.map((platform) => ({
    url: `${siteConfig.url}/platforms/${platform.id}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    ...staticEntries,
    ...articleEntries,
    ...gameEntries,
    ...seriesEntries,
    ...platformEntries,
  ];
}
