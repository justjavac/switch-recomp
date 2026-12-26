import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { games, featuredGame, newGames, type Game } from "../src/lib/games";
import { projects, compareProjects } from "../src/lib/projects";
import { projectUpdates } from "../src/lib/project-updates";
import { seriesList } from "../src/lib/series";
import { isGameIndexable, isSeriesIndexable } from "../src/lib/seo";
import { toCardGame } from "../src/lib/card-game";
import { getRecentUpdatesFor } from "../src/lib/updates";
import { categories, platforms } from "../src/lib/ui-meta";
import { siteConfig } from "../src/lib/site";

const PLATFORM_GAMES_LIMIT = 24;

const outDir = join(process.cwd(), "src/lib/generated");
const outFile = join(outDir, "browser-index.json");

function buildExtraTerms(game: Game): string {
  const baseHaystack = [
    game.titleZh,
    game.titleEn,
    game.series,
    game.genre,
    String(game.year),
  ]
    .join(" ")
    .toLowerCase();

  const candidates = new Set<string>();
  const pushWords = (raw: string) => {
    const normalized = raw
      .toLowerCase()
      .replace(/[（）()【】\[\]「」『』：:，,、]/g, " ");
    for (const part of normalized.split(/\s+/).filter(Boolean)) {
      candidates.add(part);
    }
  };

  for (const alias of game.aliases) pushWords(alias);
  for (const project of game.projects) {
    candidates.add(project.repo.toLowerCase());
    pushWords(project.titleZh);
  }

  const tokens = [...candidates].filter(
    (token) =>
      token.length > 0 &&
      !(token.length === 1 && /^\p{P}$/u.test(token)) &&
      !baseHaystack.includes(token),
  );
  tokens.sort((a, b) => b.length - a.length || a.localeCompare(b));

  const kept: string[] = [];
  for (const token of tokens) {
    if (kept.some((existing) => existing.includes(token))) continue;
    kept.push(token);
  }
  return kept.join(" ");
}

const consoles = [...new Set(games.map((game) => game.console))];
const categoryIds = [...new Set(games.map((game) => game.category))];
const statusIds = [...new Set(games.map((game) => game.status))];
const coverClasses = [...new Set(games.map((game) => game.cover))];
const platformLists: string[][] = [];
const platformListIndex = new Map<string, number>();
const consoleIndex = new Map(consoles.map((id, i) => [id, i]));
const categoryIndex = new Map(categoryIds.map((id, i) => [id, i]));
const statusIndex = new Map(statusIds.map((id, i) => [id, i]));
const coverIndex = new Map(coverClasses.map((value, i) => [value, i]));

const rows = games.map((game) => {
  const platformsKey = JSON.stringify(game.platforms);
  let platformsIdx = platformListIndex.get(platformsKey);
  if (platformsIdx === undefined) {
    platformsIdx = platformLists.length;
    platformLists.push(game.platforms);
    platformListIndex.set(platformsKey, platformsIdx);
  }
  return [
    game.slug,
    game.titleZh,
    game.titleEn,
    game.series,
    game.year,
    consoleIndex.get(game.console) ?? 0,
    categoryIndex.get(game.category) ?? 0,
    statusIndex.get(game.status) ?? 0,
    platformsIdx,
    game.stars,
    game.projects.length,
    coverIndex.get(game.cover) ?? 0,
    game.blurb,
    game.addedAt ?? "",
    buildExtraTerms(game),
  ];
});

const json = JSON.stringify({
  consoles,
  categories: categoryIds,
  statuses: statusIds,
  covers: coverClasses,
  platforms: platformLists,
  rows,
});
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, json);

console.log(`浏览器精简索引：${rows.length} 款游戏，${(Buffer.byteLength(json) / 1048576).toFixed(2)} MB`);

const gameStatsFull: Record<
  string,
  { playable: number; updatedAt: string | null; updatedDate: string | null }
> = {};
const gameStatsRaw: Record<string, [number, string | null]> = {};
for (const game of games) {
  const updatedAt =
    game.projects
      .map((project) => projectUpdates[project.repo])
      .filter((value): value is string => Boolean(value))
      .sort()
      .at(-1) ?? null;
  const playable = game.projects.filter(
    (project) => project.status === "playable" && !project.repoState,
  ).length;
  gameStatsRaw[game.slug] = [playable, updatedAt];
  gameStatsFull[game.slug] = {
    playable,
    updatedAt,
    updatedDate: updatedAt ? updatedAt.slice(5).replace("-", "/") : null,
  };
}
writeFileSync(join(outDir, "game-stats.json"), JSON.stringify(gameStatsRaw));

