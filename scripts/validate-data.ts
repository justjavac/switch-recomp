import { existsSync } from "node:fs";
import path from "node:path";
import { projectNotes } from "@/lib/comparisons";
import { articleCharCount, articles } from "@/lib/articles";
import { games } from "@/lib/games";
import { gameGuides } from "@/lib/guides";
import { projects, platforms, repoStates } from "@/lib/projects";
import { isGameIndexable, isSeriesIndexable } from "@/lib/seo";
import { seriesDefinitions, seriesList } from "@/lib/series";
import { siteConfig } from "@/lib/site";
import generateSitemap from "../src/app/sitemap";

const errors: string[] = [];
const projectById = new Map(projects.map((p) => [p.id, p]));

if (projectById.size !== projects.length) {
  const seen = new Set<string>();
  for (const p of projects) {
    if (seen.has(p.id)) errors.push(`重复项目 id: ${p.id}`);
    seen.add(p.id);
  }
}

const repoKeys = new Set<string>();
for (const p of projects) {
  const key = `${p.host}:${p.repo.toLowerCase()}`;
  if (repoKeys.has(key)) errors.push(`重复仓库: ${key}（项目 ${p.id}）`);
  repoKeys.add(key);
  if (!Number.isInteger(p.stars) || p.stars < 0) {
    errors.push(`stars 非法: ${p.id}`);
  }
  if (
    typeof p.titleZh !== "string" ||
    !p.titleZh.trim() ||
    typeof p.game !== "string" ||
    !p.game.trim() ||
    typeof p.description !== "string" ||
    !p.description.trim()
  ) {
    errors.push(`文本字段为空或非法: ${p.id}`);
  }
  if (p.repoState && !(p.repoState in repoStates)) {
    errors.push(`repoState 非法: ${p.id} (${p.repoState})`);
  }
}

const slugs = new Set<string>();
const referenced = new Set<string>();
for (const g of games) {
  if (slugs.has(g.slug)) errors.push(`重复游戏 slug: ${g.slug}`);
  slugs.add(g.slug);
  if (g.projects.length === 0) errors.push(`游戏未绑定有效项目: ${g.slug}`);
  for (const project of g.projects) {
    referenced.add(project.id);
  }
  const cover = path.join("public/covers", `${g.slug}.jpg`);
  if (!existsSync(cover)) errors.push(`缺少封面: ${cover}`);
}

for (const p of projects) {
  if (!referenced.has(p.id)) errors.push(`项目未被任何游戏引用: ${p.id}`);
}

