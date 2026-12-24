import type { Game, GameConsole } from "@/lib/games";
import type { CategoryId, PlatformId, StatusId } from "@/lib/ui-meta";

export type CardGame = {
  slug: string;
  titleZh: string;
  titleEn: string;
  series: string;
  genre: string;
  year: number;
  console: GameConsole;
  category: CategoryId;
  status: StatusId;
  platforms: PlatformId[];
  stars: number;
  blurb: string;
  cover: string;
  image: string;
  projectCount: number;
  addedAt?: string;
};

export function toCardGame(game: Game): CardGame {
  return {
    slug: game.slug,
    titleZh: game.titleZh,
    titleEn: game.titleEn,
    series: game.series,
    genre: game.genre,
    year: game.year,
    console: game.console,
    category: game.category,
    status: game.status,
    platforms: game.platforms,
    stars: game.stars,
    blurb: game.blurb,
    cover: game.cover,
    image: game.image,
    projectCount: game.projects.length,
    addedAt: game.addedAt,
  };
}

export function coverClassOf(game: { cover: string }) {
  return `bg-gradient-to-br ${game.cover}`;
}
