#!/usr/bin/env node
/**
 * queue-runner.cjs — 队列式重编译项目流水线
 * 子命令: search | feed | repos | apply
 */
"use strict";

const { execSync } = require("node:child_process");
const { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync } = require("node:fs");
const { resolve, dirname } = require("node:path");
const { fileURLToPath } = require("node:url");

const ROOT = resolve(__dirname, "..", "..", "..", "..");

function runGh(args, opts = {}) {
  const cmd = `gh ${args}`;
  return execSync(cmd, { encoding: "utf-8", cwd: ROOT, ...opts, stdio: opts.stdio || ["ignore", "pipe", "pipe"] });
}

function readJson(path) {
  return JSON.parse(readFileSync(resolve(ROOT, path), "utf-8"));
}

function writeJson(path, data) {
  writeFileSync(resolve(ROOT, path), JSON.stringify(data, null, 2) + "\n", "utf-8");
}

// 从现有文件提取已入库的 repo 集合、游戏 slug 集合、series 集合
function loadExisting() {
  const projects = readFileSync(resolve(ROOT, "src/lib/projects.ts"), "utf-8");
  const games = readFileSync(resolve(ROOT, "src/lib/games.ts"), "utf-8");
  const series = readFileSync(resolve(ROOT, "src/lib/series.ts"), "utf-8");
  const comparisons = readFileSync(resolve(ROOT, "src/lib/comparisons.ts"), "utf-8");

  const repos = new Set();
  const repoMatches = projects.matchAll(/repo:\s*"([^"]+)"/g);
  for (const m of repoMatches) repos.add(m[1].toLowerCase());

  const slugs = new Set();
  const slugMatches = games.matchAll(/slug:\s*"([^"]+)"/g);
  for (const m of slugMatches) slugs.add(m[1]);

  const seriesSet = new Set();
  const seriesMatches = series.matchAll(/name:\s*"([^"]+)"/g);
  for (const m of seriesMatches) seriesSet.add(m[1]);

  const projectIds = new Set();
  const pidMatches = projects.matchAll(/id:\s*"([^"]+)"/g);
  for (const m of pidMatches) projectIds.add(m[1]);

  const comparisonIds = new Set();
  const compMatches = comparisons.matchAll(/^\s*"([^"]+)":/gm);
  for (const m of compMatches) comparisonIds.add(m[1]);

  return { repos, slugs, series: seriesSet, projectIds, comparisonIds };
}

// 提取 repo 元数据
function fetchRepo(fullName) {
  try {
    const repo = JSON.parse(runGh(`api "repos/${fullName}"`));
    let readme = "";
    try {
      const rm = JSON.parse(runGh(`api "repos/${fullName}/readme"`));
      readme = Buffer.from(rm.content, "base64").toString("utf-8");
    } catch { /* 无 README */ }
    return {
      repo: fullName,
      stars: repo.stargazers_count || 0,
      pushedAt: (repo.pushed_at || "").slice(0, 10),
      license: repo.license?.spdx_id || null,
      description: repo.description || "",
      homepage: repo.homepage || null,
      defaultBranch: repo.default_branch,
      topics: repo.topics || [],
      readme,
    };
  } catch (e) {
    return { repo: fullName, error: e.message };
  }
}

