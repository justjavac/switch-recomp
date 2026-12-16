"use client";

import Image from "next/image";
import Link from "@/components/app-link";
import {
  ArrowUpRight,
  Flame,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { GameArt } from "@/components/game-art";
import { LibraryShelf } from "@/components/library-shelf";
import { NewGamesRail } from "@/components/new-games-rail";
import { Input } from "@/components/ui/input";
import {
  coverClass,
  featuredGame,
  games,
  newGames,
} from "@/lib/games";
import { consoleCoverage, shortConsole } from "@/lib/game-index";
import type { GameStats } from "@/lib/game-stats";
import { formatStars, projects, statuses } from "@/lib/projects";
import { seriesList } from "@/lib/series";
import { cn } from "@/lib/utils";

const consoleGroups = consoleCoverage.slice(0, 8).map((entry) => ({
  ...entry,
  games: games
    .filter((game) => game.console === entry.id)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 3),
}));

const topSeries = [...seriesList]
  .filter((series) => series.games.length >= 2)
  .sort((a, b) => b.stars - a.stars)
  .slice(0, 10);

export function Directory({ stats }: { stats: Record<string, GameStats> }) {
  const featuredStatus = statuses[featuredGame.status];
  const playableProjectCount = games.reduce(
    (total, game) => total + (stats[game.slug]?.playable ?? 0),
    0,
  );

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-11">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/[0.08] px-3 py-1 text-[11.5px] font-semibold text-brand">
              <Sparkles className="size-3.5" />
              {games.length} 款游戏 · {projects.length} 个开源项目
            </span>
            <h1 className="mt-4 text-[32px] leading-[1.12] font-bold tracking-[-0.02em] sm:text-[42px]">
              Switch 游戏
              <span className="brand-gradient bg-clip-text text-transparent">
                原生移植
              </span>
              库
            </h1>
            <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-foreground/80 sm:text-[15px]">
              找到能让 Switch 游戏在 PC、Mac、Linux 与手机上原生运行的开源项目。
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
            { label: "收录游戏", value: games.length },
            { label: "静态重编译项目", value: projects.length },
            { label: "标注可玩项目", value: playableProjectCount },
          ].map((item) => (
            <div key={item.label} className="px-4 py-3.5 sm:px-5 sm:py-4">
              <dd className="text-[22px] leading-none font-bold tracking-tight tabular-nums sm:text-[26px]">
                {item.value}
              </dd>
              <dt className="mt-1.5 text-[11.5px] text-muted-foreground">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] leading-5 text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-500" />
            仅索引公开仓库
          </span>
          <span aria-hidden className="h-3 w-px bg-border" />
          <span>不提供 ROM / 密钥</span>
          <span aria-hidden className="h-3 w-px bg-border" />
          <span>需自备正版游戏</span>
          <Link
            href="/about#disclaimer"
            prefetch={false}
            className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-brand sm:ml-auto"
          >
            了解收录原则
            <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6">
        <Link
          href={`/games/${featuredGame.slug}`}
          prefetch={false}
          className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:border-brand/40 hover:shadow-[0_36px_80px_-48px_var(--brand)] lg:grid-cols-[1.15fr_1fr]"
        >
          <GameArt
            game={featuredGame}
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
                {featuredGame.titleZh}
              </h2>
              <p className="mt-2 truncate text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {featuredGame.titleEn}
              </p>
              <p className="mt-3.5 text-[14px] leading-7 text-foreground/85">
                {featuredGame.blurb}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[featuredGame.series, featuredGame.genre, `${featuredGame.year}`].map(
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
                  {formatStars(featuredGame.stars)}
                </span>
                <span>{featuredGame.projects.length} 个项目</span>
              </div>
              <span className="brand-gradient inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold text-white shadow-[0_10px_26px_-14px_var(--brand)] transition-transform duration-200 group-hover:translate-x-0.5">
                查看游戏
                <ArrowUpRight className="size-3.5" />
              </span>
            </div>
          </div>
        </Link>
      </section>

      <NewGamesRail games={newGames} />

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
              按系列浏览同世界观与玩法的作品，共 {seriesList.length} 个系列。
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
          {topSeries.map((series) => {
            const lead = series.games[0];
            return (
              <Link
                key={series.slug}
                href={`/series/${series.slug}`}
                prefetch={false}
                className="group flex w-60 shrink-0 items-center gap-3 rounded-xl border border-border bg-card/70 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card"
              >
                {lead ? (
                  <span className="relative aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-lg">
                    <span className={cn(coverClass(lead), "absolute inset-0")} />
                    <Image
                      src={lead.image}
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
                    {series.games.length} 款 · {series.projects.length} 个项目
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {formatStars(series.stars)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <LibraryShelf games={games} />

      <section
        aria-label="按原作主机浏览"
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight sm:text-[24px]">
              <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" />
              按原作主机浏览
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              从 N64、PS1、Xbox 360 到 Switch 2，按原平台快速定位想找的作品。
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
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {consoleGroups.map(({ id, count, games: consoleGames }) => (
            <Link
              key={id}
              href={`/games?console=${encodeURIComponent(id)}`}
              prefetch={false}
              className="group rounded-xl border border-border bg-card/70 p-3 text-left transition-colors hover:border-brand/40"
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold">
                  {shortConsole(id)}
                </span>
                <span className="text-[11.5px] text-muted-foreground tabular-nums">
                  {count} 款
                </span>
              </span>
              <span className="mt-2 grid grid-cols-3 gap-1.5">
                {consoleGames.map((game) => (
                  <span
                    key={game.slug}
                    className="relative aspect-[3/4] overflow-hidden rounded-md"
                  >
                    <span className={cn(coverClass(game), "absolute inset-0")} />
                    <Image
                      src={game.image}
                      alt=""
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-brand opacity-80 transition-opacity group-hover:opacity-100">
                查看 {shortConsole(id)} 游戏
                <ArrowUpRight className="size-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6">
        <Link
          href="/games"
          prefetch={false}
          className="group flex flex-col items-start justify-between gap-4 rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/[0.09] via-card to-brand-2/[0.07] p-6 transition-colors hover:border-brand/40 sm:flex-row sm:items-center sm:p-8"
        >
          <div>
            <h2 className="text-[20px] font-bold tracking-tight sm:text-[22px]">
              浏览完整游戏库
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              共 {games.length} 款游戏，支持按原作主机、目标平台、类型与状态筛选，并可分页与排序。
            </p>
          </div>
          <span className="brand-gradient inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold text-white shadow-[0_10px_26px_-14px_var(--brand)] transition-transform duration-200 group-hover:translate-x-0.5">
            进入游戏库
            <ArrowUpRight className="size-3.5" />
          </span>
        </Link>
      </section>
    </>
  );
}
