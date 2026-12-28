import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { compareProjects, projects, type Project } from "../src/lib/projects";
import { games } from "../src/lib/games";
import { projectUpdates } from "../src/lib/project-updates";
import { categories, platforms } from "../src/lib/ui-meta";
import { siteConfig } from "../src/lib/site";

const ROOT = process.cwd();
const PUBLIC_OUT_FILE = join(ROOT, "public", "desktop", "catalog.json");
const DESKTOP_DATA_GEN_FILE = join(ROOT, "desktop", "data_gen.mbt");
const WRITE_DESKTOP_SNAPSHOT = process.argv
  .slice(2)
  .includes("--write-desktop-snapshot");

const uniqueProjectsByRepo = new Map<string, Project>();
for (const project of projects) {
  if (!project.repo || uniqueProjectsByRepo.has(project.repo)) continue;
  uniqueProjectsByRepo.set(project.repo, project);
}

const uniqueProjects = [...uniqueProjectsByRepo.values()].sort(
  (a, b) => b.stars - a.stars || (a.repo < b.repo ? -1 : a.repo > b.repo ? 1 : 0),
);

const categoryCounts = new Map<string, number>();
for (const game of games) {
  categoryCounts.set(game.category, (categoryCounts.get(game.category) ?? 0) + 1);
}

function latestGameUpdate(repoList: string[]): string {
  let best = "";
  for (const repo of repoList) {
    const date = projectUpdates[repo] ?? "";
    if (date > best) best = date;
  }
  return best;
}

const gameItems = games.map((game) => {
  const repos: string[] = [];
  const seenRepos = new Set<string>();
  for (const project of [...game.projects].sort(compareProjects)) {
    if (!project.repo || seenRepos.has(project.repo)) continue;
    seenRepos.add(project.repo);
    repos.push(project.repo);
  }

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
    platforms: [...game.platforms],
    stars: game.stars,
    blurb: game.blurb,
    updated: latestGameUpdate(repos),
    repos,
  };
});

const projectItems = uniqueProjects.map((project) => ({
  id: project.id,
  repo: project.repo,
  host: project.host,
  titleZh: project.titleZh,
  game: project.game,
  category: project.category,
  stars: project.stars,
  status: project.status,
  platforms: [...project.platforms],
  repoState: project.repoState ?? "",
  updated: projectUpdates[project.repo] ?? "",
  description: project.description,
}));

const catalogJson = JSON.stringify({
  v: 2,
  site: siteConfig.url,
  source: siteConfig.repository,
  snapshot: siteConfig.updatedAt,
  stats: {
    gameCount: gameItems.length,
    projectCount: projectItems.length,
  },
  categories: categories
    .filter((category) => String(category.id) !== "all")
    .map((category) => ({
      id: category.id,
      label: category.label,
      count: categoryCounts.get(category.id) ?? 0,
    })),
  platforms: platforms
    .filter((platform) => String(platform.id) !== "all")
    .map((platform) => ({
      id: platform.id,
      label: platform.label,
      short: platform.short,
    })),
  games: gameItems,
  projects: projectItems,
});

function writeFileEnsured(filePath: string, content: string) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

function cleanTsvField(value: string): string {
  return value
    .replace(/[\t\r\n]+/g, " ")
    .replace(/\\/g, "/")
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ")
    .trim();
}

function moonStringLiteral(raw: string): string {
  return (
    '"' +
    raw
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\t/g, "\\t")
      .replace(/\r/g, "\\r")
      .replace(/\n/g, "\\n") +
    '"'
  );
}

function toTsvChunks(lines: string[], maxChars = 12000): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const line of lines) {
    const next = current.length === 0 ? line : current + "\n" + line;
    if (next.length > maxChars && current.length > 0) {
      chunks.push(current + "\n");
      current = line;
    } else {
      current = next;
    }
  }
  if (current.length > 0) chunks.push(current + "\n");
  return chunks;
}

