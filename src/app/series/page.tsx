import type { Metadata } from "next";
import Link from "@/components/app-link";
import { ArrowUpRight, Layers } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { SeriesBrowser } from "@/components/series-browser";
import { isSeriesIndexable } from "@/lib/seo";
import { seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "游戏系列",
  description:
    "按系列浏览各主机游戏的原生移植与重编译项目：塞尔达传说、宝可梦、超级马力欧、密特罗德、异度神剑、火焰纹章等。",
  keywords: [
    "Switch 游戏系列",
    "Switch 系列移植",
    "Switch recomp 系列",
    "塞尔达传说 移植",
    "宝可梦 移植",
    "马力欧 移植",
    "密特罗德 移植",
    "异度神剑 移植",
  ],
  alternates: {
    canonical: "/series",
  },
};

export default function SeriesIndexPage() {
  const totalGames = seriesList.reduce(
    (total, series) => total + series.games.length,
    0,
  );
  const totalProjects = seriesList.reduce(
    (total, series) => total + series.projects.length,
    0,
  );
  const totalPlayable = seriesList.reduce(
    (total, series) => total + series.playableCount,
    0,
  );
  const indexableSeries = seriesList.filter(isSeriesIndexable);

  const listLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "游戏系列",
    description:
      "按系列浏览各主机游戏的原生移植与重编译项目，聚合同系列的多个游戏与社区仓库。",
    url: `${siteConfig.url}/series`,
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: indexableSeries.length,
      itemListElement: indexableSeries.map((series, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: series.name,
        url: `${siteConfig.url}/series/${series.slug}`,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      <JsonLd data={listLd} />

      <nav
        aria-label="面包屑"
        className="text-[12px] leading-6 text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          游戏库
        </Link>
        <span className="mx-2 text-border">/</span>
        <span className="text-foreground">游戏系列</span>
      </nav>

      <div className="mt-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
          <Layers className="size-3.5" />
          游戏系列
        </span>
        <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
          按系列浏览
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
          同一系列的游戏往往共享世界观、玩法与受众。这里按系列聚合收录的游戏和移植项目，方便你从一个系列继续往下逛。
        </p>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground tabular-nums">
              {seriesList.length}
            </strong>{" "}
            个系列
          </span>
          <span>
            <strong className="font-semibold text-foreground tabular-nums">
              {totalGames}
            </strong>{" "}
            款游戏
          </span>
          <span>
            <strong className="font-semibold text-foreground tabular-nums">
              {totalProjects}
            </strong>{" "}
            个项目
          </span>
          <span>
            <strong className="font-semibold text-foreground tabular-nums">
              {totalPlayable}
            </strong>{" "}
            个可玩项目
          </span>
        </div>
      </div>

      <SeriesBrowser
        items={seriesList.map((series) => ({
          slug: series.slug,
          name: series.name,
          description: series.description,
          gameCount: series.games.length,
          projectCount: series.projects.length,
          stars: series.stars,
          platforms: series.platforms,
          playableCount: series.playableCount,
        }))}
      />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4">
        <p className="text-[12.5px] leading-6 text-muted-foreground">
          想按目标平台浏览？
        </p>
        <Link
          href="/platforms"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-foreground transition-colors hover:text-brand"
        >
          查看平台支持
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
