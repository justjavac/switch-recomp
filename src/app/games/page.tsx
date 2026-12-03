import type { Metadata } from "next";
import Link from "@/components/app-link";
import { Layers } from "lucide-react";
import { GameBrowser } from "@/components/game-browser";
import { gameStats } from "@/lib/game-stats";
import { games, type GameConsole } from "@/lib/games";
import { consoleCoverage } from "@/lib/game-index";
import { platforms, projects, type PlatformFilterId } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

export const instant = false;

type GamesPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    console?: string | string[];
    platform?: string | string[];
  }>;
};

export const metadata: Metadata = {
  title: "游戏库",
  description: `浏览全部 ${games.length} 款游戏，支持按原作主机、目标平台、类型、状态筛选与分页排序，共 ${projects.length} 个原生移植项目。`,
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

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const params = await searchParams;
  const query = (first(params.q) ?? "").slice(0, 60);
  const consoleParam = first(params.console);
  const platformParam = first(params.platform);

  const initialConsole: "all" | GameConsole = consoleCoverage.some(
    (entry) => entry.id === consoleParam,
  )
    ? (consoleParam as GameConsole)
    : "all";
  const initialPlatform: PlatformFilterId = platforms.some(
    (entry) => entry.id === platformParam,
  )
    ? (platformParam as PlatformFilterId)
    : "all";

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
        <h1 className="mt-3 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.4rem]">
          全部游戏
        </h1>
        <p className="mt-2.5 max-w-2xl text-[14px] leading-7 text-muted-foreground">
          共 <span className="font-semibold text-foreground tabular-nums">{games.length}</span>{" "}
          款游戏、{" "}
          <span className="font-semibold text-foreground tabular-nums">{projects.length}</span>{" "}
          个社区原生移植项目。可按原作主机、目标平台、类型与状态筛选，并按热度、更新时间或评分排序。
        </p>
      </header>

      <div className="mt-7">
        <GameBrowser
          stats={gameStats}
          initialQuery={query}
          initialConsole={initialConsole}
          initialPlatform={initialPlatform}
        />
      </div>
    </div>
  );
}