const activeProjects = projects.filter((project) => !project.repoState);
const activeProjectCount = activeProjects.length;
const activePlayableCount = projects.filter(
  (project) => project.status === "playable" && !project.repoState,
).length;
const cutoff30Days = new Date(
  Date.parse(`${siteConfig.updatedAt}T00:00:00Z`) - 30 * 24 * 60 * 60 * 1000,
)
  .toISOString()
  .slice(0, 10);
const pushedWithin30Days = activeProjects.filter((project) => {
  const date = projectUpdates[project.repo];
  return Boolean(date && date >= cutoff30Days);
}).length;

const articleStats = {
  gameCount: games.length,
  projectCount: projects.length,
  activeProjectCount,
  activePlayableCount,
  stateCounts: {
    archived: projects.filter((project) => project.repoState === "archived").length,
    missing: projects.filter((project) => project.repoState === "missing").length,
    unmaintained: projects.filter((project) => project.repoState === "unmaintained").length,
    outdated: projects.filter((project) => project.repoState === "outdated").length,
  },
  multiProjectGames: games.filter((game) => game.projects.length >= 2).length,
  cutoff30Days,
  pushedWithin30Days,
  pushedWithin30Pct: ((pushedWithin30Days * 100) / Math.max(1, activeProjectCount)).toFixed(1),
  playableActivePct: ((activePlayableCount * 100) / Math.max(1, activeProjectCount)).toFixed(1),
  osActiveCounts: Object.fromEntries(
    platforms.map((platform) => [
      platform.id,
      activeProjects.filter((project) => project.platforms.includes(platform.id)).length,
    ]),
  ),
};
writeFileSync(join(outDir, "article-stats.json"), JSON.stringify(articleStats));

const browserFilters = (() => {
  const counts = new Map<string, number>();
  for (const game of games) counts.set(game.console, (counts.get(game.console) ?? 0) + 1);
  const statusCounts = { playable: 0, beta: 0, experimental: 0 };
  for (const game of games) statusCounts[game.status] += 1;
  return {
    totalCount: games.length,
    consoleCounts: [...counts.entries()]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
    platformCounts: Object.fromEntries(
      platforms.map((platform) => [
        platform.id,
        games.filter((game) => game.platforms.includes(platform.id)).length,
      ]),
    ),
    categoryCounts: Object.fromEntries(
      categories.map((category) => [
        category.id,
        games.filter((game) => game.category === category.id).length,
      ]),
    ),
    statusCounts,
    playableGameCount: games.filter(
      (game) => (gameStatsFull[game.slug]?.playable ?? 0) > 0,
    ).length,
    popularPicks: [...games]
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 3)
      .map(toCardGame),
  };
})();
writeFileSync(join(outDir, "browser-filters.json"), JSON.stringify(browserFilters));

const seriesCardItems = seriesList.map((series) => ({
  slug: series.slug,
  name: series.name,
  description: series.description,
  gameCount: series.games.length,
  projectCount: series.projects.length,
  stars: series.stars,
  platforms: series.platforms,
  playableCount: series.playableCount,
}));
writeFileSync(join(outDir, "series-items.json"), JSON.stringify(seriesCardItems));

