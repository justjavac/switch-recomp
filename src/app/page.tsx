import type { Metadata } from "next";
import { Directory } from "@/components/directory";
import { HomeEditorial } from "@/components/home-editorial";
import { JsonLd } from "@/components/json-ld";
import { gameStats } from "@/lib/game-stats";
import { featuredGame, games } from "@/lib/games";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Switch 游戏原生移植库 · SwitchRecomp",
  },
  description:
    "SwitchRecomp 是 Switch / Wii U / 3DS / PS / Xbox / Dreamcast 游戏静态重编译项目索引站。收录 400+ 款游戏的 Windows / Linux / macOS / Android / iOS 原生移植，聚合 GitHub 社区仓库。",
  keywords: [
    "Switch 移植",
    "Switch 重编译",
    "Switch recomp",
    "Switch 原生移植",
    "Switch PC 移植",
    "Switch 静态重编译",
    "Switch 模拟器替代",
    "Switch 游戏移植站",
    "Wii U 重编译",
    "PS2 重编译",
    "PSP 重编译",
    "N64 重编译",
    "GameCube 重编译",
    "Dreamcast 重编译",
    "Xbox 重编译",
    "原生移植",
    "静态重编译",
    "recompilation",
    "recomp",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Switch 游戏原生移植库 · SwitchRecomp",
    description: siteConfig.description,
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
    title: "Switch 游戏原生移植库 · SwitchRecomp",
    description: siteConfig.description,
    images: [featuredGame.image],
  },
};

export default function Home() {
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    alternateName: "Switch 游戏移植库",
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
    description: "Switch 游戏原生移植项目索引与社区聚合站",
    sameAs: [siteConfig.repository],
  };

  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Switch 游戏移植库",
    numberOfItems: games.length,
    itemListElement: games.map((game, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: game.titleZh,
      url: `${siteConfig.url}/games/${game.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={[websiteLd, orgLd, listLd]} />
      <Directory stats={gameStats} />
      <HomeEditorial />
    </>
  );
}