function formatComma(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function buildDataGenMbt(): string {
  const gameLines = gameItems.map((g) => {
    const bundledCover = existsSync(
      join(ROOT, "desktop", "assets", "covers", `${g.slug}.jpg`),
    )
      ? `assets/covers/${g.slug}.jpg`
      : "";
    // 15 columns; last column `slug` is always non-empty.
    const cols = [
      g.titleZh,
      g.titleEn,
      g.series,
      g.genre,
      String(g.year),
      g.console,
      g.category,
      g.status,
      g.platforms.join(","),
      String(g.stars),
      g.blurb,
      bundledCover,
      g.updated,
      g.repos.join(","),
      g.slug,
    ].map(cleanTsvField);
    return cols.join("\t");
  });

  const projectLines = projectItems.map((p) => {
    // 12 columns; last column `id` is always non-empty.
    const cols = [
      p.repo,
      p.host,
      p.titleZh,
      p.game,
      p.category,
      String(p.stars),
      p.status,
      p.platforms.join(","),
      p.repoState,
      p.updated,
      p.description,
      p.id,
    ].map(cleanTsvField);
    return cols.join("\t");
  });

  const catsTsv = categories
    .filter((category) => String(category.id) !== "all")
    .map(
      (category) =>
        `${cleanTsvField(category.id)}\t${cleanTsvField(category.label)}\t${categoryCounts.get(category.id) ?? 0}`,
    )
    .join("\n");

  const platsTsv = platforms
    .filter((platform) => String(platform.id) !== "all")
    .map(
      (platform) =>
        `${cleanTsvField(platform.id)}\t${cleanTsvField(platform.label)}\t${cleanTsvField(platform.short)}`,
    )
    .join("\n");

  const gameChunks = toTsvChunks(gameLines)
    .map((chunk) => `  ${moonStringLiteral(chunk)},`)
    .join("\n");
  const projectChunks = toTsvChunks(projectLines)
    .map((chunk) => `  ${moonStringLiteral(chunk)},`)
    .join("\n");

  return `// Code generated by scripts/generate-desktop-catalog.ts from src/lib/games.ts and src/lib/projects.ts.
// DO NOT EDIT BY HAND. Regenerate from repo root with: npm run desktop:snapshot
// 游戏与仓库记录为紧凑 TSV 分块，由 catalog_store.mbt 解析索引；initial_installed/initial_starred
// 暂为原型演示种子（dir 置空、不绑定系统目录），真实安装记录阶段改为读取用户目录持久化配置。

#derive(Eq)
priv struct Inst {
  slug : String
  version : String
  latest : String
  size_mb : Int
  hours : Double
  last_played : String
  dir : String
  exe_path : String
  archive_path : String
  sha256 : String
  source_repo : String
  asset_name : String
}

priv struct PGame {
  slug : String
  title_zh : String
  title_en : String
  series : String
  genre : String
  year : Int
  console : String
  category : String
  status : String
  platforms : Array[String]
  stars : Int
  blurb : String
  cover : String
  projects_n : Int
  updated : String
}

priv struct PProj {
  id : String
  title_zh : String
  repo : String
  host : String
  stars : Int
  status : String
  platforms : Array[String]
  repo_state : String
  updated : String
  description : String
  score : Int
}

priv struct PCat {
  id : String
  label : String
  n : Int
}

priv struct PPlat {
  id : String
  label : String
  short : String
}

let snapshot_games_tsv_chunks : Array[String] = [
${gameChunks}
]

let snapshot_projects_tsv_chunks : Array[String] = [
${projectChunks}
]

let snapshot_cats_tsv : String = ${moonStringLiteral(catsTsv + "\n")}
let snapshot_plats_tsv : String = ${moonStringLiteral(platsTsv + "\n")}

let initial_installed : Array[Inst] = []

let initial_starred : Array[String] = ["ocarina-of-time", "breath-of-the-wild", "diablo", "mario-kart-64", "bloodborne"]

let recent_slugs : Array[String] = ["tears-of-the-kingdom", "a-link-to-the-past", "diablo", "morrowind", "heroes-of-might-and-magic-iii", "caesar-iii", "theme-hospital", "tomb-raider"]
let version_label : String = "${siteConfig.updatedAt.replace(/-/g, ".")}"
let count_games_str : String = "${formatComma(gameItems.length)}"
let count_proj_str : String = "${formatComma(projectItems.length)}"
`;
}

writeFileEnsured(PUBLIC_OUT_FILE, catalogJson);
if (WRITE_DESKTOP_SNAPSHOT) {
  writeFileEnsured(DESKTOP_DATA_GEN_FILE, buildDataGenMbt());
}

console.log(
  `桌面端清单 v2：${gameItems.length} 款游戏 / ${projectItems.length} 个唯一仓库，catalog.json ${(Buffer.byteLength(catalogJson, "utf8") / 1024).toFixed(1)} KB${WRITE_DESKTOP_SNAPSHOT ? "（已同步刷新 desktop/data_gen.mbt）" : ""}`,
);