const pageSummaries = {
  home: {
    gameCount: games.length,
    projectCount: projects.length,
    playableProjectCount: games.reduce(
      (total, game) => total + (gameStatsFull[game.slug]?.playable ?? 0),
      0,
    ),
    seriesCount: seriesList.length,
    categoryTotals: categories
      .map((category) => ({
        id: category.id,
        count: games.filter((game) => game.category === category.id).length,
      }))
      .filter((item) => item.count > 0),
    platformTotals: platforms
      .map((platform) => ({
        id: platform.id,
        count: games.filter((game) => game.platforms.includes(platform.id)).length,
      }))
      .filter((item) => item.count > 0),
    featured: toCardGame(featuredGame),
    playableTop: games
      .map((game) => ({ game, playable: gameStatsFull[game.slug]?.playable ?? 0 }))
      .filter((item) => item.playable > 0)
      .sort((a, b) => b.playable - a.playable || b.game.stars - a.game.stars)
      .slice(0, 12)
      .map((item) => toCardGame(item.game)),
    projectTop: [...games]
      .sort((a, b) => b.projects.length - a.projects.length || b.stars - a.stars)
      .slice(0, 12)
      .map(toCardGame),
    newGames: newGames.map(toCardGame),
    newGameStats: Object.fromEntries(
      newGames.map((game) => [game.slug, gameStatsFull[game.slug]]),
    ),
    topSeries: [...seriesList]
      .filter((series) => series.games.length >= 2)
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 10)
      .map((series) => ({
        slug: series.slug,
        name: series.name,
        gameCount: series.games.length,
        projectCount: series.projects.length,
        stars: series.stars,
        leadImage: series.games[0]?.image,
        leadCover: series.games[0]?.cover,
      })),
    indexableGamesTop50: games.filter(isGameIndexable).slice(0, 50).map((game) => ({
      slug: game.slug,
      titleZh: game.titleZh,
    })),
  },
  series: {
    seriesCount: seriesList.length,
    totalGames: seriesList.reduce((total, series) => total + series.games.length, 0),
    totalProjects: seriesList.reduce((total, series) => total + series.projects.length, 0),
    totalPlayable: seriesList.reduce((total, series) => total + series.playableCount, 0),
    indexableSeries: seriesList.filter(isSeriesIndexable).map((series) => ({
      slug: series.slug,
      name: series.name,
    })),
    firstPageItems: [...seriesCardItems]
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 36),
  },
  platformsIndex: {
    playableCount: projects.filter((project) => project.status === "playable").length,
    gameCount: games.length,
    projectCount: projects.length,
    byId: Object.fromEntries(
      platforms.map((platform) => {
        const platformGames = games.filter((game) =>
          game.platforms.includes(platform.id),
        );
        const platformProjects = projects.filter((project) =>
          project.platforms.includes(platform.id),
        );
        return [
          platform.id,
          {
            gameCount: platformGames.length,
            projectCount: platformProjects.length,
            topGames: platformGames
              .slice(0, 8)
              .map((game) => ({ slug: game.slug, titleZh: game.titleZh })),
          },
        ];
      }),
    ),
  },
  platformsDetail: Object.fromEntries(
    platforms.map((platform) => {
      const platformGamesUnsorted = games.filter((game) =>
        game.platforms.includes(platform.id),
      );
      const platformGames = games
        .filter((game) => game.platforms.includes(platform.id))
        .sort((a, b) => b.stars - a.stars);
      const platformProjects = projects
        .filter((project) => project.platforms.includes(platform.id))
        .sort(compareProjects);
      const playableCount = platformProjects.filter(
        (project) => project.status === "playable",
      ).length;
      const stars = platformGames.reduce((total, game) => total + game.stars, 0);
      const topGame = platformGamesUnsorted[0] ?? games[0];
      const series = seriesList
        .map((item) => ({
          series: item,
          count: item.games.filter((game) =>
            game.platforms.includes(platform.id),
          ).length,
        }))
        .filter((item) => item.count > 0)
        .sort(
          (a, b) =>
            b.count - a.count || b.series.stars - a.series.stars,
        )
        .slice(0, 8)
        .map((item) => ({
          series: { slug: item.series.slug, name: item.series.name },
          count: item.count,
        }));
      const updates = getRecentUpdatesFor(platformProjects, 4).map((update) => ({
        game: {
          slug: update.game.slug,
          titleZh: update.game.titleZh,
          series: update.game.series,
          year: update.game.year,
          image: update.game.image,
          platforms: update.game.platforms,
          cover: update.game.cover,
        },
        project: {
          id: update.project.id,
          host: update.project.host,
          repo: update.project.repo,
          titleZh: update.project.titleZh,
          status: update.project.status,
        },
        updatedAt: update.updatedAt,
      }));
      return [
        platform.id,
        {
          gameCount: platformGames.length,
          projectCount: platformProjects.length,
          playableCount,
          stars,
          topGame: { image: topGame.image, titleZh: topGame.titleZh },
          visibleGames: platformGames.slice(0, PLATFORM_GAMES_LIMIT).map(toCardGame),
          series,
          updates,
        },
      ];
    }),
  ),
  gamesFirstPage: [...games]
    .sort((a, b) => b.stars - a.stars)
    .slice(0, PLATFORM_GAMES_LIMIT)
    .map(toCardGame),
};

const pageSummariesJson = JSON.stringify(pageSummaries);
writeFileSync(join(outDir, "page-summaries.json"), pageSummariesJson);

console.log(
  `预计算统计索引：game-stats ${(Buffer.byteLength(JSON.stringify(gameStatsRaw)) / 1024).toFixed(1)} KB，article-stats ${Buffer.byteLength(JSON.stringify(articleStats))} B，page-summaries ${(Buffer.byteLength(pageSummariesJson) / 1024).toFixed(1)} KB`,
);
