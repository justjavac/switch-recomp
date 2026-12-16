import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "@/components/app-link";
import { Layers } from "lucide-react";
import { GameBrowser } from "@/components/game-browser";
import { gameStats } from "@/lib/game-stats";
import { games } from "@/lib/games";
import { projects } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "游戏库",
  description: `浏览全部 ${games.length} 款游戏，支持按原作主机、目标平台、类型、状态筛选与分页排序，共 ${projects.length} 个原生移植项目。`,
  keywords: [
    "Switch 游戏移植",
    "Switch 原生移植",
    "Switch recomp",
    "Switch 重编译",
    "游戏移植库",
    "静态重编译项目",
    "原生移植项目",
  ],
  alternates: {
    canonical: "/games",
  },
  openGraph: {
    title: `游戏库 · ${siteConfig.name}`,
    description: `浏览全部 ${games.length} 款游戏的静态重编译项目。`,
    url: `${siteConfig.url}/games`,
    locale: "zh_CN",
  },
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-14 sm:px-6">
      <nav
        aria-label="面包屑"
        className="text-[12px] leading-6 text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          首页
        </Link>
        <span className="mx-2 text-border">/</span>
        <span className="text-foreground">游戏库</span>
      </nav>

      <header className="mt-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
          <Layers className="size-3.5" />
          游戏库
        </span>
        <h1 className="mt-3 text-[2rem] font-bold tracking-[-0.02em] sm:text-[2.5rem]">
          全部游戏
        </h1>
        <p className="mt-2.5 max-w-2xl text-[14px] leading-7 text-muted-foreground">
          共{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {games.length}
          </span>{" "}
          款游戏、{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {projects.length}
          </span>{" "}
          个社区原生移植项目。可按原作主机、目标平台、类型与状态筛选，并按热度、更新时间或评分排序。
        </p>
      </header>

      <div className="mt-7">
        <Suspense
          fallback={
            <div className="flex flex-col gap-3">
              <div className="h-11 w-full max-w-md animate-pulse rounded-xl border border-border bg-card/60" />
              <div className="h-9 w-full animate-pulse rounded-full border border-border bg-card/40" />
              <div className="h-9 w-4/5 animate-pulse rounded-full border border-border bg-card/40" />
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[16/11] animate-pulse rounded-2xl border border-border bg-card/40"
                  />
                ))}
              </div>
            </div>
          }
        >
          <GameBrowser stats={gameStats} />
        </Suspense>
      </div>
    </div>
  );
}
