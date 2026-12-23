import { games } from "@/lib/games";
import { projectUpdates } from "@/lib/project-updates";

export type GameStats = {
  playable: number;
  updatedAt: string | null;
  updatedDate: string | null;
};

export const gameStats: Record<string, GameStats> = Object.fromEntries(
  games.map((game) => {
    const updatedAt =
      game.projects
        .map((project) => projectUpdates[project.repo])
        .filter((value): value is string => Boolean(value))
        .sort()
        .at(-1) ?? null;

    return [
      game.slug,
      {
        playable: game.projects.filter(
          (project) => project.status === "playable" && !project.repoState,
        ).length,
        updatedAt,
        updatedDate: updatedAt ? updatedAt.slice(5).replace("-", "/") : null,
      },
    ];
  }),
);
