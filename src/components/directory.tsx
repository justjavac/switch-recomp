import Image from "next/image";
import Link from "@/components/app-link";
import {
  ArrowUpRight,
  Flame,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { GameArt } from "@/components/game-art";
import { GameRail } from "@/components/game-rail";
import { LibraryShelf } from "@/components/library-shelf";
import { NewGamesRail } from "@/components/new-games-rail";
import { Input } from "@/components/ui/input";
import { coverClassOf, type CardGame } from "@/lib/card-game";
import type { GameStats } from "@/lib/game-stats";
import {
  categories as categoryMeta,
  formatStars,
  platforms as platformMeta,
  statuses,
  type CategoryId,
  type PlatformId,
} from "@/lib/ui-meta";
import { cn } from "@/lib/utils";

export type TopSeriesItem = {
  slug: string;
  name: string;
  gameCount: number;
  projectCount: number;
  stars: number;
  leadImage?: string;
  leadCover?: string;
};

type DirectoryProps = {
  gameCount: number;
  projectCount: number;
  playableProjectCount: number;
  seriesCount: number;
  categoryTotals: { id: CategoryId; count: number }[];
  platformTotals: { id: PlatformId; count: number }[];
  featured: CardGame;
  playableTop: CardGame[];
  projectTop: CardGame[];
  newGames: CardGame[];
  newGameStats: Record<string, GameStats>;
  topSeries: TopSeriesItem[];
};

export function Directory({
  gameCount,
  projectCount,
  playableProjectCount,
  seriesCount,
  categoryTotals: categoryCounts,
  platformTotals: platformCounts,
  featured,
  playableTop,
  projectTop,
  newGames,
  newGameStats,
  topSeries,
}: DirectoryProps) {
  const featuredStatus = statuses[featured.status];
  const categoryTotals = categoryMeta
    .map((category) => ({
      ...category,
      count: categoryCounts.find((item) => item.id === category.id)?.count ?? 0,
    }))
    .filter((category) => category.count > 0);
  const platformTotals = platformMeta
    .map((platform) => ({
      ...platform,
      count: platformCounts.find((item) => item.id === platform.id)?.count ?? 0,
    }))
    .filter((platform) => platform.count > 0);

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-11">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/[0.08] px-3 py-1 text-[11.5px] font-semibold text-brand">
              <Sparkles className="size-3.5" />
              {gameCount} 款游戏 · {projectCount} 个开源项目
            </span>
            <h1 className="mt-4 text-[32px] leading-[1.12] font-bold tracking-[-0.02em] sm:text-[42px]">
              游戏静态
              <span className="brand-gradient bg-clip-text text-transparent">
                重编译
              </span>
              与原生移植库
            </h1>
            <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-foreground/80 sm:text-[15px]">
              找到能让 Switch、PS2、GameCube、Xbox 等主机游戏在 Windows、Mac、Linux 与手机上原生运行的开源项目，并横向比较它们的平台、状态与最近维护情况。
            </p>
          </div>

          <form
            action="/games"
            method="get"
            className="relative w-full shrink-0 lg:max-w-md"
          >
            <div className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground">
              <Search className="size-4" />
            </div>
            <Input
              name="q"
              aria-label="搜索游戏"
              placeholder="搜索游戏、系列或仓库名…"
              className="h-12 rounded-2xl border-border bg-card pr-24 pl-11 text-[14px] shadow-none transition-shadow placeholder:text-muted-foreground/80 focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
            />
            <button
              type="submit"
              className="brand-gradient absolute top-1/2 right-2 inline-flex h-8 -translate-y-1/2 items-center gap-1 rounded-xl px-3 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-12px_var(--brand)] transition-transform duration-150 hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
            >
              搜索
              <ArrowUpRight className="size-3.5" />
            </button>
          </form>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {[
            { label: "收录游戏", value: gameCount, href: "/games" },
            { label: "静态重编译项目", value: projectCount, href: "/games?sort=projects" },
            {
              label: "标注可玩项目",
              value: playableProjectCount,
              href: "/games?playable=1",
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              prefetch={false}
              className="group px-4 py-3.5 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-brand/40 sm:px-5 sm:py-4"
            >
              <dd className="flex items-baseline gap-1 text-[22px] leading-none font-bold tracking-tight tabular-nums sm:text-[26px]">
                {item.value}
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-colors group-hover:text-brand" />
              </dd>
              <dt className="mt-1.5 text-[11.5px] text-muted-foreground">
                {item.label}
              </dt>
            </Link>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        <Link
          href={`/games/${featured.slug}`}
          prefetch={false}
          className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:border-brand/40 hover:shadow-[0_36px_80px_-48px_var(--brand)] lg:grid-cols-[1.15fr_1fr]"
        >
          <GameArt
            game={featured}
            preload
            className="aspect-[16/9] lg:aspect-auto lg:min-h-[300px]"
            sizes="(max-width: 1024px) 100vw, 720px"
          />
          <div className="flex flex-col justify-between gap-6 p-5 sm:p-8">
            <div>
              <span className="brand-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-[0_8px_20px_-12px_var(--brand)]">
                <Flame className="size-3.5" />
                热度推荐
              </span>
              <h2 className="mt-4 text-[26px] leading-[1.15] font-bold tracking-tight sm:text-[32px]">
                {featured.titleZh}
              </h2>
              <p className="mt-2 truncate text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {featured.titleEn}
              </p>
              <p className="mt-3.5 text-[14px] leading-7 text-foreground/85">
                {featured.blurb}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[featured.series, featured.genre, `${featured.year}`].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11.5px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn("size-1.5 rounded-full", featuredStatus.dot)} />
                  {featuredStatus.label}
                </span>
                <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {formatStars(featured.stars)}
                </span>
                <span>{featured.projectCount} 个项目</span>
              </div>
              <span className="brand-gradient inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold text-white shadow-[0_10px_26px_-14px_var(--brand)] transition-transform duration-200 group-hover:translate-x-0.5">
                查看游戏
                <ArrowUpRight className="size-3.5" />
              </span>
            </div>
          </div>
        </Link>
      </section>

      <section
        aria-labelledby="browse-category"
        className="mx-auto max-w-7xl px-4 pt-7 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="browse-category"
              className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight sm:text-[21px]"
            >
              <span className="h-4 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" />
              按类型浏览
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">
              共 {categoryTotals.length} 个分类，点进去直接看该类型的全部游戏。
            </p>
          </div>
          <Link
            href="/games"
            prefetch={false}
            className="text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            全部游戏
          </Link>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {categoryTotals.map(({ id, label, icon: Icon, count }) => (
            <Link
              key={id}
              href={`/games?genre=${id}`}
              prefetch={false}
              className="group flex items-center gap-2.5 rounded-xl border border-border bg-card/70 px-3 py-2.5 outline-none transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted/40 text-foreground transition-colors group-hover:border-brand/30 group-hover:text-brand">
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-semibold">
                  {label}
                </span>
                <span className="block text-[10.5px] text-muted-foreground tabular-nums">
                  {count} 款
                </span>
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">
            目标平台
          </span>
          {platformTotals.map(({ id, label, icon: Icon, count }) => (
            <Link
              key={id}
              href={`/platforms/${id}`}
              prefetch={false}
              className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
            >
              <Icon className="size-3.5 transition-colors group-hover:text-brand" />
              {label}
              <span className="tabular-nums opacity-70">{count}</span>
            </Link>
          ))}
        </div>
      </section>

      <GameRail
        id="rail-playable"
        title="可玩优先"
        hint="社区已验证能跑通的实现，按可玩项目数排序。"
        href="/games?status=playable"
        moreLabel="更多可玩游戏"
        games={playableTop}
        className="mx-auto max-w-7xl px-4 pt-7 sm:px-6"
      />

      <GameRail
        id="rail-projects"
        title="实现最多的游戏"
        hint="同一款游戏有多个移植版本，适合横向对比挑选。"
        href="/games?sort=projects"
        moreLabel="按项目数浏览"
        games={projectTop}
        className="mx-auto max-w-7xl px-4 pt-7 sm:px-6"
      />

      <NewGamesRail games={newGames} stats={newGameStats} />

      <section
        aria-label="热门系列"
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight sm:text-[24px]">
              <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" />
              热门系列
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              按系列浏览同世界观与玩法的作品，共 {seriesCount} 个系列。
            </p>
          </div>
          <Link
            href="/series"
            prefetch={false}
            className="text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            全部系列
          </Link>
        </div>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {topSeries.map((series) => (
            <Link
              key={series.slug}
              href={`/series/${series.slug}`}
              prefetch={false}
              className="group flex w-60 shrink-0 items-center gap-3 rounded-xl border border-border bg-card/70 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card"
            >
              {series.leadImage && series.leadCover !== undefined ? (
                <span className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-lg">
                  <span
                    className={cn(
                      coverClassOf({ cover: series.leadCover }),
                      "absolute inset-0",
                    )}
                  />
                  <Image
                    src={series.leadImage}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </span>
              ) : null}
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold transition-colors group-hover:text-brand">
                  {series.name}
                </span>
                <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                  {series.gameCount} 款 · {series.projectCount} 个项目
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {formatStars(series.stars)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <LibraryShelf />
    </>
  );
}
