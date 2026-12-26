"use client";

import {
  Fragment,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Gamepad2,
  Layers,
  MonitorSmartphone,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import Link from "@/components/app-link";
import { AdSlot } from "@/components/ad-slot";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adSlots } from "@/lib/ads";
import type { GameConsole } from "@/lib/games";
import { browserFilterSummary } from "@/lib/browser-filter-summary";
import type { CardGame } from "@/lib/card-game";
import {
  PAGE_SIZE,
  shortConsole,
  sortOptions,
  type SortId,
} from "@/lib/game-index";
import type { GameStats } from "@/lib/game-stats";
import {
  categories,
  platforms,
  statuses,
  type CategoryId,
  type PlatformFilterId,
  type StatusId,
} from "@/lib/ui-meta";
import { cn } from "@/lib/utils";

type GameBrowserProps = {
  initialStats: Record<string, GameStats>;
  initialItems: CardGame[];
  totalCount: number;
};

type IndexedGame = { game: CardGame; haystack: string };

type BrowserFullData = {
  indexed: IndexedGame[];
  stats: Record<string, GameStats>;
};

const DEFAULT_GAME_STATS: GameStats = {
  playable: 0,
  updatedAt: null,
  updatedDate: null,
};

const consoleCoverage = browserFilterSummary.consoleCounts;
const platformCoverage = platforms.map((entry) => ({
  ...entry,
  count: browserFilterSummary.platformCounts[entry.id] ?? 0,
}));
const genreCoverage = categories
  .map((entry) => ({
    ...entry,
    count: browserFilterSummary.categoryCounts[entry.id] ?? 0,
  }))
  .filter((entry) => entry.count > 0);
const statusCoverage = (["playable", "beta", "experimental"] as StatusId[]).map(
  (id) => ({
    id,
    label: statuses[id].label,
    count: browserFilterSummary.statusCounts[id] ?? 0,
  }),
);
const popularPicks = browserFilterSummary.popularPicks;

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getLocationSearch() {
  return window.location.search;
}

function getServerLocationSearch() {
  return "";
}

function normalizeConsole(value: string | null): "all" | GameConsole {
  if (!value) return "all";
  return consoleCoverage.some((entry) => entry.id === value)
    ? (value as GameConsole)
    : "all";
}

type QuickId = "all" | "multi" | "hot" | "fresh";

const quickOptions: { id: Exclude<QuickId, "all">; label: string; hint: string }[] = [
  { id: "multi", label: "多项目", hint: "至少 3 个移植实现" },
  { id: "hot", label: "高星", hint: "项目总 star 达到 1000 以上" },
  { id: "fresh", label: "新收录", hint: "近 90 天新加入的作品" },
];

const FRESH_CUTOFF = Date.now() - 90 * 24 * 60 * 60 * 1000;

type ParsedFilters = {
  query: string;
  platform: PlatformFilterId;
  gameConsole: "all" | GameConsole;
  genre: "all" | CategoryId;
  status: "all" | StatusId;
  playableOnly: boolean;
  quick: QuickId;
  sort: SortId;
  page: number;
};

function parseFilters(params: {
  get(key: string): string | null;
}): ParsedFilters {
  const platformValue = params.get("platform");
  const genreValue = params.get("genre");
  const statusValue = params.get("status");
  const sortValue = params.get("sort");
  const quickValue = params.get("quick");
  const parsedPage = Number(params.get("page"));

  return {
    query: params.get("q")?.slice(0, 60) ?? "",
    platform: platforms.some((entry) => entry.id === platformValue)
      ? (platformValue as PlatformFilterId)
      : "all",
    gameConsole: normalizeConsole(params.get("console")),
    genre: genreCoverage.some((entry) => entry.id === genreValue)
      ? (genreValue as CategoryId)
      : "all",
    status: statusCoverage.some((entry) => entry.id === statusValue)
      ? (statusValue as StatusId)
      : "all",
    playableOnly: params.get("playable") === "1",
    quick: quickOptions.some((entry) => entry.id === quickValue)
      ? (quickValue as QuickId)
      : "all",
    sort: sortOptions.some((option) => option.id === sortValue)
      ? (sortValue as SortId)
      : "stars",
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  };
}

function toFilterKey(filters: Omit<ParsedFilters, "page">): string {
  return [
    filters.query,
    filters.platform,
    filters.gameConsole,
    filters.genre,
    filters.status,
    filters.playableOnly ? "playable" : "all",
    filters.quick,
    filters.sort,
  ].join("|");
}

