import type { Metadata } from "next";
import Link from "@/components/app-link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Star, Wrench } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { GameArt } from "@/components/game-art";
import { GameRail } from "@/components/game-rail";
import {
  FavoriteButton,
  RecordRecentView,
  ShareButton,
} from "@/components/game-actions";
import { GameReviews } from "@/components/game-reviews";
import { InPageNav } from "@/components/in-page-nav";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/project-card";
import { games, getGame } from "@/lib/games";
import { getGameGuide } from "@/lib/guides";
import { adSlots } from "@/lib/ads";
import { projectNotes } from "@/lib/comparisons";
import {
  compareProjects,
  formatStars,
  platforms,
  repoStates,
  repoUrl,
  statuses,
} from "@/lib/projects";
import { getGameReviews, summarizeReviews } from "@/lib/reviews";
import { getSeriesSlug } from "@/lib/series";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const revalidate = 86400;

type GamePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);

  if (!game) {
    return { title: "游戏未找到" };
  }

  const platformLabels = game.platforms
    .map((id) => platforms.find((platform) => platform.id === id)?.label)
    .filter(Boolean)
    .join("、");

  return {
    title: game.titleZh,
    description: `${game.titleZh}（${game.titleEn}）：${game.blurb} 收录 ${game.projects.length} 个社区重编译项目，覆盖 ${platformLabels}。`,
    keywords: [
      game.titleZh,
      game.titleEn,
      game.series,
      game.console,
      game.genre,
      "Switch 重编译",
      "Switch 移植",
      "PC 移植",
      "原生移植",
      ...game.platforms.map(
        (id) =>
          platforms.find((platform) => platform.id === id)?.label ?? id,
      ),
    ],
    alternates: {
      canonical: `/games/${game.slug}`,
    },
    openGraph: {
      title: `${game.titleZh} · ${siteConfig.name}`,
      description: `${game.blurb} 收录 ${game.projects.length} 个社区重编译项目。`,
      url: `/games/${game.slug}`,
      type: "website",
      locale: "zh_CN",
      images: [
        {
          url: game.image,
          width: 1024,
          height: 576,
          alt: `${game.titleZh} 游戏封面`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${game.titleZh} · ${siteConfig.name}`,
      description: `${game.blurb} 收录 ${game.projects.length} 个社区重编译项目。`,
      images: [game.image],
    },
  };
}

export default async function GamePage({ params }: GamePageProps) {
  const { slug } = await params;
  const game = getGame(slug);

  if (!game) {
    notFound();
  }

  const status = statuses[game.status];
  const seriesSlug = getSeriesSlug(game.series);
  const reviews = getGameReviews(game.slug);
  const reviewSummary = summarizeReviews(reviews);
  const sortedProjects = [...game.projects].sort(compareProjects);
  const statusOrder = { playable: 0, beta: 1, experimental: 2 } as const;
  const activeProjects = game.projects.filter((project) => !project.repoState);
  const recommended = [...(activeProjects.length ? activeProjects : game.projects)].sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] || b.stars - a.stars,
  )[0];
  const playableCount = game.projects.filter(
    (project) => project.status === "playable",
  ).length;
  const betaCount = game.projects.filter(
    (project) => project.status === "beta",
  ).length;
  const experimentalCount = game.projects.length - playableCount - betaCount;
  const statusSummary = [
    playableCount ? `${playableCount} 个可玩` : null,
    betaCount ? `${betaCount} 个测试版` : null,
    experimentalCount ? `${experimentalCount} 个实验性` : null,
  ]
    .filter(Boolean)
    .join("、");
  const platformLabels = game.platforms
    .map((id) => platforms.find((platform) => platform.id === id)?.label)
    .filter(Boolean)
    .join("、");
  const recommendedPlatforms = recommended.platforms
    .map((id) => platforms.find((platform) => platform.id === id)?.label)
    .filter(Boolean)
    .join(" / ");
  const recommendedStatus = statuses[recommended.status].label;
  const summaryHeadline =
    playableCount > 0
      ? `《${game.titleZh}》已有 ${playableCount} 个可玩项目，覆盖 ${platformLabels}。`
      : `《${game.titleZh}》目前有 ${game.projects.length} 个社区项目，尚未标注为完全可玩。`;

  const otherGames = games.filter((item) => item.slug !== game.slug);
  const sameSeriesGames = otherGames
    .filter((item) => item.series === game.series)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 12);
  const seriesSlugs = new Set(sameSeriesGames.map((item) => item.slug));
  const sameCategoryGames = otherGames
    .filter(
      (item) => item.category === game.category && !seriesSlugs.has(item.slug),
    )
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 12);
  const pickedSlugs = new Set([
    ...seriesSlugs,
    ...sameCategoryGames.map((item) => item.slug),
  ]);
  const sameConsoleGames = otherGames
    .filter(
      (item) => item.console === game.console && !pickedSlugs.has(item.slug),
    )
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 12);


  const guide = getGameGuide(game.slug);

  const videoGameLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.titleZh,
    alternateName: game.titleEn,
    url: `${siteConfig.url}/games/${game.slug}`,
    image: `${siteConfig.url}${game.image}`,
    description: game.blurb,
    genre: game.genre,
    gamePlatform: game.console,
    datePublished: String(game.year),
    inLanguage: "zh-CN",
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
      ...(seriesSlug
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: `${game.series}系列`,
              item: `${siteConfig.url}/series/${seriesSlug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: seriesSlug ? 3 : 2,
        name: game.titleZh,
        item: `${siteConfig.url}/games/${game.slug}`,
      },
    ],
  };

  const projectsLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${game.titleZh} 的移植项目`,
    numberOfItems: sortedProjects.length,
    itemListElement: sortedProjects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${project.titleZh}（${project.repo}）`,
      url: repoUrl(project),
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-32 sm:px-6 lg:pb-20">
      <RecordRecentView slug={game.slug} />
      <JsonLd data={[videoGameLd, breadcrumbLd, projectsLd]} />
      <nav aria-label="面包屑" className="text-[12px] leading-6 text-muted-foreground">
        <Link href="/games" className="transition-colors hover:text-foreground">
          游戏库
        </Link>
        <span className="mx-2 text-border">/</span>
        {seriesSlug ? (
          <Link
            href={`/series/${seriesSlug}`}
            className="transition-colors hover:text-foreground"
          >
            {game.series}
          </Link>
        ) : (
          <span>{game.series}</span>
        )}
        <span className="mx-2 text-border">/</span>
        <span className="text-foreground">{game.titleZh}</span>
      </nav>

      <InPageNav
        items={[
          { href: "#projects", label: "可用项目" },
          ...(reviews.length > 0
            ? [{ href: "#reviews", label: "AI 口碑" }]
            : []),
          ...(guide ? [{ href: "#guide", label: "上手须知" }] : []),
        ]}
      />

      <section className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,44%)]">
          <div className="flex flex-col p-5 sm:p-6">
            <h1 className="text-[26px] leading-tight font-bold tracking-tight sm:text-3xl">
              {game.titleZh}
            </h1>
            <p className="mt-1.5 truncate text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              {game.titleEn}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className={cn("size-1.5 rounded-full", status.dot)} />
                {status.label}
              </span>
              <span aria-hidden className="h-3 w-px bg-border" />
              <span>{game.year}</span>
              {game.console !== "Nintendo Switch" ? (
                <span>{game.console}</span>
              ) : null}
              <span>{game.genre}</span>
              <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                <Star className="size-3 fill-amber-400 text-amber-400" />
                {formatStars(game.stars)}
              </span>
            </div>

            <p className="mt-3 text-[13px] leading-6 text-muted-foreground">
              {game.blurb}
            </p>

            <div className="mt-4 rounded-xl border border-brand/20 bg-gradient-to-br from-brand/[0.07] via-background/60 to-background/40 p-3">
              <h2 className="text-[11px] font-semibold text-brand">快速结论</h2>
              <p className="mt-1.5 text-[13px] leading-6 font-semibold">
                {summaryHeadline}
              </p>
              <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                推荐先看{" "}
                <a
                  href={repoUrl(recommended)}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="font-medium text-brand underline-offset-2 hover:underline"
                >
                  {recommended.titleZh}
                </a>
                {` · ${formatStars(recommended.stars)} Star · ${recommendedStatus} · ${recommendedPlatforms}`}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {game.platforms.map((platformId) => {
                const platform = platforms.find(
                  (item) => item.id === platformId,
                );
                if (!platform) return null;
                const PlatformIcon = platform.icon;
                return (
                  <Link
                    key={platformId}
                    href={`/platforms/${platform.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-2 py-0.5 text-[11px] text-foreground outline-none transition-colors hover:border-brand/40 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    <PlatformIcon className="size-3 text-muted-foreground" />
                    {platform.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={repoUrl(recommended)}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg brand-gradient px-4 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-12px_var(--brand)] outline-none transition-transform duration-150 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                前往推荐项目
                <ArrowUpRight className="size-3.5" />
              </a>
              {game.projects.length > 1 ? (
                <a
                  href="#projects"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-[12.5px] font-semibold text-foreground outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  全部 {game.projects.length} 个项目
                </a>
              ) : null}
              <div className="ml-auto flex items-center gap-2">
                <ShareButton
                  title={`${game.titleZh} · ${siteConfig.name}`}
                  url={`${siteConfig.url}/games/${game.slug}`}
                />
                <FavoriteButton slug={game.slug} />
              </div>
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full border-t border-border lg:aspect-auto lg:min-h-[360px] lg:border-t-0 lg:border-l">
            <GameArt
              game={game}
              preload
              className="absolute inset-0"
              sizes="(max-width: 1023px) 100vw, 480px"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="projects-heading" className="mt-8">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-border pt-8">
          <h2
            id="projects-heading"
            className="text-[22px] font-bold tracking-tight sm:text-[24px]"
          >
            可用移植项目
          </h2>
          <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-normal text-muted-foreground tabular-nums">
            {game.projects.length}
          </span>
          <span className="ml-auto text-[11.5px] text-muted-foreground">
            {statusSummary || "暂无状态数据"} · 按 Star 排序
          </span>
        </div>

        {sortedProjects.length >= 4 ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card/60">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 px-4 py-3">
              <h3 className="text-[13px] font-semibold">项目对比</h3>
              <p className="text-[11.5px] text-muted-foreground">
                按平台与成熟度选择
              </p>
            </div>
            <ul className="divide-y divide-border/50 sm:hidden">
              {sortedProjects.map((project) => (
                <li
                  key={project.id}
                  className={cn(
                    "px-4 py-3",
                    project.id === recommended.id && "bg-brand/[0.04]",
                    project.repoState && "opacity-55 saturate-0",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <a
                        href={repoUrl(project)}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="min-w-0 text-[13px] leading-5 font-semibold transition-colors hover:text-brand"
                      >
                        {project.titleZh}
                      </a>
                      {project.id === recommended.id ? (
                        <span className="shrink-0 rounded-full bg-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-brand">
                          推荐
                        </span>
                      ) : null}
                      {project.repoState ? (
                        <span className="shrink-0 rounded-full border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {repoStates[project.repoState].label}
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {formatStars(project.stars)} Star
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className={`size-1.5 rounded-full ${statuses[project.status].dot}`}
                      />
                      {statuses[project.status].label}
                    </span>
                    <span className="text-border">·</span>
                    <span>
                      {project.platforms
                        .map(
                          (id) =>
                            platforms.find((item) => item.id === id)?.short ??
                            id,
                        )
                        .join(" / ")}
                    </span>
                  </div>
                  {projectNotes[project.id] ? (
                    <p className="mt-1.5 text-[11.5px] leading-5 text-muted-foreground">
                      {projectNotes[project.id]}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[520px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="text-[11px] text-muted-foreground">
                    <th className="px-4 py-2 font-medium">项目</th>
                    <th className="px-3 py-2 font-medium">平台</th>
                    <th className="px-3 py-2 font-medium">状态</th>
                    <th className="px-3 py-2 text-right font-medium">Stars</th>
                    <th className="hidden px-4 py-2 font-medium lg:table-cell">适合</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProjects.map((project) => (
                    <tr
                      key={project.id}
                      className={cn(
                        "border-t border-border/50",
                        project.id === recommended.id && "bg-brand/[0.04]",
                        project.repoState && "opacity-55 saturate-0",
                      )}
                    >
                      <td className="px-4 py-2.5 font-medium">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={repoUrl(project)}
                            target="_blank"
                            rel="nofollow noopener noreferrer"
                            className="transition-colors hover:text-brand"
                          >
                            {project.titleZh}
                          </a>
                          {project.id === recommended.id ? (
                            <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-brand">
                              推荐
                            </span>
                          ) : null}
                          {project.repoState ? (
                            <span
                              title={repoStates[project.repoState].hint}
                              className="rounded-full border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                            >
                              {repoStates[project.repoState].label}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {project.platforms
                          .map(
                            (id) =>
                              platforms.find((item) => item.id === id)?.short ??
                              id,
                          )
                          .join(" / ")}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span
                            className={`size-1.5 rounded-full ${statuses[project.status].dot}`}
                          />
                          {statuses[project.status].label}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-muted-foreground tabular-nums">
                        {formatStars(project.stars)}
                      </td>
                      <td className="hidden px-4 py-2.5 text-muted-foreground lg:table-cell">
                        {projectNotes[project.id] ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "mt-4 grid grid-cols-1 gap-3.5",
              sortedProjects.length > 1 && "sm:grid-cols-2",
            )}
          >
            {sortedProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}

        {adSlots.gameInArticle ? (
          <div className="mt-4">
            <AdSlot
              slot={adSlots.gameInArticle}
              format="horizontal"
              minHeight={250}
            />
          </div>
        ) : null}
      </section>

      <GameReviews reviews={reviews} summary={reviewSummary} />

      {guide ? (
        <section
          id="guide"
          aria-labelledby="guide-heading"
          className="mt-8 scroll-mt-24 border-t border-border pt-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="guide-heading"
                className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight sm:text-[24px]"
              >
                上手须知
                <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-normal text-muted-foreground">
                  安装前必读
                </span>
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-6 text-muted-foreground">
                开始前准备与常见配置建议，减少首次运行的踩坑。
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3.5 lg:grid-cols-[1.05fr_1fr]">
            <div className="rounded-2xl border border-border bg-card p-4">
              <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                <Wrench className="size-3.5 text-brand" />
                开始前准备
              </h3>
              <ul className="mt-3 space-y-2">
                {guide.prerequisites.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-[12.5px] leading-5 text-muted-foreground"
                  >
                    <Check className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              {guide.tips.map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-xl border border-border bg-card p-3.5"
                >
                  <h3 className="text-[12.5px] font-semibold">{tip.title}</h3>
                  <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
            本站不提供游戏文件或密钥，请自备正版并从自己的卡带 / 数字版中提取。
          </p>
        </section>
      ) : null}

      <section
        aria-labelledby="related-heading"
        className="mt-8 space-y-7 border-t border-border pt-7"
      >
        <div>
          <h2
            id="related-heading"
            className="text-[22px] font-bold tracking-tight sm:text-[24px]"
          >
            继续探索
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
            按系列、类型与主机三个维度，找到下一个想玩的移植。
          </p>
        </div>

        <GameRail
          id="rail-same-series"
          title={`《${game.series}》系列`}
          hint={`同系列共 ${sameSeriesGames.length} 款作品`}
          href={seriesSlug ? `/series/${seriesSlug}` : "/series"}
          moreLabel="查看系列"
          games={sameSeriesGames}
        />

        <GameRail
          id="rail-same-genre"
          title={`同类型：${game.genre}`}
          hint="按热度排序，含跨系列作品"
          href={`/games?genre=${game.category}`}
          moreLabel="按类型浏览"
          games={sameCategoryGames}
        />

        <GameRail
          id="rail-same-console"
          title="同主机作品"
          hint={`同样来自 ${game.console}`}
          href={`/games?console=${encodeURIComponent(game.console)}`}
          moreLabel="按主机浏览"
          games={sameConsoleGames}
        />
      </section>

      <Link
        href="/games"
        className="mt-8 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        返回游戏库
      </Link>

      <div
        aria-label="项目快捷操作"
        data-mobile-cta
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md xl:hidden"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2">
          <a
            href={repoUrl(recommended)}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl brand-gradient px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_var(--brand)] outline-none transition-transform duration-150 active:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            前往推荐项目
            <ArrowUpRight className="size-3.5" />
          </a>
          {game.projects.length > 1 ? (
            <a
              href="#projects"
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              全部 {game.projects.length} 个项目
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
