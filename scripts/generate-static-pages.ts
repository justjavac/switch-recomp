import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { games } from "../src/lib/games";
import {
  compareProjects,
  formatStars,
  platforms,
  repoAddress,
  repoStates,
  repoUrl,
  statuses,
  type PlatformId,
  type Project,
} from "../src/lib/projects";
import { getGameGuide } from "../src/lib/guides";
import { getGameReviews, summarizeReviews } from "../src/lib/reviews";
import { projectNotes } from "../src/lib/comparisons";
import { getSeriesSlug, seriesList } from "../src/lib/series";
import { siteConfig } from "../src/lib/site";

const ROOT = process.cwd();
const GAMES_DIR = join(ROOT, "public", "games-static");
const SERIES_DIR = join(ROOT, "public", "series-static");

const platformMap = new Map(platforms.map((platform) => [platform.id, platform]));

function esc(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function pageShell(options: {
  title: string;
  description: string;
  canonical: string;
  image: string;
  imageAlt: string;
  body: string;
  ld: unknown[];
}) {
  const url = `${siteConfig.url}${options.canonical}`;
  const image = `${siteConfig.url}${options.image}`;
  const ld = options.ld
    .map(
      (item) =>
        `<script type="application/ld+json">${jsonLd(item)}</script>`,
    )
    .join("");
  return `<!doctype html><html lang="zh-CN" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(options.title)}</title><meta name="description" content="${esc(options.description)}"><link rel="canonical" href="${esc(url)}"><meta property="og:title" content="${esc(options.title)}"><meta property="og:description" content="${esc(options.description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="${esc(siteConfig.name)}"><meta property="og:image" content="${esc(image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(options.title)}"><meta name="twitter:description" content="${esc(options.description)}"><meta name="twitter:image" content="${esc(image)}"><meta name="theme-color" content="#000000"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/detail.css"><meta name="google-adsense-account" content="ca-pub-5061364613986259"><script src="/consent.js"></script><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5061364613986259" crossorigin="anonymous"></script>${ld}</head><body><header class="top"><div class="top-inner"><a class="brand" href="/">SwitchRecomp</a><nav class="nav" aria-label="主导航"><a href="/games">游戏库</a><a href="/series">系列</a><a href="/platforms">平台</a><a href="/articles">专题</a></nav></div></header>${options.body}<footer class="foot"><div class="foot-inner"><span>SwitchRecomp · 社区静态重编译与原生移植索引</span><span><a href="/">首页</a> · <a href="/games">游戏库</a> · <a href="/series">系列</a> · <a href="/articles">专题</a> · <a href="/faq">FAQ</a> · <a href="/about">关于</a> · <a href="/privacy">隐私</a> · <a href="/terms">条款</a> · <a href="/contact">联系</a> · <a href="#" data-consent-reset>Cookie 设置</a></span></div></footer></body></html>`;
}

function platformChip(id: PlatformId) {
  const platform = platformMap.get(id);
  if (!platform) return "";
  return `<a class="chip" href="/platforms/${platform.id}">${esc(platform.label)}</a>`;
}

function statusSpan(statusId: keyof typeof statuses) {
  return `<span class="status"><span class="dot dot-${statusId}"></span>${esc(statuses[statusId].label)}</span>`;
}

function projectCard(project: Project, recommendedId?: string) {
  const rec = project.id === recommendedId;
  const note = projectNotes[project.id];
  const repoState = project.repoState ? repoStates[project.repoState] : null;
  const platformText = project.platforms
    .map((id) => platformMap.get(id)?.short ?? id)
    .join(" / ");
  return `<article class="proj${rec ? " rec" : ""}"><div class="proj-head"><div><a class="proj-title" href="${esc(repoUrl(project))}" target="_blank" rel="nofollow noopener noreferrer">${esc(project.titleZh)}</a><span class="proj-repo">${esc(repoAddress(project))}</span>${rec ? '<span class="tag-rec">推荐</span>' : ""}${repoState ? `<span class="tag-state" title="${esc(repoState.hint)}">${esc(repoState.label)}</span>` : ""}</div><span class="stars">★ ${esc(formatStars(project.stars))}</span></div><div class="proj-meta">${statusSpan(project.status)}<span>${esc(platformText)}</span></div><p class="proj-desc">${esc(project.description)}</p>${note ? `<p class="proj-note">${esc(note)}</p>` : ""}</article>`;
}

function gamePage(game: (typeof games)[number]) {
  const statusOrder = { playable: 0, beta: 1, experimental: 2 } as const;
  const sortedProjects = [...game.projects].sort(compareProjects);
  const activeProjects = game.projects.filter((project) => !project.repoState);
  const recommended = [...(activeProjects.length ? activeProjects : game.projects)].sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] || b.stars - a.stars,
  )[0];
  const playableCount = game.projects.filter(
    (project) => project.status === "playable",
  ).length;
  const platformLabels = game.platforms
    .map((id) => platformMap.get(id)?.label ?? id)
    .join("、");
  const recommendedPlatforms = recommended.platforms
    .map((id) => platformMap.get(id)?.label ?? id)
    .join(" / ");
  const summaryHeadline =
    playableCount > 0
      ? `《${game.titleZh}》已有 ${playableCount} 个可玩项目，覆盖 ${platformLabels}。`
      : `《${game.titleZh}》目前有 ${game.projects.length} 个社区项目，尚未标注为完全可玩。`;
  const seriesSlug = getSeriesSlug(game.series);
  const guide = getGameGuide(game.slug);
  const reviews = getGameReviews(game.slug);
  const reviewSummary = reviews.length ? summarizeReviews(reviews) : null;
  const description = `${game.titleZh}（${game.titleEn}）：${game.blurb} 收录 ${game.projects.length} 个社区重编译项目，覆盖 ${platformLabels}。`;

  const otherGames = games.filter((item) => item.slug !== game.slug);
  const sameSeries = otherGames
    .filter((item) => item.series === game.series)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 12);
  const seriesSet = new Set(sameSeries.map((item) => item.slug));
  const sameCategory = otherGames
    .filter((item) => item.category === game.category && !seriesSet.has(item.slug))
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 12);
  const picked = new Set([
    ...seriesSet,
    ...sameCategory.map((item) => item.slug),
  ]);
  const sameConsole = otherGames
    .filter((item) => item.console === game.console && !picked.has(item.slug))
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 4);
  const related = [
    ...sameSeries.slice(0, 6),
    ...sameCategory.slice(0, 6),
    ...sameConsole,
  ].slice(0, 12);

  const statusCounts = {
    playable: sortedProjects.filter((project) => project.status === "playable").length,
    beta: sortedProjects.filter((project) => project.status === "beta").length,
    experimental: sortedProjects.filter((project) => project.status === "experimental").length,
  };
  const statusBreakdown = [
    statusCounts.playable ? `${statusCounts.playable} 个标注可玩` : "",
    statusCounts.beta ? `${statusCounts.beta} 个测试版` : "",
    statusCounts.experimental ? `${statusCounts.experimental} 个实验性` : "",
  ]
    .filter(Boolean)
    .join("、");
  const editorialParagraph1 = `《${game.titleZh}》（${game.titleEn}）最初于 ${game.year} 年登陆 ${game.console}，是 ${game.series} 系列中的${game.genre}作品。本站当前收录 ${game.projects.length} 个面向 ${platformLabels} 的社区项目，数据快照时间为 ${siteConfig.snapshotDate}。`;
  const editorialParagraph2 =
    playableCount > 0
      ? `按项目状态划分共有 ${statusBreakdown}。如果你的目标是尽快玩到，建议先查看 ${recommended.titleZh}（${statuses[recommended.status].label}，${formatStars(recommended.stars)} Star，支持 ${recommendedPlatforms}），再结合下方项目说明与仓库 Issue 选择适合自己的分支。`
      : `按项目状态划分共有 ${statusBreakdown}，目前尚未有项目被标注为可玩。你可以先关注资料最完整的 ${recommended.titleZh}（${statuses[recommended.status].label}，${formatStars(recommended.stars)} Star），把它当作技术预览，并在尝试前阅读仓库的构建要求与已知问题。`;
  const editorialParagraph3 = `不同项目在图形后端、帧率增强与目标平台适配上各有侧重。使用前请确认自己合法持有对应的游戏副本，只从项目官方仓库获取源码或 Release，并遵守你所在地区的法律与游戏许可协议。`;

  const body = `<main class="wrap"><nav class="crumb" aria-label="面包屑"><a href="/games">游戏库</a><span class="sep">/</span>${
    seriesSlug
      ? `<a href="/series/${seriesSlug}">${esc(game.series)}</a>`
      : `<span>${esc(game.series)}</span>`
  }<span class="sep">/</span><span>${esc(game.titleZh)}</span></nav><section class="hero"><div><h1>${esc(game.titleZh)}</h1><p class="en">${esc(game.titleEn)}</p><div class="meta">${statusSpan(game.status)}<span>${esc(game.year)}</span>${
    game.console !== "Nintendo Switch" ? `<span>${esc(game.console)}</span>` : ""
  }<span>${esc(game.genre)}</span><span class="stars">★ ${esc(formatStars(game.stars))}</span></div><p class="blurb">${esc(game.blurb)}</p><div class="conclusion"><strong>快速结论</strong><p>${esc(summaryHeadline)}</p><p>推荐先看 <a href="${esc(repoUrl(recommended))}" target="_blank" rel="nofollow noopener noreferrer">${esc(recommended.titleZh)}</a> · ${esc(formatStars(recommended.stars))} Star · ${esc(statuses[recommended.status].label)} · ${esc(recommendedPlatforms)}</p></div><div class="chips">${game.platforms.map(platformChip).join("")}</div><div class="cta"><a class="btn" href="${esc(repoUrl(recommended))}" target="_blank" rel="nofollow noopener noreferrer">前往推荐项目 ↗</a>${
    game.projects.length > 1
      ? `<a class="btn ghost" href="#projects">全部 ${game.projects.length} 个项目</a>`
      : ""
  }</div></div><div><img class="cover" src="${esc(game.image)}" alt="${esc(game.titleZh)} 游戏封面" width="1024" height="576" loading="eager"></div></section><section class="section" id="overview"><h2>移植现状与选择建议</h2><div class="panel"><p>${esc(editorialParagraph1)}</p><p>${esc(editorialParagraph2)}</p><p>${esc(editorialParagraph3)}</p></div></section><section class="section" id="projects"><h2>可用项目 <span class="count">${game.projects.length}</span></h2><p class="section-sub">收录 ${game.projects.length} 个社区重编译项目，按状态与社区热度排序。</p><div class="list">${sortedProjects
    .map((project) => projectCard(project, recommended.id))
    .join("")}</div></section>${
    guide
      ? `<section class="section" id="guide"><h2>上手须知</h2><div class="guide-grid"><div class="panel"><h3>前置准备</h3><ul>${guide.prerequisites
          .map((item) => `<li>${esc(item)}</li>`)
          .join("")}</ul></div><div class="panel"><h3>实用技巧</h3>${guide.tips
          .map(
            (tip) =>
              `<p><strong>${esc(tip.title)}</strong>：${esc(tip.body)}</p>`,
          )
          .join("")}</div></div></section>`
      : ""
  }${
    reviews.length
      ? `<section class="section" id="reviews"><h2>AI 口碑 <span class="count">${reviews.length}</span></h2>${
          reviewSummary
            ? `<p class="section-sub">平均 ${reviewSummary.average} 分 · 推荐率 ${reviewSummary.recommendRate}%</p>`
            : ""
        }${reviews
          .slice(0, 2)
          .map(
            (review) =>
              `<div class="review"><div class="review-head">${esc(review.author)} · ${esc(review.tag)} · ${esc(review.platform)}</div><p class="review-title">${esc(review.title)}</p><p class="review-body">${esc(review.content)}</p></div>`,
          )
          .join("")}</section>`
      : ""
  }${
    related.length
      ? `<section class="section"><h2>相关游戏</h2><div class="related">${related
          .map(
            (item) =>
              `<a class="rel" href="/games/${item.slug}"><span style="color:var(--fg);font-size:12.5px">${esc(item.titleZh)}</span><span>${item.projects.length} 个项目</span></a>`,
          )
          .join("")}</div></section>`
      : ""
  }<section class="section"><h2>延伸阅读</h2><div class="related"><a class="rel" href="/articles/what-is-static-recompilation"><span style="color:var(--fg);font-size:12.5px">静态重编译是什么？</span><span>入门指南</span></a><a class="rel" href="/articles/how-to-choose-a-port"><span style="color:var(--fg);font-size:12.5px">如何判断项目是否值得尝试</span><span>避坑指南</span></a><a class="rel" href="/articles/game-files-and-legal-notes"><span style="color:var(--fg);font-size:12.5px">游戏文件与版权常识</span><span>合规说明</span></a></div></section></main>`;

  return pageShell({
    title: `${game.titleZh} · ${siteConfig.name}`,
    description,
    canonical: `/games/${game.slug}`,
    image: game.image,
    imageAlt: `${game.titleZh} 游戏封面`,
    body,
    ld: [
      {
        "@context": "https://schema.org",
        "@type": "VideoGame",
        name: game.titleZh,
        alternateName: game.titleEn,
        url: `${siteConfig.url}/games/${game.slug}`,
        image: `${siteConfig.url}${game.image}`,
        description: game.blurb,
        genre: game.genre,
        gamePlatform: game.console,
        datePublished: String(game.year),
        inLanguage: "zh-CN",
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "游戏库", item: siteConfig.url },
          ...(seriesSlug
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: `${game.series}系列`,
                  item: `${siteConfig.url}/series/${seriesSlug}`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: seriesSlug ? 3 : 2,
            name: game.titleZh,
            item: `${siteConfig.url}/games/${game.slug}`,
          },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${game.titleZh} 的移植项目`,
        numberOfItems: sortedProjects.length,
        itemListElement: sortedProjects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${project.titleZh}（${project.repo}）`,
          url: repoUrl(project),
        })),
      },
    ],
  });
}

