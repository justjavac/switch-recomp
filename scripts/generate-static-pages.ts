import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { games, type Game } from "../src/lib/games";
import {
  compareProjects,
  formatStars,
  platforms,
  repoStates,
  repoUrl,
  statuses,
  type PlatformId,
  type Project,
} from "../src/lib/projects";
import { projectUpdates } from "../src/lib/project-updates";
import { getGameGuide } from "../src/lib/guides";
import { projectNotes } from "../src/lib/comparisons";
import { seriesList, type Series } from "../src/lib/series";
import { isGameIndexable, isSeriesIndexable } from "../src/lib/seo";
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

function daysBetween(laterDay: string, earlierDay: string) {
  return Math.max(
    0,
    Math.round(
      (Date.parse(`${laterDay.slice(0, 10)}T00:00:00Z`) -
        Date.parse(`${earlierDay.slice(0, 10)}T00:00:00Z`)) /
        86400000,
    ),
  );
}

function getProjectPushDates(projects: Project[]) {
  return projects
    .map((project) => projectUpdates[project.repo])
    .filter((date): date is string => Boolean(date));
}

function extractVersionHints(description: string) {
  const hints = new Set<string>();
  const serials =
    description.match(
      /\b(?:SLUS|SCUS|SLES|SCES|SLPM|SCPS|BLES|BCES|BCUS|BLUS|ULUS|UCES|ULES|UCAS|NPJH|NPHG|CUSA|PLJM|PLJS|PKSJ)\s*-?\s*[A-Z0-9]{4,6}\b/g,
    ) ?? [];
  for (const code of serials) hints.add(code.replace(/\s+/g, ""));
  for (const id of description.match(/\b0100[0-9A-Fa-f]{12}\b/g) ?? []) hints.add(id);

  for (const region of description.match(/\b(?:USA|Europe|PAL|NTSC-U|NTSC-J)\b|美版|欧版|日版|亚洲版|港版/g) ?? []) {
    hints.add(region);
  }

  const supportedList = description.match(
    /支持\s*(\d+\.\d+(?:\.\d+)?(?:\s*\/\s*\d+\.\d+(?:\.\d+)?)*)/,
  );
  if (supportedList) {
    for (const num of supportedList[1].match(/\d+\.\d+(?:\.\d+)?/g) ?? []) {
      if (Number(num.split(".")[0]) >= 1) hints.add(num);
    }
  }
  for (const match of description.matchAll(/(\d+\.\d+\.\d+)\s*(?:游戏|版本)/g)) {
    if (Number(match[1].split(".")[0]) >= 1) hints.add(match[1]);
  }
  return [...hints].slice(0, 6);
}

function pageShell(options: {
  title: string;
  description: string;
  canonical: string;
  image: string;
  imageAlt: string;
  body: string;
  ld: unknown[];
  noindex?: boolean;
}) {
  const url = `${siteConfig.url}${options.canonical}`;
  const image = `${siteConfig.url}${options.image}`;
  const ld = options.ld
    .map(
      (item) =>
        `<script type="application/ld+json">${jsonLd(item)}</script>`,
    )
    .join("");
  const robots = options.noindex
    ? "noindex,follow"
    : "index,follow,max-image-preview:large,max-snippet:-1";
  return `<!doctype html><html lang="zh-CN" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(options.title)}</title><meta name="description" content="${esc(options.description)}"><meta name="robots" content="${robots}"><meta name="author" content="justjavac"><link rel="canonical" href="${esc(url)}"><meta property="og:title" content="${esc(options.title)}"><meta property="og:description" content="${esc(options.description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="${esc(siteConfig.name)}"><meta property="og:image" content="${esc(image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(options.title)}"><meta name="twitter:description" content="${esc(options.description)}"><meta name="twitter:image" content="${esc(image)}"><meta name="theme-color" content="#000000"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/detail.css"><meta name="google-adsense-account" content="ca-pub-5061364613986259"><script src="/consent.js"></script><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5061364613986259" crossorigin="anonymous"></script>${ld}</head><body><header class="top"><div class="top-inner"><a class="brand" href="/">SwitchRecomp</a><nav class="nav" aria-label="主导航"><a href="/games">游戏库</a><a href="/series">系列</a><a href="/platforms">平台</a><a href="/articles">专题</a></nav></div></header>${options.body}<footer class="foot"><div class="foot-inner"><span>SwitchRecomp · 社区静态重编译与原生移植索引</span><span><a href="/">首页</a> · <a href="/games">游戏库</a> · <a href="/series">系列</a> · <a href="/articles">专题</a> · <a href="/faq">FAQ</a> · <a href="/about">关于</a> · <a href="/privacy">隐私</a> · <a href="/terms">条款</a> · <a href="/contact">联系</a> · <a href="#" data-consent-reset>Cookie 设置</a></span></div></footer></body></html>`;
}

