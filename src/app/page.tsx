import type { Metadata } from "next";
import { Directory } from "@/components/directory";
import { HomeEditorial } from "@/components/home-editorial";
import { JsonLd } from "@/components/json-ld";
import { toCardGame } from "@/lib/card-game";
import { gameStats } from "@/lib/game-stats";
import { featuredGame, games, newGames } from "@/lib/games";
import { projects } from "@/lib/projects";
import { isGameIndexable } from "@/lib/seo";
import { seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";
import { categories, platforms } from "@/lib/ui-meta";

const pageDescription = `${siteConfig.description} 当前收录 ${games.length} 款游戏与 ${projects.length} 个公开社区项目。`;

export const metadata: Metadata = {
  title: {
    absolute: siteConfig.title,
  },
  description: pageDescription,
  keywords: [
    "Switch 重编译",
    "静态重编译",
    "游戏原生移植",
    "recomp",
    "static recompilation",
    "PS2 重编译",
    "GameCube 重编译",
    "N64 重编译",
    "Xbox 360 重编译",
    "PS1 重编译",
    "Wii 重编译",
    "原生移植",
    "PC 移植",
    "Android 移植",
    "Windows 原生移植",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteConfig.title,
    description: pageDescription,
    type: "website",
    url: siteConfig.url,
    locale: "zh_CN",
    siteName: siteConfig.name,
    images: [
      {
        url: featuredGame.image,
        width: 1200,
        height: 675,
        alt: `${featuredGame.titleZh} 游戏封面`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: pageDescription,
    images: [featuredGame.image],
  },
};

export default function Home() {
  const indexableGames = games.filter(isGameIndexable);
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "zh-CN",
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.url}/games?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    description: "主机游戏静态重编译与原生移植项目索引与对比站",
    sameAs: [siteConfig.repository],
  };

  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "游戏静态重编译与原生移植精选项目",
    numberOfItems: indexableGames.length,
    itemListElement: indexableGames.map((game, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: game.titleZh,
      url: `${siteConfig.url}/games/${game.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={[websiteLd, orgLd, listLd]} />
      <Directory
        gameCount={games.length}
        projectCount={projects.length}
        playableProjectCount={games.reduce(
          (total, game) => total + (gameStats[game.slug]?.playable ?? 0),
          0,
        )}
        seriesCount={seriesList.length}
        categoryTotals={categories
          .map((category) => ({
            id: category.id,
            count: games.filter((game) => game.category === category.id).length,
          }))
          .filter((item) => item.count > 0)}
        platformTotals={platforms
          .map((platform) => ({
            id: platform.id,
            count: games.filter((game) => game.platforms.includes(platform.id)).length,
          }))
          .filter((item) => item.count > 0)}
        featured={toCardGame(featuredGame)}
        playableTop={games
          .map((game) => ({ game, playable: gameStats[game.slug]?.playable ?? 0 }))
          .filter((item) => item.playable > 0)
          .sort((a, b) => b.playable - a.playable || b.game.stars - a.game.stars)
          .slice(0, 12)
          .map((item) => toCardGame(item.game))}
        projectTop={[...games]
          .sort((a, b) => b.projects.length - a.projects.length || b.stars - a.stars)
          .slice(0, 12)
          .map(toCardGame)}
        newGames={newGames.map(toCardGame)}
        newGameStats={Object.fromEntries(
          newGames.map((game) => [game.slug, gameStats[game.slug]]),
        )}
        topSeries={[...seriesList]
          .filter((series) => series.games.length >= 2)
          .sort((a, b) => b.stars - a.stars)
          .slice(0, 10)
          .map((series) => ({
            slug: series.slug,
            name: series.name,
            gameCount: series.games.length,
            projectCount: series.projects.length,
            stars: series.stars,
            leadImage: series.games[0]?.image,
            leadCover: series.games[0]?.cover,
          }))}
      />
      <HomeEditorial />
    </>
  );
}
