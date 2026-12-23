export const siteConfig = {
  name: "SwitchRecomp",
  title: "SwitchRecomp · 游戏静态重编译与原生移植库",
  description:
    "面向中文玩家的主机游戏静态重编译与原生移植索引站，收录 Switch、PlayStation、Xbox、任天堂各世代与街机平台的社区项目，提供真实目标平台、项目状态、仓库维护状态、最近推送时间与横向对比。",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://recomp.denohub.com"
  ).replace(/\/+$/, ""),
  github: "https://github.com/justjavac",
  githubLabel: "github.com/justjavac",
  repository: "https://github.com/justjavac/switch-recomp",
  repositoryLabel: "justjavac/switch-recomp",
  updatedAt: "2026-12-23",
  snapshotDate: "2026.12.23",
};
