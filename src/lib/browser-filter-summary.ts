import raw from "./generated/browser-filters.json";
import type { CategoryId, PlatformId, StatusId } from "./ui-meta";
import type { GameConsole } from "./games";
import type { CardGame } from "./card-game";

export type BrowserFilterSummary = {
  totalCount: number;
  consoleCounts: { id: GameConsole; count: number }[];
  platformCounts: Record<PlatformId, number>;
  categoryCounts: Record<CategoryId, number>;
  statusCounts: Record<StatusId, number>;
  playableGameCount: number;
  popularPicks: CardGame[];
};

export const browserFilterSummary = raw as BrowserFilterSummary;
