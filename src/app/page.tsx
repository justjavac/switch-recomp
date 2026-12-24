import type { Metadata } from "next";
import { Directory } from "@/components/directory";
import { HomeEditorial } from "@/components/home-editorial";
import { JsonLd } from "@/components/json-ld";
import { homeSummary } from "@/lib/page-summaries";
import { siteConfig } from "@/lib/site";

const {
  gameCount,
  projectCount,
  playableProjectCount,
  seriesCount,
  categoryTotals,
  platformTotals,
  featured,
  playableTop,
  projectTop,
  newGames,
  newGameStats,
  topSeries,
  indexableGames,
} = homeSummary;

const pageDescription = `${siteConfig.description} 当前收录 ${gameCount} 款游戏与 ${projectCount} 个公开社区项目。`;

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
        url: featured.image,
        width: 1200,
        height: 675,
        alt: `${featured.titleZh} 游戏封面`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: pageDescription,
    images: [featured.image],
  },
};

export default function Home() {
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

  const listItems = indexableGames.slice(0, 50);
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "游戏静态重编译与原生移植精选项目",
    numberOfItems: listItems.length,
    itemListElement: listItems.map((game, index) => ({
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
        gameCount={gameCount}
        projectCount={projectCount}
        playableProjectCount={playableProjectCount}
        seriesCount={seriesCount}
        categoryTotals={categoryTotals}
        platformTotals={platformTotals}
        featured={featured}
        playableTop={playableTop}
        projectTop={projectTop}
        newGames={newGames}
        newGameStats={newGameStats}
        topSeries={topSeries}
      />
      <HomeEditorial />
    </>
  );
}
