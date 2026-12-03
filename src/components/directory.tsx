"use client";

import Image from "next/image";
import Link from "@/components/app-link";
import {
  ArrowUpRight,
  Flame,
  Gamepad2,
  Search,
  ShieldCheck,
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
  const playableGameCount = games.filter(
    (game) => (stats[game.slug]?.playable ?? 0) > 0,
  ).length;

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="flex items-center gap-2.5 text-[26px] leading-tight font-bold tracking-tight sm:text-[30px]">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-white">
                <Gamepad2 className="size-5" />
              </span>
              Switch 游戏移植库
            </h1>
            <p className="mt-2 max-w-2xl text-[14px] leading-6 text-foreground/90">
              找到能让 Switch 游戏在 PC、Mac、Linux 与手机上原生运行的开源项目。
            </p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
              <span className="font-semibold text-foreground tabular-nums">
                {games.length}
              </span>{" "}
              款游戏 ·{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {projects.length}
              </span>{" "}
              个静态重编译项目 ·{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {playableGameCount}
              </span>{" "}
              款有可玩项目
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
              className="h-11 rounded-xl border-border bg-card pr-12 pl-11 text-sm shadow-none transition-shadow focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
            />
            <button
              type="submit"
              aria-label="搜索"
              className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowUpRight className="size-4" />
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/70 pt-3 text-[11.5px] leading-5 text-muted-foreground">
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

      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <Link
          href={`/games/${featuredGame.slug}`}
          prefetch={false}
          className="group grid overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-brand/40 hover:shadow-[0_28px_60px_-38px_rgba(0,0,0,0.9)] lg:grid-cols-[1.3fr_1fr]"
        >
          <GameArt
            game={featuredGame}
            preload
            className="aspect-[16/9] lg:aspect-auto lg:min-h-[260px]"
            sizes="(max-width: 1024px) 100vw, 720px"
          />
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2 px-3 py-1 text-[11px] font-semibold text-white">
                <Flame className="size-3.5" />
                热度推荐
              </span>
              <h2 className="mt-3.5 text-[22px] leading-tight font-bold tracking-tight sm:text-[26px]">
                {featuredGame.titleZh}
              </h2>
              <p className="mt-1.5 truncate text-[10.5px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                {featuredGame.titleEn}
              </p>
              <p className="mt-3 text-[14px] leading-7 text-foreground/90">
                {featuredGame.blurb}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[featuredGame.series, featuredGame.genre, `${featuredGame.year}`].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-[11.5px] text-muted-foreground">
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
              <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2 px-4 text-[12.5px] font-semibold text-white shadow-[0_10px_26px_-14px_var(--brand)] transition-transform duration-200 group-hover:translate-x-0.5">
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
                className="group flex w-56 shrink-0 items-center gap-3 rounded-xl border border-border bg-card/70 p-2.5 transition-colors hover:border-brand/40"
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
                  <span className="block truncate text-[12.5px] font-semibold transition-colors group-hover:text-brand">
                    {series.name}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] text-muted-foreground">
                    {series.games.length} 款 · {series.projects.length} 个项目
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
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
                <span className="text-[12.5px] font-semibold">
                  {shortConsole(id)}
                </span>
                <span className="text-[10.5px] text-muted-foreground tabular-nums">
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
              <span className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-medium text-brand opacity-70 transition-opacity group-hover:opacity-100">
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
          className="group flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-gradient-to-r from-card to-card/40 p-6 transition-colors hover:border-brand/40 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <h2 className="text-[20px] font-bold tracking-tight">
              浏览完整游戏库
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              共 {games.length} 款游戏，支持按原作主机、目标平台、类型与状态筛选，并可分页与排序。
            </p>
          </div>
          <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2 px-5 text-[13px] font-semibold text-white shadow-[0_10px_26px_-14px_var(--brand)] transition-transform duration-200 group-hover:translate-x-0.5">
            进入游戏库
            <ArrowUpRight className="size-3.5" />
          </span>
        </Link>
      </section>
    </>
  );
}
