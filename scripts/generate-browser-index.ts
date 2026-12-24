import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { games } from "../src/lib/games";

const outDir = join(process.cwd(), "src/lib/generated");
const outFile = join(outDir, "browser-index.json");

const rows = games.map((game) => [
  game.slug,
  game.titleZh,
  game.titleEn,
  game.series,
  game.year,
  game.console,
  game.category,
  game.status,
  game.platforms,
  game.stars,
  game.projects.length,
  game.cover,
  game.blurb,
  game.addedAt ?? "",
  [...game.aliases, ...game.projects.map((p) => p.titleZh), ...game.projects.map((p) => p.repo)]
    .join(" ")
    .toLowerCase(),
]);

const json = JSON.stringify(rows);
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, json);

console.log(`浏览器精简索引：${rows.length} 款游戏，${(Buffer.byteLength(json) / 1048576).toFixed(2)} MB`);
