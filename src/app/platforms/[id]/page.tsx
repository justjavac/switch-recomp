import type { Metadata } from "next";
import Link from "@/components/app-link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Layers,
  Star,
} from "lucide-react";
import { GameCard } from "@/components/game-card";
import { JsonLd } from "@/components/json-ld";
import { ProjectUpdateRow } from "@/components/project-update-row";
import { gameStats } from "@/lib/game-stats";
import { toCardGame } from "@/lib/card-game";
import { games } from "@/lib/games";
import {
  compareProjects,
  formatStars,
  platforms,
  projects,
} from "@/lib/projects";
import { seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";
import { getRecentUpdatesFor } from "@/lib/updates";

type PlatformPageProps = {
  params: Promise<{ id: string }>;
};

const PLATFORM_GAMES_LIMIT = 24;

export const dynamicParams = false;

export function generateStaticParams() {
  return platforms.map((platform) => ({ id: platform.id }));
}

export async function generateMetadata({
  params,
}: PlatformPageProps): Promise<Metadata> {
  const { id } = await params;
  const platform = platforms.find((item) => item.id === id);

  if (!platform) return {};

  const platformGames = games.filter((game) =>
    game.platforms.includes(platform.id),
  );
  const platformProjects = projects.filter((project) =>
    project.platforms.includes(platform.id),
  );
  const playableCount = platformProjects.filter(
    (project) => project.status === "playable",
  ).length;
  const description = `收录 ${platformGames.length} 款支持 ${platform.label} 的游戏和 ${platformProjects.length} 个原生移植与重编译项目，其中 ${playableCount} 个标注为可玩。`;
  const topGame = platformGames[0] ?? games[0];

  return {
    title: `${platform.label} 移植游戏`,
    description,
    alternates: {
      canonical: `/platforms/${platform.id}`,
    },
    openGraph: {
      title: `${platform.label} 移植游戏 · ${siteConfig.name}`,
      description,
      url: `${siteConfig.url}/platforms/${platform.id}`,
      locale: "zh_CN",
      images: [
        {
          url: topGame.image,
          width: 1200,
          height: 675,
          alt: `${topGame.titleZh} 游戏封面`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${platform.label} 移植游戏 · ${siteConfig.name}`,
      description,
      images: [topGame.image],
    },
  };
}

export default async function PlatformPage({ params }: PlatformPageProps) {
  const { id } = await params;
  const platform = platforms.find((item) => item.id === id);

  if (!platform) {
    notFound();
  }

  const PlatformIcon = platform.icon;
  const platformGames = games
    .filter((game) => game.platforms.includes(platform.id))
    .sort((a, b) => b.stars - a.stars);
  const visiblePlatformGames = platformGames.slice(0, PLATFORM_GAMES_LIMIT);
  const platformProjects = projects
    .filter((project) => project.platforms.includes(platform.id))
    .sort(compareProjects);
  const playableCount = platformProjects.filter(
    (project) => project.status === "playable",
  ).length;
  const stars = platformGames.reduce((total, game) => total + game.stars, 0);
  const platformSeries = seriesList
    .map((series) => ({
      series,
      count: series.games.filter((game) =>
        game.platforms.includes(platform.id),
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count || b.series.stars - a.series.stars,
    )
    .slice(0, 8);
  const platformUpdates = getRecentUpdatesFor(platformProjects, 4);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${platform.label} 移植游戏`,
    description: `支持 ${platform.label} 的游戏原生移植与静态重编译项目合集。`,
    url: `${siteConfig.url}/platforms/${platform.id}`,
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: platformGames.length,
      itemListElement: visiblePlatformGames.map((game, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: game.titleZh,
        url: `${siteConfig.url}/games/${game.slug}`,
      })),
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "游戏库",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "平台支持",
        item: `${siteConfig.url}/platforms`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: platform.label,
        item: `${siteConfig.url}/platforms/${platform.id}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      <JsonLd data={[collectionLd, breadcrumbLd]} />

      <nav
        aria-label="面包屑"
        className="text-[12px] leading-6 text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          游戏库
        </Link>
        <span className="mx-2 text-border">/</span>
        <Link
          href="/platforms"
          className="transition-colors hover:text-foreground"
        >
          平台支持
        </Link>
        <span className="mx-2 text-border">/</span>
        <span className="text-foreground">{platform.label}</span>
      </nav>

      <section className="mt-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
          <PlatformIcon className="size-3.5" />
          平台聚合
        </span>
        <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
          {platform.label} 上的原生移植与重编译
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
          这里汇总所有声明支持 {platform.label} 的游戏与项目。平台信息来自项目自述或发布说明，实际可用版本请以仓库 README 和发布页为准。
        </p>
      </section>

      <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-[10.5px] font-medium text-muted-foreground">
            支持游戏
          </dt>
          <dd className="mt-1 text-[20px] font-bold tabular-nums">
            {platformGames.length}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-[10.5px] font-medium text-muted-foreground">
            移植项目
          </dt>
          <dd className="mt-1 text-[20px] font-bold tabular-nums">
            {platformProjects.length}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-[10.5px] font-medium text-muted-foreground">
            可玩项目
          </dt>
          <dd className="mt-1 text-[20px] font-bold tabular-nums">
            {playableCount}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="text-[10.5px] font-medium text-muted-foreground">
            社区热度
          </dt>
          <dd className="mt-1 flex items-center gap-1 text-[20px] font-bold tabular-nums">
            <Star className="size-4 fill-amber-400 text-amber-400" />
            {formatStars(stars)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11.5px] font-medium text-muted-foreground">
          切换平台
        </span>
        {platforms.map((item) => {
          const ItemIcon = item.icon;
          const active = item.id === platform.id;
          return (
            <Link
              key={item.id}
              href={`/platforms/${item.id}`}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "inline-flex items-center gap-1.5 rounded-full border border-transparent brand-gradient px-3 py-1.5 text-[11.5px] font-semibold text-white"
                  : "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
              }
            >
              <ItemIcon className="size-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {platformSeries.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] font-medium text-muted-foreground">
            相关系列
          </span>
          {platformSeries.map(({ series, count }) => (
            <Link
              key={series.slug}
              href={`/series/${series.slug}`}
              title={`${count} 款游戏支持 ${platform.label}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
            >
              <Layers className="size-3.5" />
              {series.name}
              <span className="text-[10.5px] tabular-nums">{count}</span>
            </Link>
          ))}
        </div>
      ) : null}

      <section
        aria-labelledby="platform-games-heading"
        className="mt-9 scroll-mt-24"
        id="games"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="platform-games-heading"
              className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight sm:text-[26px]"
            >
              <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" />
              支持 {platform.label} 的游戏
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              按社区热度排序展示前 {PLATFORM_GAMES_LIMIT} 款，可在游戏库中筛选查看该平台全部游戏。
            </p>
          </div>
          <Link
            href="/platforms"
            className="text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            全部平台
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePlatformGames.map((game, index) => (
            <GameCard
              key={game.slug}
              game={toCardGame(game)}
              stats={gameStats[game.slug]}
              index={index}
            />
          ))}
        </div>

        {platformGames.length > visiblePlatformGames.length ? (
          <div className="mt-7 flex justify-center">
            <Link
              href={`/games?platform=${platform.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-[12.5px] font-semibold text-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              在游戏库中查看全部 {platformGames.length} 款 {platform.label} 游戏
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        ) : null}
      </section>

      {platformUpdates.length > 0 ? (
        <section
          aria-labelledby="platform-updates-heading"
          className="mt-10 border-t border-border pt-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="platform-updates-heading"
                className="text-[22px] font-bold tracking-tight sm:text-[24px]"
              >
                最近更新
              </h2>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
                支持 {platform.label} 且最近有推送的项目。
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11.5px] text-muted-foreground">
              <Clock className="size-3.5 text-brand" />
              数据更新于 {siteConfig.snapshotDate}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {platformUpdates.map((update) => (
              <ProjectUpdateRow key={update.project.id} {...update} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link
          href="/platforms"
          className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          返回全部平台
        </Link>
        <Link
          href="/"
          className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          浏览全部游戏
        </Link>
      </div>
    </div>
  );
}
