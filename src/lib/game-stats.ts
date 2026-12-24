import rawGameStats from "./generated/game-stats.json";

export type GameStats = {
  playable: number;
  updatedAt: string | null;
  updatedDate: string | null;
};

export const gameStats: Record<string, GameStats> = Object.fromEntries(
  Object.entries(rawGameStats).map(([slug, tuple]) => {
    const [playable, updatedAt] = tuple as [number, string | null];
    return [
      slug,
      {
        playable,
        updatedAt,
        updatedDate: updatedAt ? updatedAt.slice(5).replace("-", "/") : null,
      },
    ];
  }),
);
