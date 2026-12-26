import raw from "./generated/page-summaries.json";
import type { CardGame } from "./card-game";
import type { GameStats } from "./game-stats";
import type { TopSeriesItem } from "@/components/directory";
import type { SeriesCardItem } from "@/components/series-browser";
import type { ProjectUpdateRowData } from "@/components/project-update-row";
import type { CategoryId, PlatformId } from "./ui-meta";

type HomeSummary = {
  gameCount: number;
  projectCount: number;
  playableProjectCount: number;
  seriesCount: number;
  categoryTotals: { id: CategoryId; count: number }[];
  platformTotals: { id: PlatformId; count: number }[];
  featured: CardGame;
  playableTop: CardGame[];
  projectTop: CardGame[];
  newGames: CardGame[];
  newGameStats: Record<string, GameStats>;
  topSeries: TopSeriesItem[];
  indexableGamesTop50: { slug: string; titleZh: string }[];
};

type SeriesSummary = {
  seriesCount: number;
  totalGames: number;
  totalProjects: number;
  totalPlayable: number;
  indexableSeries: { slug: string; name: string }[];
  firstPageItems: SeriesCardItem[];
};

type PlatformsIndexSummary = {
  playableCount: number;
  gameCount: number;
  projectCount: number;
  byId: Record<
    string,
    {
      gameCount: number;
      projectCount: number;
      topGames: { slug: string; titleZh: string }[];
    }
  >;
};

export type PlatformDetailSummary = {
  gameCount: number;
  projectCount: number;
  playableCount: number;
  stars: number;
  topGame: { image: string; titleZh: string };
  visibleGames: CardGame[];
  series: { series: { slug: string; name: string }; count: number }[];
  updates: ProjectUpdateRowData[];
};

type PageSummaries = {
  home: HomeSummary;
  series: SeriesSummary;
  platformsIndex: PlatformsIndexSummary;
  platformsDetail: Record<string, PlatformDetailSummary>;
  gamesFirstPage: CardGame[];
};

const data = raw as unknown as PageSummaries;

export const homeSummary = data.home;
export const seriesSummary = data.series;
export const platformsIndexSummary = data.platformsIndex;
export const platformsDetailSummary = data.platformsDetail;
export const gamesFirstPage = data.gamesFirstPage;
