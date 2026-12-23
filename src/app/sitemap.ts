import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { games } from "@/lib/games";
import { platforms } from "@/lib/projects";
import { isGameIndexable, isSeriesIndexable, getGameLatestPush, getSeriesLatestPush } from "@/lib/seo";
import { seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";

function toUtcDate(day: string) {
  return new Date(`${day.slice(0, 10)}T00:00:00.000Z`);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = toUtcDate(siteConfig.updatedAt);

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
      priority: 0.8,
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
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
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
    lastModified: toUtcDate(article.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const gameEntries: MetadataRoute.Sitemap = games
    .filter(isGameIndexable)
    .map((game) => ({
      url: `${siteConfig.url}/games/${game.slug}`,
      lastModified: toUtcDate(getGameLatestPush(game)),
      changeFrequency: "weekly",
      priority: 0.7,
      images: [`${siteConfig.url}${game.image}`],
    }));

  const seriesEntries: MetadataRoute.Sitemap = seriesList
    .filter(isSeriesIndexable)
    .map((series) => ({
      url: `${siteConfig.url}/series/${series.slug}`,
      lastModified: toUtcDate(getSeriesLatestPush(series)),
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