function switchRecompOpenUrl(repo: string) {
  return `switchrecomp://open?repo=${encodeURIComponent(repo)}`;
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
  const pushDate = projectUpdates[project.repo];
  const platformText = project.platforms
    .map((id) => platformMap.get(id)?.short ?? id)
    .join(" / ");
  const srLink =
    project.host === "github"
      ? `<a class="sr-link" href="${esc(switchRecompOpenUrl(project.repo))}" title="唤起 SwitchRecomp 桌面客户端查看该项目官方 GitHub Release 构建（需已安装客户端并在设置中启用网页唤起；应用内确认后才会下载，不提供 ROM/密钥）">桌面端打开</a>`
      : "";
  return `<article class="proj${rec ? " rec" : ""}"><div class="proj-head"><div><a class="proj-title" href="${esc(repoUrl(project))}" target="_blank" rel="nofollow noopener noreferrer">${esc(project.titleZh)}</a><span class="proj-repo">${esc(project.repo)}</span>${rec ? '<span class="tag-rec">编辑优先参考</span>' : ""}${repoState ? `<span class="tag-state" title="${esc(repoState.hint)}">${esc(repoState.label)}</span>` : ""}</div><span class="stars">★ ${esc(formatStars(project.stars))}</span></div><div class="proj-meta">${statusSpan(project.status)}<span>${esc(platformText)}</span>${pushDate ? `<span>最近推送 ${esc(pushDate)}</span>` : ""}<a href="${esc(repoUrl(project))}" target="_blank" rel="nofollow noopener noreferrer">查看仓库 ↗</a>${srLink}</div><p class="proj-desc">${esc(project.description)}</p>${note ? `<p class="proj-note">${esc(note)}</p>` : ""}</article>`;
}

