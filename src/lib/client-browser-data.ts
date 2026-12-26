import rawData from "./generated/browser-index.json";
import type { CardGame } from "@/lib/card-game";
import type { CategoryId, PlatformId, StatusId } from "@/lib/ui-meta";
import type { GameConsole } from "@/lib/games";

type BrowserRow = [
  slug: string,
  titleZh: string,
  titleEn: string,
  series: string,
  year: number,
  consoleIdx: number,
  categoryIdx: number,
  statusIdx: number,
  platformsIdx: number,
  stars: number,
  projectCount: number,
  coverIdx: number,
  blurb: string,
  addedAt: string,
  extraTerms: string,
];

type BrowserIndexData = {
  consoles: string[];
  categories: string[];
  statuses: string[];
  covers: string[];
  platforms: string[][];
  rows: BrowserRow[];
};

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

const data = rawData as unknown as BrowserIndexData;
const consoles = data.consoles as GameConsole[];
const categories = data.categories as CategoryId[];
const statuses = data.statuses as StatusId[];
const platformLists = data.platforms as PlatformId[][];

const decoded = data.rows.map((row) => {
  const [
    slug,
    titleZh,
    titleEn,
    series,
    year,
    consoleIdx,
    categoryIdx,
    statusIdx,
    platformsIdx,
    stars,
    projectCount,
    coverIdx,
    blurb,
    addedAt,
    extraTerms,
  ] = row;
  const category = categories[categoryIdx];

  const game: CardGame = {
    slug,
    titleZh,
    titleEn,
    series,
    genre: genreLabels[category],
    year,
    console: consoles[consoleIdx],
    category,
    status: statuses[statusIdx],
    platforms: platformLists[platformsIdx],
    stars,
    blurb,
    cover: data.covers[coverIdx],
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
