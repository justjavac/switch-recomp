import type { Metadata } from "next";
import Link from "@/components/app-link";
import { GithubIcon } from "@/components/brand-icons";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "联系我们",
  description:
    "联系 SwitchRecomp 维护者：提交项目补充、纠错、失效链接反馈、版权与内容下架请求的渠道。",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  const contactLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "联系我们",
    url: `${siteConfig.url}/contact`,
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
      <JsonLd data={contactLd} />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <GithubIcon className="size-3.5" />
        联系我们
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        反馈、纠错与版权处理
      </h1>
      <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
        SwitchRecomp 由 justjavac 独立维护，是开源、非官方的社区索引项目。所有反馈都通过 GitHub 公开渠道处理，方便追踪与留档。
      </p>

      <div className="mt-9 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[15px] font-semibold">提交问题或建议</h2>
          <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
            发现失效链接、错误状态、缺失游戏或想推荐新项目，请在 GitHub 仓库提交 Issue。建议附上页面地址、问题描述与可核实的参考链接。
          </p>
          <a
            href={`${siteConfig.repository}/issues/new`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex text-[12.5px] font-semibold text-brand hover:underline"
          >
            打开 GitHub Issue →
          </a>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-[15px] font-semibold">版权与内容下架</h2>
          <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
            如果你认为页面内容或封面图片侵犯了你的权利，请通过 Issue 或维护者主页联系，并提供具体页面、权利依据与处理诉求。核实后会尽快移除或调整。
          </p>
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex text-[12.5px] font-semibold text-brand hover:underline"
          >
            访问维护者 GitHub 主页 →
          </a>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[15px] font-semibold">提交前请先确认</h2>
        <ul className="mt-3 space-y-2 text-[13px] leading-7 text-muted-foreground">
          <li>· 游戏文件、ROM 下载、破解或规避版权保护的请求不在本站处理范围内。</li>
          <li>· 项目本身的 Bug、构建失败或兼容性问题，请直接到对应 GitHub / GitLab 仓库反馈。</li>
          <li>· 涉及隐私数据或广告同意的问题，请先阅读隐私政策，并在 Issue 中说明具体页面。</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px]">
          <Link href="/about" prefetch={false} className="text-muted-foreground hover:text-brand">
            关于本站 →
          </Link>
          <Link href="/privacy" prefetch={false} className="text-muted-foreground hover:text-brand">
            隐私政策 →
          </Link>
          <Link href="/terms" prefetch={false} className="text-muted-foreground hover:text-brand">
            使用条款 →
          </Link>
        </div>
      </section>
    </div>
  );
}
