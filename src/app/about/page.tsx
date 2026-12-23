import type { Metadata } from "next";
import Link from "@/components/app-link";
import { Info } from "lucide-react";
import { GithubIcon } from "@/components/brand-icons";
import { JsonLd } from "@/components/json-ld";
import { platforms, statuses } from "@/lib/projects";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "关于我们与收录说明",
  description:
    "了解 SwitchRecomp 的维护者、网站目标、收录范围、编辑原则、数据来源、免责声明与联系方式。",
  alternates: {
    canonical: "/about",
  },
};

const sections = [
  {
    id: "who",
    index: "01",
    title: "我们是谁",
    body: [
      "SwitchRecomp 由独立开发者 justjavac 创建与维护，是一个开源、非官方的中文项目索引站。我们的目标是把分散在 GitHub 与 GitLab 上的主机游戏静态重编译、匹配反编译与原生移植项目整理成可检索、可比较的中文资料库。",
      "本站与任天堂、索尼、微软、GitHub、GitLab 以及任何被收录项目的作者均无隶属、赞助或合作关系。站点的源代码与数据维护流程公开在 GitHub 仓库中，欢迎审查与贡献。",
    ],
  },
  {
    id: "scope",
    index: "02",
    title: "收录范围",
    body: [
      "本站以游戏为单位，收录将主机游戏带到 Windows、Linux、macOS、Android 或 iOS 的社区重编译与原生移植项目。项目来源限于公开可访问的 GitHub 与 GitLab 仓库，仓库名不必以 recomp 结尾。",
      "同一款游戏可能有多个社区项目，分别面向不同平台或采用不同的实现路线。本站将它们聚合到一个游戏页面，方便比较 Star 数、状态、平台支持与项目说明。",
      "本站不收录游戏 ROM、密钥、破解工具、盗版下载站或来源不明的整合包，也不托管任何项目源码与预编译二进制。",
    ],
  },
  {
    id: "editorial",
    index: "03",
    title: "编辑原则与数据来源",
    body: [
      `Star 数与最近推送时间通过 GitHub 公开接口定期同步，仓库归档与 404 状态由接口直接核实；目标平台与完成度状态由编辑阅读 README、Release 说明后归纳。当前数据快照为 ${siteConfig.snapshotDate}，Star 数会随时间变化，请以仓库页面为准。`,
      "项目状态（可玩 / 测试版 / 实验性）与仓库维护状态分开标注：已归档（GitHub 归档）、已过时（作者注明弃用、迁移或被后续实现取代）、停止维护（作者明确声明停更或停止开发）或仓库失效的项目会单独显示角标并排在后面。我们不会仅因推送时间久就把已完成作品判为停更。",
      "本站不提供也不展示虚构的用户评分、模拟评论或 AI 打分，卡片与排序只使用真实的 Star、推送时间、项目数与编辑状态标签。我们不会向被收录项目收取费用，也不接受以提升排名为目的的付费收录；专题文章为编辑原创撰写，引用公开资料时注明来源与快照日期。",
      "为控制聚合页面的整体内容质量，只有包含至少 2 个可对比项目（且至少有一个可用项目）或配有专门上手指南的游戏详情页、以及包含至少 2 款游戏的系列页才会被纳入搜索引擎索引与 Sitemap；其余信息较少的页面仍可正常浏览，但设置 noindex, follow。",
      "游戏封面取自任天堂官方商店公开宣传图、libretro 真实盒绘归档、官方商店或维基百科词条封面，版权归原权利人所有，仅用于识别与介绍作品。",
    ],
  },
  {
    id: "disclaimer",
    index: "04",
    title: "免责声明",
    body: [
      "所有项目均为社区粉丝作品。本站仅做索引与信息整理，不托管任何项目代码或游戏文件，也不提供获取游戏文件或规避版权保护的方法。",
      "仓库通常不包含游戏本体。使用前需要自行合法购买游戏并完成转储，同时遵守你所在地区的法律与游戏许可协议。因使用第三方项目或链接产生的风险由使用者自行承担。",
    ],
  },
  {
    id: "contact",
    index: "05",
    title: "纠错、贡献与版权处理",
    body: [
      "发现收录错误、失效链接、状态不准确或新的移植项目，欢迎在 GitHub 提交 Issue，说明游戏名称、仓库地址、支持平台与当前状态。",
      "如果你认为本站内容或图片侵犯了你的权利，请通过联系页面或 GitHub Issue 提供具体页面地址、权利依据与处理诉求，我们会在核实后尽快移除或调整。",
      "更多背景与使用说明可阅读本站的专题指南、常见问题、隐私政策与使用条款。",
    ],
  },
];

export default function AboutPage() {
  const aboutLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "关于 SwitchRecomp",
    url: `${siteConfig.url}/about`,
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      sameAs: [siteConfig.github, siteConfig.repository],
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <JsonLd data={aboutLd} />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <Info className="size-3.5" />
        关于本站
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        关于 SwitchRecomp
      </h1>
      <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
        {siteConfig.name} 是一个中文的主机游戏原生移植导航站。我们说明自己是谁、收录什么、如何标注状态，以及使用这些项目时需要注意的事项。
      </p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="border-t border-border pt-7"
          >
            <div className="flex items-baseline gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-md brand-gradient text-[10px] font-semibold text-white tabular-nums">
                {section.index}
              </span>
              <h2 className="text-[20px] font-bold tracking-tight">
                {section.title}
              </h2>
            </div>
            <div className="mt-3 space-y-3 pl-9">
              {section.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[14px] leading-7 text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 border-t border-border pt-7">
        <div className="flex items-baseline gap-3">
          <span className="grid size-6 shrink-0 place-items-center rounded-md brand-gradient text-[10px] font-semibold text-white tabular-nums">
            06
          </span>
          <h2 className="text-[20px] font-bold tracking-tight">状态与平台</h2>
        </div>
        <div className="mt-4 grid gap-4 pl-9 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-[12px] font-semibold text-muted-foreground">
              项目状态
            </h3>
            <ul className="mt-3 space-y-2.5">
              {(Object.keys(statuses) as Array<keyof typeof statuses>).map(
                (key) => (
                  <li
                    key={key}
                    className="flex items-center gap-2 text-[12px] text-muted-foreground"
                  >
                    <span
                      className={cn("size-1.5 rounded-full", statuses[key].dot)}
                    />
                    {statuses[key].label}
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-[12px] font-semibold text-muted-foreground">
              目标平台
            </h3>
            <ul className="mt-3 grid gap-2.5">
              {platforms.map((platform) => {
                const PlatformIcon = platform.icon;
                return (
                  <li
                    key={platform.id}
                    className="flex items-center gap-2 text-[12px] text-muted-foreground"
                  >
                    <PlatformIcon className="size-3.5" />
                    {platform.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
        <Link href="/articles" prefetch={false} className="hover:text-brand">
          专题与指南 →
        </Link>
        <Link href="/faq" prefetch={false} className="hover:text-brand">
          常见问题 →
        </Link>
        <Link href="/contact" prefetch={false} className="hover:text-brand">
          联系我们 →
        </Link>
        <Link href="/privacy" prefetch={false} className="hover:text-brand">
          隐私政策 →
        </Link>
        <Link href="/terms" prefetch={false} className="hover:text-brand">
          使用条款 →
        </Link>
      </div>

      <p className="mt-8 flex items-center gap-2 text-[11px] text-muted-foreground">
        <GithubIcon className="size-3.5" />
        {siteConfig.name} · 非官方粉丝项目 · {siteConfig.snapshotDate} 数据快照
      </p>
    </div>
  );
}
