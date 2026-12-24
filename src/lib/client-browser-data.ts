import rawRows from "./generated/browser-index.json";
import type { CardGame } from "@/lib/card-game";
import {
  categories,
  platforms,
  statuses,
  type CategoryId,
  type PlatformId,
  type StatusId,
} from "@/lib/ui-meta";
import type { GameConsole } from "@/lib/games";

type BrowserRow = [
  slug: string,
  titleZh: string,
  titleEn: string,
  series: string,
  year: number,
  console: GameConsole,
  category: CategoryId,
  status: StatusId,
  platforms: PlatformId[],
  stars: number,
  projectCount: number,
  cover: string,
  blurb: string,
  addedAt: string,
  extraTerms: string,
];

const genreLabels: Record<CategoryId, string> = {
  zelda: "动作冒险",
  mario: "平台动作",
  pokemon: "角色扮演",
  action: "动作冒险",
  rpg: "角色扮演",
  fighting: "格斗",
  "donkey-kong": "平台动作",
  racing: "竞速",
  rhythm: "音乐节奏",
  simulation: "生活模拟",
  sports: "体育",
  party: "派对",
};

const decoded = (rawRows as BrowserRow[]).map((row) => {
  const [
    slug,
    titleZh,
    titleEn,
    series,
    year,
    console,
    category,
    status,
    gamePlatforms,
    stars,
    projectCount,
    cover,
    blurb,
    addedAt,
    extraTerms,
  ] = row;

  const game: CardGame = {
    slug,
    titleZh,
    titleEn,
    series,
    genre: genreLabels[category],
    year,
    console,
    category,
    status,
    platforms: gamePlatforms,
    stars,
    blurb,
    cover,
    image: `/covers/${slug}.jpg`,
    projectCount,
    ...(addedAt ? { addedAt } : {}),
  };

  const haystack = [
    titleZh,
    titleEn,
    series,
    game.genre,
    String(year),
    extraTerms,
  ]
    .join(" ")
    .toLowerCase();

  return { game, haystack };
});

export const indexedGames: { game: CardGame; haystack: string }[] = decoded;
export const allCardGames: CardGame[] = decoded.map((entry) => entry.game);

export const platformCoverage = platforms.map((platform) => ({
  ...platform,
  count: allCardGames.filter((game) => game.platforms.includes(platform.id)).length,
}));

export const consoleCoverage = (() => {
  const counts = new Map<GameConsole, number>();
  for (const game of allCardGames) {
    counts.set(game.console, (counts.get(game.console) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count);
})();

export const genreCoverage = categories
  .map((category) => ({
    ...category,
    count: allCardGames.filter((game) => game.category === category.id).length,
  }))
  .filter((category) => category.count > 0);

export const statusCoverage: { id: StatusId; label: string; count: number }[] =
  (["playable", "beta", "experimental"] as StatusId[]).map((id) => ({
    id,
    label: statuses[id].label,
    count: allCardGames.filter((game) => game.status === id).length,
  }));

export const popularPicks: CardGame[] = [...allCardGames]
  .sort((a, b) => b.stars - a.stars)
  .slice(0, 3);