function getPageItems(current: number, total: number): (number | "gap")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const items: (number | "gap")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push("gap");
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < total - 1) items.push("gap");
  items.push(total);

  return items;
}

export function GameBrowser(props: GameBrowserProps) {
  const locationSearch = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch,
  );
  const initialFilters = useMemo(
    () => parseFilters(new URLSearchParams(locationSearch)),
    [locationSearch],
  );

  return (
    <GameBrowserInner
      key={locationSearch}
      {...props}
      initialFilters={initialFilters}
    />
  );
}

function GameBrowserInner({
  initialStats,
  initialItems,
  totalCount,
  initialFilters,
}: GameBrowserProps & { initialFilters: ParsedFilters }) {
  const [query, setQuery] = useState(initialFilters.query);
  const [platform, setPlatform] = useState<PlatformFilterId>(initialFilters.platform);
  const [gameConsole, setGameConsole] = useState<"all" | GameConsole>(
    initialFilters.gameConsole,
  );
  const [genre, setGenre] = useState<"all" | CategoryId>(initialFilters.genre);
  const [status, setStatus] = useState<"all" | StatusId>(initialFilters.status);
  const [playableOnly, setPlayableOnly] = useState(initialFilters.playableOnly);
  const [quick, setQuick] = useState<QuickId>(initialFilters.quick);
  const [sort, setSort] = useState<SortId>(initialFilters.sort);
  const [pagination, setPagination] = useState({
    key: toFilterKey(initialFilters),
    page: initialFilters.page,
  });
  const [browserData, setBrowserData] = useState<BrowserFullData | null>(null);
  const [showAllConsoles, setShowAllConsoles] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      import("@/lib/client-browser-data"),
      import("@/lib/game-stats"),
    ])
      .then(([dataMod, statsMod]) => {
        if (!cancelled) {
          setBrowserData({
            indexed: dataMod.indexedGames,
            stats: statsMod.gameStats,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;

      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape" && target === searchRef.current) {
        setQuery("");
        searchRef.current?.blur();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => {
    if (!browserData) return initialItems;
    const { indexed, stats } = browserData;
    const terms = deferredQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const filtered = indexed
      .filter(({ game, haystack }) => {
        if (platform !== "all" && !game.platforms.includes(platform)) {
          return false;
        }
        if (gameConsole !== "all" && game.console !== gameConsole) {
          return false;
        }
        if (genre !== "all" && game.category !== genre) {
          return false;
        }
        if (status !== "all" && game.status !== status) {
          return false;
        }
        if (playableOnly && !(stats[game.slug]?.playable > 0)) {
          return false;
        }
        if (quick === "multi" && game.projectCount < 3) {
          return false;
        }
        if (quick === "hot" && game.stars < 1000) {
          return false;
        }
        if (quick === "fresh") {
          const addedAt = game.addedAt ? Date.parse(game.addedAt) : Number.NaN;
          if (!Number.isFinite(addedAt) || addedAt < FRESH_CUTOFF) {
            return false;
          }
        }
        return terms.every((term) => haystack.includes(term));
      })
      .map(({ game }) => game);

    return filtered.sort((a, b) => {
      const statsA = stats[a.slug];
      const statsB = stats[b.slug];

      if (sort === "updated") {
        return (
          (statsB?.updatedAt ?? "").localeCompare(statsA?.updatedAt ?? "") ||
          b.stars - a.stars
        );
      }

      if (sort === "playable") {
        return (
          (statsB?.playable ?? 0) - (statsA?.playable ?? 0) ||
          b.stars - a.stars
        );
      }

      if (sort === "projects") {
        return b.projectCount - a.projectCount || b.stars - a.stars;
      }

      return b.stars - a.stars;
    });
  }, [
    deferredQuery,
    platform,
    gameConsole,
    genre,
    status,
    playableOnly,
    quick,
    sort,
    browserData,
    initialItems,
  ]);

  const filterKey = [
    deferredQuery,
    platform,
    gameConsole,
    genre,
    status,
    playableOnly ? "playable" : "all",
    sort,
  ].join("|");
  const effectiveCount = browserData ? results.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(effectiveCount / PAGE_SIZE));
  const currentPage =
    browserData && pagination.key === filterKey
      ? Math.min(Math.max(1, pagination.page), totalPages)
      : 1;
  const pageResults = browserData
    ? results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : initialItems;
  const filtersActive =
    query.trim() !== "" ||
    platform !== "all" ||
    gameConsole !== "all" ||
    genre !== "all" ||
    status !== "all" ||
    playableOnly ||
    quick !== "all";
  const sortLabel =
    sortOptions.find((option) => option.id === sort)?.label ?? "热度";
  const playableGameCount = browserData
    ? results.filter((game) => (browserData.stats[game.slug]?.playable ?? 0) > 0)
        .length
    : browserFilterSummary.playableGameCount;
  const visibleConsoles = showAllConsoles
    ? consoleCoverage
    : consoleCoverage.slice(0, 8);
  const hiddenConsoleCount = consoleCoverage.length - visibleConsoles.length;

  // 把筛选、排序与页码同步到地址栏，便于分享与刷新后保持状态
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (platform !== "all") params.set("platform", platform);
    if (gameConsole !== "all") params.set("console", gameConsole);
    if (genre !== "all") params.set("genre", genre);
    if (status !== "all") params.set("status", status);
    if (playableOnly) params.set("playable", "1");
    if (quick !== "all") params.set("quick", quick);
    if (sort !== "stars") params.set("sort", sort);
    if (currentPage > 1) params.set("page", String(currentPage));

    const next = params.toString();
    const nextUrl = `${window.location.pathname}${next ? `?${next}` : ""}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    query,
    platform,
    gameConsole,
    genre,
    status,
    playableOnly,
    quick,
    sort,
    currentPage,
  ]);

  const activeChips: { id: string; label: string; clear: () => void }[] = [];

  if (query.trim()) {
    activeChips.push({
      id: "q",
      label: `关键词「${query.trim()}」`,
      clear: () => setQuery(""),
    });
  }
  if (gameConsole !== "all") {
    activeChips.push({
      id: "console",
      label: `主机：${shortConsole(gameConsole)}`,
      clear: () => setGameConsole("all"),
    });
  }
  if (platform !== "all") {
    activeChips.push({
      id: "platform",
      label:
        `平台：${
          platformCoverage.find((entry) => entry.id === platform)?.label ??
          platform
        }`,
      clear: () => setPlatform("all"),
    });
  }
  if (genre !== "all") {
    activeChips.push({
      id: "genre",
      label:
        `类型：${
          genreCoverage.find((entry) => entry.id === genre)?.label ?? genre
        }`,
      clear: () => setGenre("all"),
    });
  }
  if (status !== "all") {
    activeChips.push({
      id: "status",
      label: `状态：${statuses[status].label}`,
      clear: () => setStatus("all"),
    });
  }
  if (playableOnly) {
    activeChips.push({
      id: "playable",
      label: "只看可玩",
      clear: () => setPlayableOnly(false),
    });
  }
  if (quick !== "all") {
    const current = quickOptions.find((entry) => entry.id === quick);
    activeChips.push({
      id: "quick",
      label: `快捷：${current?.label ?? quick}`,
      clear: () => setQuick("all"),
    });
  }

  function resetFilters() {
    setQuery("");
    setPlatform("all");
    setGameConsole("all");
    setGenre("all");
    setStatus("all");
    setPlayableOnly(false);
    setQuick("all");
    setPagination({ key: "", page: 1 });
  }

  function goToPage(page: number) {
    setPagination({ key: filterKey, page });
    document
      .getElementById("games-list")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div className="rounded-2xl border border-border bg-card/60 px-2.5 py-2 sm:px-3 sm:py-2.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-md">
          <div className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground">
            <Search className="size-4" />
          </div>
          <Input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="搜索游戏"
            placeholder="搜索游戏、系列或仓库名…"
            className="h-10 rounded-xl border-border bg-background pr-14 pl-11 text-sm shadow-none transition-shadow focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/20"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
              aria-label="清除搜索"
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              /
            </kbd>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <div
            role="group"
            aria-label="排序方式"
            className="inline-flex items-center gap-0.5 rounded-full border border-border bg-background p-0.5"
          >
            {sortOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSort(option.id)}
                aria-pressed={sort === option.id}
                className={cn(
                  "h-7 rounded-full px-2.5 text-[11.5px] font-medium transition-colors",
                  sort === option.id
                    ? "bg-foreground/90 text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="快捷筛选"
            className="inline-flex items-center gap-0.5 rounded-full border border-border bg-background p-0.5"
          >
            {quickOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                title={option.hint}
                onClick={() =>
                  setQuick((current) =>
                    current === option.id ? "all" : option.id,
                  )
                }
                aria-pressed={quick === option.id}
                className={cn(
                  "h-7 rounded-full px-2.5 text-[11.5px] font-medium transition-colors",
                  quick === option.id
                    ? "bg-foreground/90 text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlayableOnly((value) => !value)}
            aria-pressed={playableOnly}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
              playableOnly
                ? "border-transparent brand-gradient text-white"
                : "border-border bg-background text-muted-foreground hover:border-brand/40 hover:text-foreground",
            )}
          >
            <Gamepad2 className="size-3" />
            只看可玩
            <span
              className={cn(
                "tabular-nums",
                playableOnly ? "text-white/75" : "text-muted-foreground",
              )}
            >
              {playableGameCount}
            </span>
          </button>
          {filtersActive ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
              清除筛选
            </button>
          ) : null}
        </div>
      </div>
      </div>

      <div className="mt-2 space-y-2 rounded-2xl border border-border bg-card/40 px-2.5 py-2 sm:px-3 sm:py-2.5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium whitespace-nowrap text-muted-foreground sm:mr-1 sm:pt-1">
          <Layers className="size-3.5" />
          原作主机
        </span>
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="按原作主机筛选"
        >
          <button
            type="button"
            onClick={() => setGameConsole("all")}
            aria-pressed={gameConsole === "all"}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-2 rounded-full border px-2.5 text-[11px] font-medium transition-all duration-150",
              gameConsole === "all"
                ? "border-transparent brand-gradient text-white"
                : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
            )}
          >
            全部主机
            <span
              className={cn(
                "text-[10px] tabular-nums",
                gameConsole === "all"
                  ? "text-white/75"
                  : "text-muted-foreground",
              )}
            >
              {effectiveCount}
            </span>
          </button>
          {visibleConsoles.map(({ id, count }) => {
            const active = gameConsole === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setGameConsole(id)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-all duration-150",
                  active
                    ? "border-transparent brand-gradient text-white"
                    : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                )}
              >
                {shortConsole(id)}
                <span
                  className={cn(
                    "text-[10px] tabular-nums",
                    active ? "text-white/75" : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
          {hiddenConsoleCount > 0 || showAllConsoles ? (
            <button
              type="button"
              onClick={() => setShowAllConsoles((value) => !value)}
              aria-expanded={showAllConsoles}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
            >
              {showAllConsoles ? "收起" : `更多 ${hiddenConsoleCount}`}
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-200",
                  showAllConsoles && "rotate-180",
                )}
              />
            </button>
          ) : null}
        </div>
      </div>

      <div className="h-px bg-border/70" />

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium whitespace-nowrap text-muted-foreground sm:mr-1">
          <MonitorSmartphone className="size-3.5" />
          目标平台
        </span>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="按目标平台筛选"
        >
          <button
            type="button"
            onClick={() => setPlatform("all")}
            aria-pressed={platform === "all"}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-2 rounded-full border px-2.5 text-[11px] font-medium transition-all duration-150",
              platform === "all"
                ? "border-transparent brand-gradient text-white shadow-[0_10px_24px_-14px_var(--brand)]"
                : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
            )}
          >
            全部平台
            <span
              className={cn(
                "text-[10px] tabular-nums",
                platform === "all" ? "text-white/75" : "text-muted-foreground",
              )}
            >
              {effectiveCount}
            </span>
          </button>

          {platformCoverage.map(({ id, label, icon: PlatformIcon, count }) => {
            const active = platform === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPlatform(id)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-2 rounded-full border px-2.5 text-[11px] font-medium transition-all duration-150",
                  active
                    ? "border-transparent brand-gradient text-white shadow-[0_10px_24px_-14px_var(--brand)]"
                    : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                )}
              >
                <PlatformIcon className="size-3" />
                {label}
                <span
                  className={cn(
                    "text-[10px] tabular-nums",
                    active ? "text-white/75" : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-border/70" />

      <details className="group rounded-xl bg-background/50 px-2.5 py-1.5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-medium text-muted-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="size-3.5" />
            类型与状态筛选
            {genre !== "all" || status !== "all" ? (
              <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                已启用
              </span>
            ) : null}
          </span>
          <ChevronDown className="size-3.5 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="mt-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-10 shrink-0 text-[11px] text-muted-foreground">
              类型
            </span>
            <button
              type="button"
              onClick={() => setGenre("all")}
              aria-pressed={genre === "all"}
              className={cn(
                "inline-flex h-7 items-center rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                genre === "all"
                  ? "border-transparent bg-foreground/90 text-background"
                  : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
              )}
            >
              全部
            </button>
            {genreCoverage.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => setGenre(id)}
                aria-pressed={genre === id}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                  genre === id
                    ? "border-transparent bg-foreground/90 text-background"
                    : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                )}
              >
                {label}
                <span
                  className={cn(
                    "text-[10px] tabular-nums",
                    genre === id
                      ? "text-background/70"
                      : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-10 shrink-0 text-[11px] text-muted-foreground">
              状态
            </span>
            <button
              type="button"
              onClick={() => setStatus("all")}
              aria-pressed={status === "all"}
              className={cn(
                "inline-flex h-7 items-center rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                status === "all"
                  ? "border-transparent bg-foreground/90 text-background"
                  : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
              )}
            >
              全部
            </button>
            {statusCoverage.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatus(id)}
                aria-pressed={status === id}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                  status === id
                    ? "border-transparent bg-foreground/90 text-background"
                    : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                )}
              >
                <span className={cn("size-1.5 rounded-full", statuses[id].dot)} />
                {label}
                <span
                  className={cn(
                    "text-[10px] tabular-nums",
                    status === id
                      ? "text-background/70"
                      : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </details>
      </div>

      {activeChips.length > 0 ? (
        <div
          aria-label="当前筛选条件"
          className="mt-4 flex flex-wrap items-center gap-1.5"
        >
          <span className="text-[11px] text-muted-foreground">已筛选</span>
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.clear}
              aria-label={`移除筛选：${chip.label}`}
              className="group inline-flex h-7 items-center gap-1 rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 text-[11px] font-medium text-brand transition-colors hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
            >
              {chip.label}
              <X className="size-3 opacity-60 transition-opacity group-hover:opacity-100" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <p aria-live="polite" className="text-[13px] leading-6 text-muted-foreground">
          共{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {effectiveCount}
          </span>{" "}
          款游戏
          {effectiveCount > 0 ? (
            <>
              {" "}
              · 第{" "}
              <span className="text-foreground tabular-nums">{currentPage}</span> /{" "}
              <span className="tabular-nums">{totalPages}</span> 页
            </>
          ) : null}
          {query.trim() && (
            <>
              {" "}
              · 关键词「<span className="text-foreground">{query.trim()}</span>」
            </>
          )}
        </p>
        <span className="text-[11.5px] text-muted-foreground">
          按{sortLabel}排序 · 每页 {PAGE_SIZE} 款
        </span>
      </div>

      <div id="games-list" className="scroll-mt-24">
        {effectiveCount > 0 ? (
          <>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageResults.map((game, index) => (
                <Fragment key={game.slug}>
                  <GameCard
                    game={game}
                    stats={
                      browserData?.stats[game.slug] ??
                      initialStats[game.slug] ??
                      DEFAULT_GAME_STATS
                    }
                    index={index}
                  />
                  {currentPage === 1 && index === 5 && adSlots.homeInFeed ? (
                    <div className="sm:col-span-2 lg:col-span-3 xl:col-span-4">
                      <AdSlot
                        slot={adSlots.homeInFeed}
                        format="horizontal"
                        minHeight={250}
                      />
                    </div>
                  ) : null}
                </Fragment>
              ))}
            </div>

            {totalPages > 1 ? (
              <nav
                aria-label="分页"
                className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="上一页"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>
                {getPageItems(currentPage, totalPages).map((item, index) =>
                  item === "gap" ? (
                    <span
                      key={`gap-${index}`}
                      className="px-1 text-[12px] text-muted-foreground"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToPage(item)}
                      aria-current={item === currentPage ? "page" : undefined}
                      className={cn(
                        "inline-flex size-8 items-center justify-center rounded-full border text-[12px] font-medium tabular-nums transition-colors",
                        item === currentPage
                          ? "border-transparent brand-gradient text-white"
                          : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
                      )}
                    >
                      {item}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="下一页"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>
              </nav>
            ) : null}
          </>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-card/30 px-6 py-20 text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-xl border border-border bg-muted/50">
              <Search className="size-4 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-base font-semibold">没有找到匹配的游戏</h3>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-7 text-muted-foreground">
              试试更短的关键词，或清除筛选条件后再搜索。
            </p>
            <Button
              onClick={resetFilters}
              variant="outline"
              size="sm"
              className="mt-5 gap-1.5 rounded-full"
            >
              <RotateCcw className="size-3.5" />
              重置筛选
            </Button>

            <div className="mx-auto mt-8 max-w-sm border-t border-border/60 pt-5 text-left">
              <p className="text-[11.5px] font-medium text-muted-foreground">
                也可以先看看这些热门移植
              </p>
              <div className="mt-2 grid gap-1.5">
                {popularPicks.map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    className="group flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 transition-colors hover:border-brand/40"
                  >
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium transition-colors group-hover:text-brand">
                      {game.titleZh}
                    </span>
                    <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
                      {game.projectCount} 个项目
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