// 启发式推断游戏字段
const SERIES_MAP = {
  "call of duty": { series: "使命召唤", slug: "call-of-duty", category: "action", icon: "Crosshair" },
  "black ops": { series: "使命召唤", category: "action", icon: "Crosshair" },
  "modern warfare": { series: "使命召唤", category: "action", icon: "Crosshair" },
  "dark souls": { series: "黑暗之魂", category: "rpg", icon: "Sword" },
  "demons souls": { series: "黑暗之魂", category: "rpg", icon: "Sword" },
  "bloodborne": { series: "黑暗之魂", category: "rpg", icon: "Sword" },
  "tekken": { series: "铁拳", category: "fighting", icon: "Swords" },
  "guilty gear": { series: "罪恶装备", category: "fighting", icon: "Swords" },
  "blazblue": { series: "苍翼默示录", category: "fighting", icon: "Swords" },
  "sonic": { series: "索尼克", category: "mario", icon: "Sparkles" },
  "mario": { series: "超级马力欧", category: "mario", icon: "Crown" },
  "zelda": { series: "塞尔达传说", category: "action", icon: "Sword" },
  "pokemon": { series: "宝可梦", category: "rpg", icon: "Star" },
  "halo": { series: "HALO", category: "action", icon: "Crosshair" },
  "gears of war": { series: "战争机器", category: "action", icon: "Crosshair" },
  "forza": { series: "极限竞速", category: "racing", icon: "Car" },
  "burnout": { series: "火爆狂飙", category: "racing", icon: "Car" },
  "need for speed": { series: "极品飞车", category: "racing", icon: "Car" },
  "rayman": { series: "雷曼", category: "mario", icon: "Ghost" },
  "wwe": { series: "WWE", category: "sports", icon: "Swords" },
  "smackdown": { series: "WWE", category: "sports", icon: "Swords" },
  "resident evil": { series: "生化危机", category: "action", icon: "Crosshair" },
  "silent hill": { series: "寂静岭", category: "action", icon: "Ghost" },
  "final fantasy": { series: "最终幻想", category: "rpg", icon: "Star" },
  "borderlands": { series: "无主之地", category: "shooter", icon: "Crosshair" },
  "dragon age": { series: "龙腾世纪", category: "rpg", icon: "Sword" },
  "assassin's creed": { series: "刺客信条", category: "action", icon: "Crosshair" },
  "tomb raider": { series: "古墓丽影", category: "action", icon: "Sword" },
  "castlevania": { series: "恶魔城", category: "action", icon: "Sword" },
  "conan": { series: "Conan", category: "action", icon: "Sword" },
  "ico": { series: "Team Ico", category: "action", icon: "Sparkles" },
  "shadows of the colossus": { series: "Team Ico", category: "action", icon: "Mountain" },
  "fast": { series: "Shin'en", category: "racing", icon: "Car" },
  "atlus": { series: "ATLUS", category: "rpg", icon: "Star" },
  "vanillaware": { series: "ATLUS", category: "action", icon: "Sparkles" },
  "13 sentinels": { series: "ATLUS", category: "action", icon: "Sparkles" },
};

const CONSOLE_MAP = {
  "xbox 360": "Xbox 360",
  "xbox one": "Xbox One",
  "xbox series": "Xbox Series X",
  "playstation 2": "PlayStation 2",
  "ps2": "PlayStation 2",
  "playstation 3": "PlayStation 3",
  "ps3": "PlayStation 3",
  "playstation 4": "PlayStation 4",
  "ps4": "PlayStation 4",
  "playstation 5": "PlayStation 4", // 无 PS5 联合，降一级
  "ps5": "PlayStation 4",
  "playstation": "PlayStation",
  "ps1": "PlayStation",
  "nintendo switch": "Nintendo Switch",
  "switch": "Nintendo Switch",
  "wii u": "Nintendo Wii U",
  "wii": "Nintendo Wii",
  "gamecube": "Nintendo GameCube",
  "n64": "Nintendo N64",
  "dreamcast": "Dreamcast",
  "saturn": "Sega Saturn",
  "genesis": "Sega Genesis",
  "gba": "Nintendo Game Boy Advance",
  "game boy advance": "Nintendo Game Boy Advance",
  "psp": "PlayStation Portable", // 不在联合，需手动改
};

function detectConsole(text) {
  const t = text.toLowerCase();
  for (const [kw, val] of Object.entries(CONSOLE_MAP)) {
    if (t.includes(kw)) return val;
  }
  return null;
}

