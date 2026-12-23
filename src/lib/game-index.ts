import { games, type GameConsole } from "@/lib/games";
import {
  categories,
  platforms,
  statuses,
  type StatusId,
} from "@/lib/projects";

export type SortId = "stars" | "updated" | "playable" | "projects";

export const PAGE_SIZE = 24;

export const sortOptions: { id: SortId; label: string }[] = [
  { id: "stars", label: "热度" },
  { id: "updated", label: "最近更新" },
  { id: "playable", label: "可玩优先" },
  { id: "projects", label: "项目数" },
];

export function shortConsole(console: GameConsole) {
  return console
    .replace("Nintendo Switch / Nintendo Switch 2", "Switch / Switch 2")
    .replace("Nintendo Switch 2", "Switch 2")
    .replace("Nintendo Switch", "Switch")
    .replace("Nintendo 64", "N64")
    .replace("Nintendo GameCube", "GameCube")
    .replace("Nintendo Wii U", "Wii U")
    .replace("Nintendo Wii", "Wii")
    .replace("Nintendo 3DS", "3DS")
    .replace("Nintendo DS", "NDS")
    .replace("Game Boy Advance", "GBA")
    .replace("PlayStation Portable", "PSP")
    .replace("PlayStation 4", "PS4")
    .replace("PlayStation 3", "PS3")
    .replace("PlayStation 2", "PS2")
    .replace("PlayStation", "PS1")
    .replace("Sega Saturn", "Saturn");
}

export const platformCoverage = platforms.map((platform) => ({
  ...platform,
  count: games.filter((game) => game.platforms.includes(platform.id)).length,
}));

export const consoleCoverage = (() => {
  const counts = new Map<GameConsole, number>();
  for (const game of games) {
    counts.set(game.console, (counts.get(game.console) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count);
})();

export const genreCoverage = categories
  .map((category) => ({
    ...category,
    count: games.filter((game) => game.category === category.id).length,
  }))
  .filter((category) => category.count > 0);

export const statusCoverage: { id: StatusId; label: string; count: number }[] =
  (["playable", "beta", "experimental"] as StatusId[]).map((id) => ({
    id,
    label: statuses[id].label,
    count: games.filter((game) => game.status === id).length,
  }));

export const indexedGames = games.map((game) => ({
  game,
  haystack: [
    game.titleZh,
    game.titleEn,
    game.series,
    game.genre,
    String(game.year),
    ...game.aliases,
    ...game.projects.flatMap((project) => [
      project.titleZh,
      project.repo,
      project.description,
    ]),
  ]
    .join(" ")
    .toLowerCase(),
}));