for (const id of Object.keys(projectNotes)) {
  if (!projectById.has(id)) errors.push(`comparisons 含无效项目 id: ${id}`);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const inactiveProjects = projects.filter((project) => project.repoState);
for (const [slug, guide] of Object.entries(gameGuides)) {
  if (!slugs.has(slug)) {
    errors.push(`gameGuides 含不存在的游戏 slug: ${slug}`);
  }
  const text = JSON.stringify(guide);
  for (const inactive of inactiveProjects) {
    const re = new RegExp(
      `(?<![a-zA-Z0-9-])${escapeRegExp(inactive.id)}(?![a-zA-Z0-9-])`,
    );
    if (re.test(text)) {
      errors.push(`上手指南引用了已归档/失效/停更项目 ${inactive.id}: ${slug}`);
    }
  }
}

const seriesDefNames = new Set<string>();
const seriesDefSlugs = new Set<string>();
for (const s of seriesDefinitions) {
  if (seriesDefNames.has(s.name)) errors.push(`重复系列定义 name: ${s.name}`);
  seriesDefNames.add(s.name);
  if (seriesDefSlugs.has(s.slug)) errors.push(`重复系列定义 slug: ${s.slug}`);
  seriesDefSlugs.add(s.slug);
}
for (const g of games) {
  if (!seriesDefNames.has(g.series)) {
    errors.push(`游戏系列未在 seriesDefinitions 注册: ${g.series} (${g.slug})`);
  }
}
for (const s of seriesDefinitions) {
  if (!games.some((g) => g.series === s.name)) {
    errors.push(`空系列定义（无游戏匹配）: ${s.name}`);
  }
}

const articleSlugs = new Set<string>();
const gameBySlug = new Map(games.map((game) => [game.slug, game]));
const seriesBySlug = new Map(seriesList.map((series) => [series.slug, series]));
const staticRoutes = new Set([
  "/",
  "/games",
  "/series",
  "/platforms",
  "/articles",
  "/faq",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
]);

for (const article of articles) {
  if (articleSlugs.has(article.slug)) {
    errors.push(`重复文章 slug: ${article.slug}`);
  }
  articleSlugs.add(article.slug);

  const charCount = articleCharCount(article);
  if (charCount < 2400) {
    errors.push(`文章正文长度不足（${charCount} 字）: ${article.slug}`);
  }

  for (const section of article.sections) {
    for (const link of section.links ?? []) {
      const { href } = link;
      if (href.startsWith("https://")) continue;
      if (href.startsWith("/games/")) {
        const slug = href.slice("/games/".length);
        const game = gameBySlug.get(slug);
        if (!game) errors.push(`文章 ${article.slug} 链接到不存在游戏: ${href}`);
        else if (!isGameIndexable(game)) {
          errors.push(`文章 ${article.slug} 内链指向 noindex 游戏: ${href}`);
        }
      } else if (href.startsWith("/series/")) {
        const slug = href.slice("/series/".length);
        const series = seriesBySlug.get(slug);
        if (!series) errors.push(`文章 ${article.slug} 链接到不存在系列: ${href}`);
        else if (!isSeriesIndexable(series)) {
          errors.push(`文章 ${article.slug} 内链指向 noindex 系列: ${href}`);
        }
      } else if (href.startsWith("/platforms/")) {
        const id = href.slice("/platforms/".length);
        if (!platforms.some((platform) => platform.id === id)) {
          errors.push(`文章 ${article.slug} 链接到不存在平台: ${href}`);
        }
      } else if (href.startsWith("/articles/")) {
        const slug = href.slice("/articles/".length);
        if (!articles.some((item) => item.slug === slug)) {
          errors.push(`文章 ${article.slug} 链接到不存在文章: ${href}`);
        }
      } else if (!staticRoutes.has(href)) {
        errors.push(`文章 ${article.slug} 内链格式非法: ${href}`);
      }
    }
  }
}

const sitemapEntries = generateSitemap();
const sitemapUrls = new Set(sitemapEntries.map((entry) => entry.url));
if (sitemapUrls.size !== sitemapEntries.length) {
  errors.push("Sitemap 存在重复 URL");
}

let sitemapGameUrls = 0;
let sitemapSeriesUrls = 0;
for (const entry of sitemapEntries) {
  if (entry.url.startsWith(`${siteConfig.url}/games/`)) sitemapGameUrls += 1;
  if (entry.url.startsWith(`${siteConfig.url}/series/`)) sitemapSeriesUrls += 1;
}

const expectedGameCount = games.filter(isGameIndexable).length;
const expectedSeriesCount = seriesList.filter(isSeriesIndexable).length;
if (sitemapGameUrls !== expectedGameCount) {
  errors.push(`Sitemap 游戏页数量与 isGameIndexable 不一致: ${sitemapGameUrls} != ${expectedGameCount}`);
}
if (sitemapSeriesUrls !== expectedSeriesCount) {
  errors.push(`Sitemap 系列页数量与 isSeriesIndexable 不一致: ${sitemapSeriesUrls} != ${expectedSeriesCount}`);
}
for (const article of articles) {
  if (!sitemapUrls.has(`${siteConfig.url}/articles/${article.slug}`)) {
    errors.push(`文章未进入 Sitemap: ${article.slug}`);
  }
}

if (errors.length > 0) {
  console.error(`数据校验失败（${errors.length} 项）：`);
  for (const e of errors.slice(0, 80)) console.error(` - ${e}`);
  process.exit(1);
}

console.log(
  `数据校验通过：${games.length} 款游戏、${projects.length} 个项目、${Object.keys(projectNotes).length} 条对比说明、${articles.length} 篇深度文章；Sitemap 收录 ${sitemapGameUrls} 个游戏页与 ${expectedSeriesCount} 个系列页，其余聚合页 noindex,follow 保持一致。`,
);