function comparisonTable(projects: Project[]) {
  const rows = projects
    .map((project) => {
      const push = projectUpdates[project.repo] ?? "—";
      const stateLabel = project.repoState
        ? repoStates[project.repoState].label
        : "正常维护";
      const note = projectNotes[project.id] ?? "详见项目说明";
      const plats = project.platforms
        .map((id) => platformMap.get(id)?.short ?? id)
        .join(" / ");
      return `<tr><td><a href="${esc(repoUrl(project))}" target="_blank" rel="nofollow noopener noreferrer"><strong>${esc(project.titleZh)}</strong></a><span class="repo-sub">${esc(project.repo)}</span></td><td>${esc(plats)}</td><td>${esc(statuses[project.status].label)}</td><td>${esc(stateLabel)}</td><td>${esc(push)}</td><td>${esc(formatStars(project.stars))}</td><td>${esc(note)}</td></tr>`;
    })
    .join("");
  return `<div class="cmp-wrap"><table class="cmp-table"><thead><tr><th>项目 / 仓库</th><th>目标平台</th><th>完成度</th><th>仓库状态</th><th>最近推送</th><th>Star</th><th>对比要点</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function gamePage(game: Game) {
  const statusOrder = { playable: 0, beta: 1, experimental: 2 } as const;
  const sortedProjects = [...game.projects].sort(compareProjects);
  const activeProjects = sortedProjects.filter((project) => !project.repoState);
  const inactiveProjects = sortedProjects.filter((project) => project.repoState);
  const candidatePool = activeProjects.length ? activeProjects : sortedProjects;
  const recommended = [...candidatePool].sort(
    (a, b) =>
      statusOrder[a.status] - statusOrder[b.status] || b.stars - a.stars,
  )[0];
  const noindex = !isGameIndexable(game);

  const activeStatusCounts = {
    playable: activeProjects.filter((p) => p.status === "playable").length,
    beta: activeProjects.filter((p) => p.status === "beta").length,
    experimental: activeProjects.filter((p) => p.status === "experimental").length,
  };
  const activeStatusText =
    [
      activeStatusCounts.playable ? `${activeStatusCounts.playable} 个可玩` : "",
      activeStatusCounts.beta ? `${activeStatusCounts.beta} 个测试版` : "",
      activeStatusCounts.experimental ? `${activeStatusCounts.experimental} 个实验性` : "",
    ]
      .filter(Boolean)
      .join("、") || "暂未细分";

  const inactiveBreakdown = Object.entries(
    inactiveProjects.reduce<Record<string, number>>((acc, project) => {
      const key = project.repoState!;
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .map(([key, count]) => `${count} 个${repoStates[key as keyof typeof repoStates].label}`)
    .join("、");

  const pushDates = getProjectPushDates(game.projects);
  const latestPush = pushDates.length ? [...pushDates].sort().at(-1)! : null;
  const pushDays = latestPush
    ? daysBetween(siteConfig.updatedAt, latestPush)
    : null;
  const latestActivePushProject = activeProjects
    .filter((project) => Boolean(projectUpdates[project.repo]))
    .sort((a, b) =>
      (projectUpdates[b.repo] ?? "").localeCompare(projectUpdates[a.repo] ?? ""),
    )[0];

  const platformCards = platforms.map((platform) => {
    const supporting = sortedProjects.filter((project) =>
      project.platforms.includes(platform.id),
    );
    const live = supporting.filter((project) => !project.repoState);
    if (supporting.length === 0) {
      return `<div class="fact-card"><strong>${esc(platform.label)}</strong>当前收录的项目均未声明原生支持该平台。</div>`;
    }
    if (live.length === 0) {
      return `<div class="fact-card"><strong>${esc(platform.label)}</strong>仅有 ${supporting.length} 个已归档、停更或失效的旧项目曾声明支持，使用前需谨慎核实。</div>`;
    }
    const pCount = live.filter((p) => p.status === "playable").length;
    const bCount = live.filter((p) => p.status === "beta").length;
    const eCount = live.filter((p) => p.status === "experimental").length;
    const countsText = [
      pCount ? `${pCount} 个可玩` : "",
      bCount ? `${bCount} 个测试版` : "",
      eCount ? `${eCount} 个实验性` : "",
    ]
      .filter(Boolean)
      .join("、");
    const oldNote =
      supporting.length > live.length
        ? `（另有 ${supporting.length - live.length} 个已停更/归档项目）`
        : "";
    return `<div class="fact-card"><strong>${esc(platform.label)}</strong>${live.length} 个未停更项目（${countsText}）${oldNote}。</div>`;
  });

  const versionHintItems = sortedProjects
    .map((project) => ({
      project,
      hints: extractVersionHints(project.description),
    }))
    .filter((entry) => entry.hints.length > 0);

  const platformLabels = game.platforms
    .map((id) => platformMap.get(id)?.label ?? id)
    .join("、");
  const recommendedPlatforms = recommended.platforms
    .map((id) => platformMap.get(id)?.label ?? id)
    .join(" / ");
  const playablePlatforms = platforms
    .filter((platform) =>
      activeProjects.some(
        (project) =>
          project.platforms.includes(platform.id) && project.status === "playable",
      ),
    )
    .map((platform) => platform.label);

  const summaryHeadline = activeStatusCounts.playable
    ? `当前有 ${activeStatusCounts.playable} 个未停更且标注可玩的项目（共收录 ${game.projects.length} 个），覆盖 ${platformLabels || "暂无平台"}。`
    : `当前收录 ${game.projects.length} 个项目，尚无未停更项目被标注为“可玩”，整体仍处于测试或实验阶段。`;

  const paragraph1 = `《${game.titleZh}》（${game.titleEn}）原作于 ${game.year} 年登陆 ${game.console}，类型归类为${game.genre}，隶属于 ${game.series} 系列标签。截至 ${siteConfig.snapshotDate} 快照，本站共收录 ${game.projects.length} 个相关社区仓库：${activeProjects.length} 个未标记维护异常（完成度分布为 ${activeStatusText}）${
    inactiveProjects.length
      ? `，另有 ${inactiveBreakdown} 的项目已单独标注并排在后面`
      : "，其余项目均未标注归档、停更或失效"
  }；累计 Star 为 ${formatStars(game.stars)}${
    latestPush
      ? `。最近的一次代码推送快照为 ${latestPush}（距快照日约 ${pushDays} 天）`
      : ""
  }。`;

  const paragraph2 = `如果只打算先挑一个仓库尝试，编辑建议优先参考 ${recommended.titleZh}（${
    statuses[recommended.status].label
  }，支持 ${recommendedPlatforms}，Star ${formatStars(recommended.stars)}${
    projectUpdates[recommended.repo]
      ? `，最近推送 ${projectUpdates[recommended.repo]}`
      : ""
  }）。${
    playablePlatforms.length
      ? `当前已有标注为可玩的未停更项目覆盖 ${playablePlatforms.join("、")}；未列入的平台若显示只有实验性或测试分支，建议先确认自己是否接受兼容性风险。`
      : `目前没有平台拥有“未停更且可玩”的明确组合，说明本作的重编译生态还处在较早期阶段，适合以技术关注为主。`
  }${
    latestActivePushProject
      ? `从维护节奏看，活跃项目中最近更新的是 ${latestActivePushProject.titleZh}（${projectUpdates[latestActivePushProject.repo]}），遇到新驱动兼容问题时可优先关注它的更新记录。`
      : ""
  }`;

  const activeAndroid = activeProjects.filter((p) => p.platforms.includes("android"));
  const activeIos = activeProjects.filter((p) => p.platforms.includes("ios"));
  const androidIosAnswer = [
    activeAndroid.length
      ? `Android 方面有 ${activeAndroid.map((p) => `${p.titleZh}（${statuses[p.status].label}）`).join("、")} 声明支持`
      : "当前没有未停更项目声明支持 Android",
    activeIos.length
      ? `iOS / iPadOS 方面有 ${activeIos.map((p) => `${p.titleZh}（${statuses[p.status].label}）`).join("、")} 声明支持`
      : "当前没有未停更项目声明支持 iOS",
  ].join("；") + "。移动端构建往往需要自行导入 ROM/转储并在电脑或手机本地生成代码，安装前请阅读对应仓库的驱动与签名要求。";

  const versionAnswer = versionHintItems.length
    ? `项目说明中明确提到的区域、序列号或版本线索包括：${versionHintItems
        .slice(0, 4)
        .map(
          ({ project, hints }) => `${project.titleZh} 提到 ${hints.slice(0, 4).join("、")}`,
        )
        .join("；")}。请务必以仓库 README 的哈希或版本要求为准，不要混用不同区域或不同补丁版本的镜像。`
    : `收录说明里没有列出统一的序列号，但这不代表版本通用：${sortedProjects.length} 个项目各自可能有不同的区域与补丁版本限制，导入前请逐一核对原仓库 README 的校验要求。`;

  const inactiveNames = inactiveProjects
    .slice(0, 3)
    .map((project) => `${project.titleZh}（${repoStates[project.repoState!].label}）`)
    .join("、");
  const maintenanceAnswer = inactiveProjects.length
    ? `有 ${inactiveProjects.length} 个项目带有维护标签，例如 ${inactiveNames}${
        inactiveProjects.length > 3 ? " 等" : ""
      }。已归档或停更的仓库仍可能正常构建运行，但通常不会再修复新驱动带来的问题；标注“已过时”的项目建议优先查看原作者引导的新仓库。`
    : `截至快照核查，本作收录的 ${game.projects.length} 个仓库均未被标记为归档、停更、过时或 404 失效，维护状态相对正常；选择时仍可结合上方“最近推送”日期与 README 更新记录判断哪个分支最活跃。`;

  const seriesMatch = seriesList.find(
    (item) => item.name === game.series && isSeriesIndexable(item),
  );
  const seriesSlug = seriesMatch?.slug;

  const guide = getGameGuide(game.slug);

  const relatedPool = new Map<string, Game>();
  for (const item of games) {
    if (item.slug === game.slug) continue;
    const related =
      item.series === game.series ||
      item.category === game.category ||
      item.console === game.console;
    if (related) relatedPool.set(item.slug, item);
  }
  const related = [...relatedPool.values()]
    .sort(
      (a, b) =>
        Number(isGameIndexable(b)) - Number(isGameIndexable(a)) ||
        Number(a.series !== game.series) - Number(b.series !== game.series) ||
        b.stars - a.stars,
    )
    .slice(0, 12);

  const readLinks = [
    ...(game.projects.length >= 2
      ? [
          { slug: "multi-project-comparison-cases", label: "多项目同场横向对比案例集", tag: "横向案例" },
          { slug: "how-to-choose-a-port", label: "五步筛选适合自己的项目", tag: "选择指南" },
        ]
      : [
          { slug: "how-to-choose-a-port", label: "如何判断一个项目是否值得尝试", tag: "选择指南" },
          { slug: "what-is-static-recompilation", label: "静态重编译与反编译的区别", tag: "技术原理" },
        ]),
    ...(game.platforms.includes("android") || game.platforms.includes("ios")
      ? [{ slug: "target-platforms-guide", label: "五大目标平台实战差异对比", tag: "平台指南" }]
      : [{ slug: "recomp-troubleshooting", label: "黑屏、闪退与卡顿自助排查", tag: "故障排查" }]),
    { slug: "game-files-and-legal-notes", label: "游戏文件版本匹配与合规常识", tag: "合规说明" },
  ];

  const description = `${game.titleZh}（${game.titleEn}，${game.year}，${game.console}）静态重编译与原生移植项目汇总：收录 ${game.projects.length} 个社区项目，覆盖 ${platformLabels || "多平台"}，对比完成度、仓库维护状态、最近推送日期与适配版本要求。`;

  const body = `<main class="wrap"><nav class="crumb" aria-label="面包屑"><a href="/games">游戏库</a><span class="sep">/</span>${
    seriesSlug
      ? `<a href="/series/${seriesSlug}">${esc(game.series)}</a>`
      : `<span>${esc(game.series)}</span>`
  }<span class="sep">/</span><span>${esc(game.titleZh)}</span></nav><section class="hero"><div><h1>${esc(game.titleZh)}</h1><p class="en">${esc(game.titleEn)}</p><div class="meta">${statusSpan(game.status)}<span>${esc(game.year)}</span>${
    game.console !== "Nintendo Switch" ? `<span>${esc(game.console)}</span>` : ""
  }<span>${esc(game.genre)}</span><span class="stars">★ ${esc(formatStars(game.stars))}</span></div><p class="blurb">${esc(game.blurb)}</p><div class="conclusion"><strong>快速结论</strong><p>${esc(summaryHeadline)}</p><p>优先参考 <a href="${esc(repoUrl(recommended))}" target="_blank" rel="nofollow noopener noreferrer">${esc(recommended.titleZh)}</a> · ${esc(formatStars(recommended.stars))} Star · ${esc(statuses[recommended.status].label)} · ${esc(recommendedPlatforms)}</p></div><div class="chips">${game.platforms.map(platformChip).join("")}</div><div class="cta"><a class="btn" href="${esc(repoUrl(recommended))}" target="_blank" rel="nofollow noopener noreferrer">前往参考项目仓库 ↗</a>${recommended.host === "github" ? `<a class="btn ghost" href="${esc(switchRecompOpenUrl(recommended.repo))}" title="唤起 SwitchRecomp 桌面客户端查看推荐项目官方 Release（需安装客户端并在设置中启用网页唤起）">桌面端查看 Release</a>` : ""}${
    game.projects.length > 1
      ? `<a class="btn ghost" href="#projects">全部 ${game.projects.length} 个项目</a>`
      : ""
  }</div></div><div><img class="cover" src="${esc(game.image)}" alt="${esc(game.titleZh)} 游戏封面" width="800" height="450" loading="eager"></div></section><section class="section" id="overview"><h2>移植现状与数据概览</h2><div class="panel"><p class="body-p">${esc(paragraph1)}</p><p class="body-p">${esc(paragraph2)}</p></div><div class="facts-grid">${platformCards.join("")}</div>${
    versionHintItems.length
      ? `<div class="panel" style="margin-top:12px"><h3>适配版本与区域线索（摘自各项目公开说明）</h3><ul class="plain-list">${versionHintItems
          .map(
            ({ project, hints }) =>
              `<li><strong>${esc(project.titleZh)}</strong>：${esc(hints.join("、"))}</li>`,
          )
          .join("")}</ul></div>`
      : ""
  }</section>${
    sortedProjects.length >= 2
      ? `<section class="section" id="comparison"><h2>项目横向对比</h2><p class="section-sub">按维护状态与 Star 排序；“最近推送”来自 GitHub pushed_at 快照，日期越近通常代表代码仍在活跃变动。</p>${comparisonTable(sortedProjects)}</section>`
      : ""
  }<section class="section" id="projects"><h2>收录项目详情 <span class="count">${game.projects.length}</span></h2><p class="section-sub">点击项目标题可跳转到原作者的公开仓库；标注仓库状态的条目建议优先查看其他活跃分支。「桌面端打开」仅唤起 SwitchRecomp 客户端定位官方仓库 Releases（需在客户端设置中启用 switchrecomp:// 网页唤起，并在客户端内确认后下载，不含 ROM / 密钥）。</p><div class="list">${sortedProjects
    .map((project) => projectCard(project, recommended.id))
    .join("")}</div></section>${
    guide
      ? `<section class="section" id="guide"><h2>专属上手指南</h2><p class="section-sub">编辑针对本作的版本要求与分支选择补充说明。</p><div class="guide-grid"><div class="panel"><h3>前置准备</h3><ul>${guide.prerequisites
          .map((item) => `<li>${esc(item)}</li>`)
          .join("")}</ul></div><div class="panel"><h3>实用建议</h3>${guide.tips
          .map(
            (tip) =>
              `<p><strong>${esc(tip.title)}</strong>：${esc(tip.body)}</p>`,
          )
          .join("")}</div></div></section>`
      : ""
  }<section class="section" id="faq"><h2>关于本作的常见问题</h2><div class="qa-list"><div class="qa-item"><h3>《${esc(game.titleZh)}》在 Android 或 iPhone 上能玩吗？</h3><p>${esc(androidIosAnswer)}</p></div><div class="qa-item"><h3>使用重编译版需要哪个版本的游戏文件？</h3><p>${esc(versionAnswer)}</p></div><div class="qa-item"><h3>带维护状态标签的旧项目还能不能用？</h3><p>${esc(maintenanceAnswer)}</p></div></div></section>${
    related.length
      ? `<section class="section"><h2>相关游戏</h2><div class="related">${related
          .map(
            (item) =>
              `<a class="rel" href="/games/${item.slug}"><span style="color:var(--fg);font-size:12.5px">${esc(item.titleZh)}</span><span>${item.projects.length} 个项目</span></a>`,
          )
          .join("")}</div></section>`
      : ""
  }<section class="section"><h2>延伸阅读与使用规范</h2><p class="section-sub">理解状态标签与技术路线的原创指南，帮助你做出判断。</p><div class="related">${readLinks
    .map(
      (item) =>
        `<a class="rel" href="/articles/${item.slug}"><span style="color:var(--fg);font-size:12.5px">${esc(item.label)}</span><span>${esc(item.tag)}</span></a>`,
    )
    .join("")}<a class="rel" href="/about"><span style="color:var(--fg);font-size:12.5px">本站数据快照与状态判定说明</span><span>关于本站</span></a></div></section></main>`;

  return pageShell({
    title: `${game.titleZh} 移植与重编译项目对比 · ${siteConfig.name}`,
    description,
    canonical: `/games/${game.slug}`,
    image: game.image,
    imageAlt: `${game.titleZh} 游戏封面`,
    body,
    noindex,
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
          { "@type": "ListItem", position: 1, name: "游戏库", item: `${siteConfig.url}/games` },
          ...(seriesSlug
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: game.series,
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

function seriesPage(series: Series) {
  const topProjects = [...series.projects].sort(compareProjects).slice(0, 6);
  const activeSeriesProjects = series.projects.filter((p) => !p.repoState);
  const pushDates = getProjectPushDates(series.projects);
  const latestSeriesPush = pushDates.length ? [...pushDates].sort().at(-1)! : null;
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
        Number(isSeriesIndexable(b.series)) -
          Number(isSeriesIndexable(a.series)) ||
        b.sharedPlatforms - a.sharedPlatforms ||
        b.series.stars - a.series.stars,
    )
    .slice(0, 4);
  const platformLabels = series.platforms.length
    ? series.platforms.map((id) => platformMap.get(id)?.label ?? id).join("、")
    : "多平台";
  const description = `《${series.name}》系列原生重编译与移植索引：收录 ${series.games.length} 款游戏、${series.projects.length} 个社区项目，横向对比各代作品的项目数量、完成度、目标平台与最近推送时间。`;

  const seriesSummary = `本页汇总 ${series.name} 系列在站内收录的 ${series.games.length} 款游戏，共关联 ${series.projects.length} 个社区重编译与移植仓库（其中 ${activeSeriesProjects.length} 个未标记归档、停更或失效）。按完成度统计，本系列有 ${series.playableCount} 个项目被标注为可玩，覆盖目标平台 ${platformLabels}${
    latestSeriesPush ? `；系列内仓库最近一次推送快照为 ${latestSeriesPush}` : ""
  }。下方的对照表把同一系列各代作品放在同一张表里比较项目数量与最近维护日期，方便你判断哪一作的原生移植生态最成熟。`;

  const gameRows = series.games
    .map((game) => {
      const activeCount = game.projects.filter((p) => !p.repoState).length;
      const gamePushes = getProjectPushDates(game.projects);
      const lastPush = gamePushes.length ? [...gamePushes].sort().at(-1)! : "—";
      return `<tr><td><a class="tbl-game" href="/games/${game.slug}"><img src="${esc(game.image)}" alt="" width="64" height="36" loading="lazy"><span><strong>${esc(game.titleZh)}</strong><small>${esc(game.titleEn)}</small></span></a></td><td>${esc(game.year)}</td><td>${esc(game.console)}</td><td>${activeCount} / ${game.projects.length}</td><td>${esc(statuses[game.status].label)}</td><td>${esc(lastPush)}</td><td>${esc(formatStars(game.stars))}</td></tr>`;
    })
    .join("");

  const body = `<main class="wrap"><nav class="crumb" aria-label="面包屑"><a href="/games">游戏库</a><span class="sep">/</span><a href="/series">游戏系列</a><span class="sep">/</span><span>${esc(series.name)}</span></nav><section class="hero" style="display:block"><h1>${esc(series.name)}系列</h1><p class="lead">${esc(series.description)}</p></section><dl class="stats"><div class="stat"><dt>系列游戏</dt><dd>${series.games.length}</dd></div><div class="stat"><dt>移植项目</dt><dd>${series.projects.length}</dd></div><div class="stat"><dt>标注可玩</dt><dd>${series.playableCount}</dd></div><div class="stat"><dt>累计 Star</dt><dd>★ ${esc(formatStars(series.stars))}</dd></div></dl><section class="section" id="overview"><h2>系列移植生态概览</h2><div class="panel"><p class="body-p">${esc(seriesSummary)}</p></div></section><section class="section" id="games"><h2>系列游戏移植现状对照 <span class="count">${series.games.length}</span></h2><p class="section-sub">“项目数”列为 未停更项目数 / 收录总项目数；点击游戏名称进入该项目对比详情。</p><div class="cmp-wrap"><table class="cmp-table"><thead><tr><th>游戏</th><th>年份</th><th>原版平台</th><th>项目数</th><th>完成度</th><th>最近推送</th><th>Star</th></tr></thead><tbody>${gameRows}</tbody></table></div></section>${
    topProjects.length
      ? `<section class="section"><h2>系列热门项目</h2><div class="list">${topProjects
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
  }<section class="section"><h2>选择建议与阅读</h2><div class="related"><a class="rel" href="/articles/how-to-choose-a-port"><span style="color:var(--fg);font-size:12.5px">如何同场比较同一游戏的不同项目</span><span>选择指南</span></a><a class="rel" href="/articles/multi-project-comparison-cases"><span style="color:var(--fg);font-size:12.5px">多项目横向对比真实案例</span><span>案例研究</span></a></div></section></main>`;

  const topGame = series.games[0];
  return pageShell({
    title: `${series.name}系列游戏移植与重编译对照 · ${siteConfig.name}`,
    description,
    canonical: `/series/${series.slug}`,
    image: topGame.image,
    imageAlt: `${topGame.titleZh} 游戏封面`,
    body,
    noindex: !isSeriesIndexable(series),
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
          { "@type": "ListItem", position: 1, name: "游戏库", item: `${siteConfig.url}/games` },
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
let indexableGameCount = 0;
for (const game of games) {
  if (isGameIndexable(game)) indexableGameCount += 1;
  const html = gamePage(game);
  gameBytes += Buffer.byteLength(html);
  writeFileSync(join(GAMES_DIR, `${game.slug}.html`), html);
}
let seriesBytes = 0;
let indexableSeriesCount = 0;
for (const series of seriesList) {
  if (isSeriesIndexable(series)) indexableSeriesCount += 1;
  const html = seriesPage(series);
  seriesBytes += Buffer.byteLength(html);
  writeFileSync(join(SERIES_DIR, `${series.slug}.html`), html);
}

console.log(
  `静态详情页：游戏 ${games.length} 页（索引 ${indexableGameCount} / noindex ${games.length - indexableGameCount}）${(gameBytes / 1048576).toFixed(1)} MB，系列 ${seriesList.length} 页（索引 ${indexableSeriesCount} / noindex ${seriesList.length - indexableSeriesCount}）${(seriesBytes / 1048576).toFixed(1)} MB`,
);
