import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "@/components/app-link";
import { GameBrowser } from "@/components/game-browser";
import { gameStats } from "@/lib/game-stats";
import articleStats from "@/lib/generated/article-stats.json";

const gameCount = articleStats.gameCount;
const projectCount = articleStats.projectCount;
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "游戏库",
  description: `浏览全部 ${gameCount} 款游戏，支持按原作主机、目标平台、类型、状态筛选与分页排序，共 ${projectCount} 个原生移植项目。`,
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
    description: `浏览全部 ${gameCount} 款游戏的静态重编译项目。`,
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
        <h1 className="text-[2rem] font-bold tracking-[-0.02em] sm:text-[2.5rem]">
          全部游戏
        </h1>
        <p className="mt-2.5 max-w-2xl text-[14px] leading-7 text-muted-foreground">
          共{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {gameCount}
          </span>{" "}
          款游戏、{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {projectCount}
          </span>{" "}
          个社区原生移植项目，可按主机、平台、类型与状态筛选。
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