function slugify(name) {
  return name.toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

// 尝试从 repo/README 推断游戏名
function guessGameName(repoInfo) {
  const { repo, description, readme } = repoInfo;
  const parts = repo.split("/")[1].toLowerCase().replace(/-recomp(iled)?$/, "").split("-");
  const keywords = [
    readme.match(/^#\s+([A-Za-z0-9 :\-]+)/m)?.[1] || "",
    description || "",
    repoInfo.repo,
  ].filter(Boolean).join(" ").toLowerCase();

  // 匹配已知系列关键词
  for (const [kw, meta] of Object.entries(SERIES_MAP)) {
    if (keywords.includes(kw)) {
      // 尝试提取年份
      const year = (keywords.match(/\b(19|20)\d{2}\b/) || [])[0] || 2020;
      return { ...meta, year: parseInt(year), raw: kw };
    }
  }
  return { series: null, category: "action", icon: "Crosshair", year: 2020, raw: parts.join(" ") };
}

// 推断目标平台（不是原始主机！）
function guessPlatforms(repoInfo) {
  const text = [repoInfo.readme, repoInfo.description, repoInfo.topics.join(" ")].join(" ").toLowerCase();
  const p = [];
  if (/android|arm64|apk/.test(text)) p.push("android");
  if (/ios|iphone|ipad/.test(text)) p.push("ios");
  if (/linux|ubuntu|debian|appimage/.test(text)) p.push("linux");
  if (/mac|darwin|apple silicon/.test(text)) p.push("macos");
  if (/windows|win32|x86[-_ ]64|\.exe|d3d|dx1[12]|vulkan|msvc/.test(text)) p.push("windows");
  if (p.length === 0) p.push("windows"); // 默认
  return [...new Set(p)];
}

function guessStatus(repoInfo) {
  const text = [repoInfo.readme, repoInfo.description].join(" ").toLowerCase();
  if (/playable|fully playable|can be completed/.test(text)) return "playable";
  if (/beta|wip|experimental|early build|pre-alpha/.test(text)) return "experimental";
  return "beta";
}

function buildItem(repoInfo, existing) {
  const game = guessGameName(repoInfo);
  const console = detectConsole([repoInfo.repo, repoInfo.description, repoInfo.readme].join(" "));
  const parts = repoInfo.repo.split("/");
  const projectId = slugify(parts[1]); // repo 名 kebab-case
  const guessedSlug = game.series
    ? `${slugify(game.series).replace(/[^a-z0-9]/g, "")}-${game.raw.replace(/[^a-z0-9]/g, "").slice(0, 20)}`
    : slugify(parts[1]).replace(/[-_ ]recomp(iled)?$/, "");

  // 如果已有同 slug 或同 repo，标记追加
  const dedupKey = parts[0].toLowerCase() + "/" + parts[1].toLowerCase();
  const deduped = existing.repos.has(dedupKey);

  // 提取标题（从 README 第一个 # 标题，或 repo 名）
  const titleMatch = repoInfo.readme.match(/^#\s+(.+)$/m);
  const titleEn = (titleMatch?.[1] || parts[1]).replace(/\s*\[.*?\]/, "").trim();

  return {
    repo: repoInfo.repo,
    projectId,
    stars: repoInfo.stars,
    pushedAt: repoInfo.pushedAt,
    license: repoInfo.license,
    description: repoInfo.description,
    console,
    titleZh: titleEn, // 脚本不做翻译，人类 Step 2 填
    titleEn,
    slug: guessedSlug,
    series: game.series,
    year: game.year,
    category: game.category,
    icon: game.icon,
    platforms: guessPlatforms(repoInfo),
    status: guessStatus(repoInfo),
    blurb: repoInfo.description || "(需人工填写)",
    aliases: [],
    deduped,
    alreadyInSlugs: existing.slugs.has(guessedSlug),
  };
}

// 主流程: search / feed / repos → 生成 queue-report.json
function collect(subcommand, args) {
  let repoNames = [];

  if (subcommand === "search") {
    const [query, limit] = args;
    const n = parseInt(limit) || 15;
    const json = JSON.parse(runGh(`api "search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${n}"`));
    repoNames = json.items.map((i) => i.full_name);
  } else if (subcommand === "feed") {
    const file = resolve(process.cwd(), args[0]);
    repoNames = readFileSync(file, "utf-8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
  } else if (subcommand === "repos") {
    repoNames = args;
  } else {
    console.error("用法: node queue-runner.cjs <search|feed|repos|apply> [args]");
    process.exit(1);
  }

  console.log(`🔍 加载现有数据...`);
  const existing = loadExisting();
  console.log(`   已有 ${existing.repos.size} repos, ${existing.slugs.size} slugs, ${existing.series.size} series`);

  console.log(`📥 抓取 ${repoNames.length} 个仓库...`);
  const items = [];
  for (let i = 0; i < repoNames.length; i++) {
    const name = repoNames[i];
    const existingKey = name.toLowerCase();
    if (existing.repos.has(existingKey)) {
      console.log(`   [${i + 1}/${repoNames.length}] ⏭ ${name} — 已在库`);
      continue;
    }
    const info = fetchRepo(name);
    if (info.error) {
      console.log(`   [${i + 1}/${repoNames.length}] ❌ ${name} — ${info.error.slice(0, 40)}`);
      continue;
    }
    const item = buildItem(info, existing);
    items.push(item);
    console.log(`   [${i + 1}/${repoNames.length}] ✅ ${name} (${item.stars}★) → ${item.slug}`);
  }

  const report = {
    generatedAt: new Date().toISOString().slice(0, 10),
    total: repoNames.length,
    new: items.length,
    skipped: repoNames.length - items.length,
    items,
  };

  writeJson("queue-report.json", report);
  console.log(`\n📋 queue-report.json 已生成：${items.length} 新 / ${repoNames.length - items.length} 跳过`);
  console.log(`   ⚠ 请人工审核每个 item 的 series/console/category/icon/status/platforms 字段！`);
  console.log(`   然后: node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' apply queue-report.json`);
  return report;
}

// ============ apply 子命令 ============

function tsFormat(value) {
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(tsFormat).join(", ")}]`;
  return JSON.stringify(value);
}

function apply(reportPath) {
  const report = readJson(resolve(process.cwd(), reportPath));
  if (!report.items || report.items.length === 0) {
    console.error("queue-report.json 无 items");
    process.exit(1);
  }

  console.log(`🛠  开始 apply ${report.items.length} 个新项目...\n`);

  // 1. 追加 projects.ts
  appendProjects(report.items);
  console.log(`  ✅ projects.ts 追加 ${report.items.length} 条`);

  // 2. 追加 games.ts (recentlyAdded + gameDefinitions)
  const { newGames, appendedExisting } = appendGames(report.items);
  console.log(`  ✅ games.ts: ${newGames} 新游戏, ${appendedExisting} 追加到已有`);

  // 3. 追加 comparisons.ts
  appendComparisons(report.items);
  console.log(`  ✅ comparisons.ts 追加 ${report.items.length} 条`);

  // 4. 尝试补 series.ts
  const addedSeries = ensureSeries(report.items);
  if (addedSeries.length) console.log(`  ✅ series.ts 补 ${addedSeries.length} 个: ${addedSeries.join(", ")}`);

  // 5. 合成封面
  composeCovers(report.items);
  console.log(`  ✅ 封面处理完毕`);

  console.log(`\n🎉 apply 完成！下一步:`);
  console.log(`   npm run validate  # 必须先过`);
  console.log(`   npm run lint && npx tsc --noEmit && npm run build`);
}

function appendProjects(items) {
  const file = resolve(ROOT, "src/lib/projects.ts");
  let content = readFileSync(file, "utf-8");

  // 找到末尾 ];
  const lastBracket = content.lastIndexOf("];");
  if (lastBracket === -1) { console.error("projects.ts 找不到闭合 ];"); process.exit(1); }

  const newEntries = items.map((it) => {
    const iconImport = it.icon; // 假设已导入
    const desc = it.description || it.blurb || `${it.repo} 重编译项目`;
    return `  {\n    id: ${tsFormat(it.projectId)},\n    titleZh: ${tsFormat(it.titleZh)},\n    game: ${tsFormat(it.titleEn)},\n    repo: ${tsFormat(it.repo)},\n    host: "github",\n    stars: ${it.stars},\n    category: ${tsFormat(it.category)},\n    platforms: ${tsFormat(it.platforms)},\n    status: ${tsFormat(it.status)},\n    icon: ${iconImport},\n    description: ${tsFormat(desc)},\n    aliases: ${tsFormat(it.aliases || [])},\n  },`;
  }).join("\n");

  content = content.slice(0, lastBracket) + newEntries + "\n];\n";
  writeFileSync(file, content, "utf-8");
}

function appendGames(items) {
  const file = resolve(ROOT, "src/lib/games.ts");
  let content = readFileSync(file, "utf-8");

  const today = reportToday();

  // Step A: recentlyAdded 追加
  const raEnd = content.indexOf("};", content.indexOf("recentlyAdded"));
  if (raEnd === -1) { console.error("找不到 recentlyAdded 末尾"); process.exit(1); }

  const newRa = items
    .map((it) => `  ${tsFormat(it.slug)}: ${tsFormat(today)},`)
    .join("\n");

  content = content.slice(0, raEnd) + newRa + "\n};" + content.slice(raEnd + 2);

  // Step B: gameDefinitions 末尾追加（已存在 slug → 改 projectIds）
  const gdEnd = content.lastIndexOf("];");
  if (gdEnd === -1) { console.error("找不到 gameDefinitions 末尾"); process.exit(1); }

  let newCount = 0, appendCount = 0;
  const newEntries = [];

  // 先检查每个 item 的 slug 是否已在 gameDefinitions 中
  for (const it of items) {
    const slugMatch = content.match(new RegExp(`slug:\\s*${JSON.stringify(it.slug)}`));
    if (slugMatch) {
      // 找到该条末尾 projectIds
      const after = content.slice(slugMatch.index);
      const pidMatch = after.match(/projectIds:\s*\[([^\]]+)\]/);
      if (pidMatch && !pidMatch[1].includes(JSON.stringify(it.projectId))) {
        const newPids = pidMatch[1] + ", " + JSON.stringify(it.projectId);
        content = content.slice(0, slugMatch.index) + after.replace(pidMatch[0], `projectIds: [${newPids}]`);
        appendCount++;
      }
      continue;
    }

    // 生成渐变色 cover
    const colors = pickColors(it.category || "action");
    newEntries.push(`  {\n    slug: ${tsFormat(it.slug)},\n    titleZh: ${tsFormat(it.titleZh)},\n    titleEn: ${tsFormat(it.titleEn)},\n    series: ${tsFormat(it.series || it.titleEn)},\n    year: ${it.year || 2024},\n    console: ${tsFormat(it.console || "Steam")},\n    category: ${tsFormat(it.category || "action")},\n    icon: ${it.icon || "Crosshair"},\n    cover: ${tsFormat(`from-[${colors[0]}] via-[${colors[1]}] to-[${colors[2]}]`)},\n    blurb: ${tsFormat(it.blurb || "(需人工填写)")},\n    projectIds: [${tsFormat(it.projectId)}],\n  },`);
    newCount++;
  }

  if (newEntries.length > 0) {
    content = content.slice(0, gdEnd) + newEntries.join("\n") + "\n];\n";
  }

  writeFileSync(file, content, "utf-8");
  return { newGames: newCount, appendedExisting: appendCount };
}

function pickColors(category) {
  const map = {
    rpg: ["#1a1410", "#0d0a08", "#050403"],
    action: ["#1a0a0a", "#0c0505", "#040202"],
    fighting: ["#1a0e0a", "#0c0704", "#040302"],
    sports: ["#141418", "#0a0a0e", "#040405"],
    racing: ["#0a141a", "#05090e", "#020405"],
    mario: ["#141a0a", "#0a0e05", "#040602"],
    simulation: ["#0e1a14", "#070d0a", "#030504"],
    shooter: ["#14100e", "#0a0706", "#030202"],
  };
  return map[category] || map.action;
}

function reportToday() {
  return new Date().toISOString().slice(0, 10);
}

function appendComparisons(items) {
  const file = resolve(ROOT, "src/lib/comparisons.ts");
  let content = readFileSync(file, "utf-8");
  const lastBracket = content.lastIndexOf("};");
  if (lastBracket === -1) { console.error("找不到 comparisons 末尾"); process.exit(1); }

  const newEntries = items
    .map((it) => `  ${tsFormat(it.projectId)}: ${tsFormat(buildComparisonText(it))},`)
    .join("\n");

  content = content.slice(0, lastBracket) + newEntries + "\n};\n";
  writeFileSync(file, content, "utf-8");
}

function buildComparisonText(it) {
  const plats = (it.platforms || []).join("/") || "Windows";
  const parts = [plats];
  if (it.console && it.console !== "Steam") parts.push(`${it.console} 重编译`);
  parts.push(`star ${it.stars}`);
  return parts.join("，");
}

function ensureSeries(items) {
  const existing = loadExisting();
  const needed = new Set();
  for (const it of items) {
    if (it.series && !existing.series.has(it.series)) needed.add(it.series);
  }
  if (needed.size === 0) return [];

  const file = resolve(ROOT, "src/lib/series.ts");
  let content = readFileSync(file, "utf-8");
  const lastBracket = content.lastIndexOf("];");
  if (lastBracket === -1) return [];

  const newDefs = [...needed].map((s) => {
    const slug = slugify(s).replace(/[^a-z0-9]/g, "");
    return `  { slug: ${tsFormat(slug)}, name: ${tsFormat(s)}, description: ${tsFormat(`${s} 系列`)} },`;
  }).join("\n");

  content = content.slice(0, lastBracket) + newDefs + "\n];\n";
  writeFileSync(file, content, "utf-8");
  return [...needed];
}

function composeCovers(items) {
  // 先用 compose-covers.cjs 尝试 libretro，失败则生成占位
  const composeScript = resolve(__dirname, "..", "..", "add-recomp-games", "scripts", "compose-covers.cjs");
  const coversDir = resolve(ROOT, "public", "covers");
  mkdirSync(coversDir, { recursive: true });

  // 生成占位封面（与 games.ts cover 渐变色一致）
  const sharp = require("sharp");
  for (const it of items) {
    const target = resolve(coversDir, `${it.slug}.jpg`);
    if (existsSync(target)) { console.log(`  跳过 ${it.slug}（已存在）`); continue; }
    const colors = pickColors(it.category || "action");
    const [c1, c2, c3] = colors;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="576"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="1024" height="576" fill="url(#g)"/></svg>`;
    sharp(Buffer.from(svg)).jpeg({ quality: 76 }).toFile(target);
    console.log(`  🎨 ${it.slug} 占位封面`);
  }
}

// ============ 入口 ============

const args = process.argv.slice(2);
const sub = args[0];

if (sub === "apply") {
  apply(args[1]);
} else if (["search", "feed", "repos"].includes(sub)) {
  collect(sub, args.slice(1));
} else {
  console.log(`用法:
  node queue-runner.cjs search <query> <limit>     # GitHub 搜索
  node queue-runner.cjs feed <repos.txt>           # 从文件读 repo 列表
  node queue-runner.cjs repos owner/a owner/b ...   # 直接传 repo 名
  node queue-runner.cjs apply queue-report.json     # 审核后批量应用`);
  process.exit(1);
}
