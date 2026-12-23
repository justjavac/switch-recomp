import type { Game } from "./games";
import { getGameGuide } from "./guides";
import { projectUpdates } from "./project-updates";
import type { Series } from "./series";
import { siteConfig } from "./site";

export function isGameIndexable(game: Game): boolean {
  if (getGameGuide(game.slug)) return true;
  const activeCount = game.projects.filter((project) => !project.repoState).length;
  return game.projects.length >= 2 && activeCount >= 1;
}

export function isSeriesIndexable(series: Series): boolean {
  return series.games.length >= 2;
}

export function getGameLatestPush(game: Game): string {
  return (
    game.projects
      .map((project) => projectUpdates[project.repo])
      .filter((date): date is string => typeof date === "string" && date.length >= 10)
      .sort()
      .at(-1) ?? siteConfig.updatedAt
  );
}

export function getSeriesLatestPush(series: Series): string {
  const dates = series.projects
    .map((project) => projectUpdates[project.repo])
    .filter((date): date is string => typeof date === "string" && date.length >= 10)
    .sort();
  return dates.at(-1) ?? siteConfig.updatedAt;
}
