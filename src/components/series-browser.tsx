"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/app-link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatStars, platforms, type PlatformId } from "@/lib/ui-meta";
import { cn } from "@/lib/utils";

export type SeriesCardItem = {
  slug: string;
  name: string;
  description: string;
  gameCount: number;
  projectCount: number;
  stars: number;
  platforms: PlatformId[];
  playableCount: number;
};

type SortMode = "stars" | "games" | "playable";

const PAGE_SIZE = 36;

const sortOptions: { id: SortMode; label: string }[] = [
  { id: "stars", label: "热度优先" },
  { id: "games", label: "游戏最多" },
  { id: "playable", label: "可玩最多" },
];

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

export function SeriesBrowser({
  initialItems,
  totalCount,
}: {
  initialItems: SeriesCardItem[];
  totalCount: number;
}) {
  const [allItems, setAllItems] = useState<SeriesCardItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<"all" | PlatformId>("all");
  const [sort, setSort] = useState<SortMode>("stars");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    import("@/lib/generated/series-items.json")
      .then((mod) => {
        if (!cancelled) {
          setAllItems(mod.default as unknown as SeriesCardItem[]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const indexed = useMemo(
    () =>
      (allItems ?? []).map((item) => ({
        item,
        haystack: `${item.name} ${item.slug} ${item.description}`.toLowerCase(),
      })),
    [allItems],
  );

  const filtered = useMemo(() => {
    if (!allItems) return [];
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return indexed
      .filter(({ item, haystack }) => {
        if (platform !== "all" && !item.platforms.includes(platform)) return false;
        return terms.every((term) => haystack.includes(term));
      })
      .map(({ item }) => item)
      .sort((a, b) => {
        if (sort === "games") return b.gameCount - a.gameCount || b.stars - a.stars;
        if (sort === "playable") return b.playableCount - a.playableCount || b.stars - a.stars;
        return b.stars - a.stars;
      });
  }, [allItems, indexed, query, platform, sort]);

  const previewItems = useMemo(() => {
    if (allItems) return [];
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return initialItems
      .filter(
        (item) =>
          (platform === "all" || item.platforms.includes(platform)) &&
          terms.every((term) =>
            `${item.name} ${item.slug} ${item.description}`
              .toLowerCase()
              .includes(term),
          ),
      )
      .sort((a, b) => {
        if (sort === "games") return b.gameCount - a.gameCount || b.stars - a.stars;
        if (sort === "playable") return b.playableCount - a.playableCount || b.stars - a.stars;
        return b.stars - a.stars;
      });
  }, [allItems, initialItems, query, platform, sort]);

  const filteredCount = allItems ? filtered.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = allItems
    ? filtered.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      )
    : currentPage === 1
      ? previewItems
      : [];

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            aria-label="搜索系列"
            placeholder="搜索系列名称、简介或拼音 slug…"
            className="h-10 rounded-xl bg-card pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {sortOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setSort(option.id);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                sort === option.id
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-card/70 text-muted-foreground hover:border-brand/40 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setPlatform("all");
            setPage(1);
          }}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
            platform === "all"
              ? "border-brand/40 bg-brand/10 text-brand"
              : "border-border bg-card/70 text-muted-foreground hover:text-foreground",
          )}
        >
          全部平台
        </button>
        {platforms.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setPlatform(item.id);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
              platform === item.id
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-border bg-card/70 text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto text-[12px] text-muted-foreground tabular-nums">
          共 {filteredCount} 个系列
        </span>
      </div>

      {pageItems.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-border bg-card/60 px-6 py-12 text-center text-[14px] text-muted-foreground">
          没有找到匹配的系列，换个关键词试试。
        </p>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((series) => (
            <Link
              key={series.slug}
              href={`/series/${series.slug}`}
              prefetch={false}
              aria-label={`${series.name}系列，${series.gameCount} 款游戏`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card outline-none transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-[18px] font-bold tracking-tight">
                      {series.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[12px] leading-5 text-muted-foreground">
                      {series.description}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" />
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {series.gameCount} 款游戏
                  </span>
                  <span>{series.projectCount} 个项目</span>
                  <span>{formatStars(series.stars)} Star</span>
                </div>

                <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="truncate">
                    {series.platforms
                      .map(
                        (platformId) =>
                          platforms.find((item) => item.id === platformId)?.short ??
                          platformId,
                      )
                      .join(" / ")}
                  </span>
                  <span className="ml-auto shrink-0 text-[10.5px]">
                    {series.playableCount} 个可玩
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
            aria-label="上一页"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          {getPageItems(currentPage, totalPages).map((item, index) =>
            item === "gap" ? (
              <span
                key={`gap-${index}`}
                className="px-1 text-[13px] text-muted-foreground"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-lg border text-[13px] font-medium tabular-nums transition-colors",
                  item === currentPage
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
            aria-label="下一页"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