function seriesPage(series: (typeof seriesList)[number]) {
  const topProjects = [...series.projects]
    .sort(compareProjects)
    .slice(0, 6);
  const relatedSeries = seriesList
    .filter((item) => item.slug !== series.slug)
    .map((item) => ({
      series: item,
      sharedPlatforms: item.platforms.filter((platformId) =>
        series.platforms.includes(platformId),
      ).length,
    }))
    .sort(
      (a, b) =>
        b.sharedPlatforms - a.sharedPlatforms || b.series.stars - a.series.stars,
    )
    .slice(0, 3);
  const platformLabels = series.platforms
    .map((id) => platformMap.get(id)?.label ?? id)
    .join("、");
  const description = `收录 ${series.games.length} 款${series.name}系列游戏、${series.projects.length} 个 Switch 原生移植项目，覆盖 ${platformLabels}。`;

  const seriesSummary = `本页汇总 ${series.name} 系列当前被本站收录的游戏与原生移植项目，数据快照时间为 ${siteConfig.snapshotDate}。系列内共有 ${series.games.length} 款游戏、${series.projects.length} 个社区项目，其中 ${series.playableCount} 个项目被标注为可玩，覆盖平台包括 ${platformLabels}。你可以先按游戏浏览，再进入单款游戏页面比较不同项目分支的成熟度与支持平台。`;
  const body = `<main class="wrap"><nav class="crumb" aria-label="面包屑"><a href="/games">游戏库</a><span class="sep">/</span><a href="/series">游戏系列</a><span class="sep">/</span><span>${esc(series.name)}</span></nav><section class="hero" style="display:block"><h1>${esc(series.name)}系列</h1><p class="lead">${esc(series.description)}</p></section><dl class="stats"><div class="stat"><dt>系列游戏</dt><dd>${series.games.length}</dd></div><div class="stat"><dt>移植项目</dt><dd>${series.projects.length}</dd></div><div class="stat"><dt>可玩项目</dt><dd>${series.playableCount}</dd></div><div class="stat"><dt>社区热度</dt><dd>★ ${esc(formatStars(series.stars))}</dd></div></dl><section class="section" id="overview"><h2>系列概览</h2><div class="panel"><p>${esc(seriesSummary)}</p></div></section><section class="section"><h2>系列游戏 <span class="count">${series.games.length}</span></h2><div class="games">${series.games
    .map(
      (game) =>
        `<a class="game-row" href="/games/${game.slug}"><img src="${esc(game.image)}" alt="${esc(game.titleZh)} 游戏封面" width="108" height="61" loading="lazy"><span><span class="g-title">${esc(game.titleZh)}</span><span class="g-meta">${esc(game.titleEn)} · ${esc(game.year)} · ${esc(game.console)} · ${game.projects.length} 个项目</span></span></a>`,
    )
    .join("")}</div></section>${
    topProjects.length
      ? `<section class="section"><h2>热门项目</h2><div class="list">${topProjects
          .map((project) => projectCard(project))
          .join("")}</div></section>`
      : ""
  }${
    relatedSeries.length
      ? `<section class="section"><h2>相关系列</h2><div class="related">${relatedSeries
          .map(
            ({ series: item }) =>
              `<a class="rel" href="/series/${item.slug}"><span style="color:var(--fg);font-size:12.5px">${esc(item.name)}</span><span>${item.games.length} 款游戏</span></a>`,
          )
          .join("")}</div></section>`
      : ""
  }</main>`;

  const topGame = series.games[0];
  return pageShell({
    title: `${series.name}系列 · ${siteConfig.name}`,
    description,
    canonical: `/series/${series.slug}`,
    image: topGame.image,
    imageAlt: `${topGame.titleZh} 游戏封面`,
    body,
    ld: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `${series.name}系列`,
        description: series.description,
        url: `${siteConfig.url}/series/${series.slug}`,
        inLanguage: "zh-CN",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: series.games.length,
          itemListElement: series.games.map((game, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: game.titleZh,
            url: `${siteConfig.url}/games/${game.slug}`,
          })),
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "游戏库", item: siteConfig.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "游戏系列",
            item: `${siteConfig.url}/series`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: series.name,
            item: `${siteConfig.url}/series/${series.slug}`,
          },
        ],
      },
    ],
  });
}

rmSync(GAMES_DIR, { recursive: true, force: true });
rmSync(SERIES_DIR, { recursive: true, force: true });
mkdirSync(GAMES_DIR, { recursive: true });
mkdirSync(SERIES_DIR, { recursive: true });

let gameBytes = 0;
for (const game of games) {
  const html = gamePage(game);
  gameBytes += Buffer.byteLength(html);
  writeFileSync(join(GAMES_DIR, `${game.slug}.html`), html);
}
let seriesBytes = 0;
for (const series of seriesList) {
  const html = seriesPage(series);
  seriesBytes += Buffer.byteLength(html);
  writeFileSync(join(SERIES_DIR, `${series.slug}.html`), html);
}

console.log(
  `静态详情页：游戏 ${games.length} 页 ${(gameBytes / 1048576).toFixed(1)} MB，系列 ${seriesList.length} 页 ${(seriesBytes / 1048576).toFixed(1)} MB`,
);
