import Link from "@/components/app-link";
import { BookOpen, HelpCircle, ShieldCheck } from "lucide-react";
import { articles, faqs, type Article } from "@/lib/articles";

const featuredSlugs = [
  "multi-project-comparison-cases",
  "how-to-choose-a-port",
  "what-is-static-recompilation",
  "recomp-troubleshooting",
  "target-platforms-guide",
  "switch-recomp-2026-landscape",
];

export function HomeEditorial() {
  const featuredArticles = featuredSlugs
    .map((slug) => articles.find((item) => item.slug === slug))
    .filter((item): item is Article => Boolean(item));

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <div className="border-t border-border pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/[0.08] px-3 py-1 text-[11px] font-semibold text-brand">
              <BookOpen className="size-3.5" />
              专题与指南
            </span>
            <h2 className="mt-3 text-[24px] font-bold tracking-[-0.01em] sm:text-[28px]">
              先读懂重编译，再挑项目
            </h2>
            <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">
              我们撰写了多篇原创中文指南与数据观察：用真实收录数据解释静态重编译的原理、多分支横向对比案例、故障排查步骤、平台差异与仓库维护状态判定，帮助你避开失效仓库和旧教程。
            </p>
          </div>
          <Link
            href="/articles"
            prefetch={false}
            className="text-[12.5px] font-semibold text-brand hover:underline"
          >
            查看全部专题 →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {featuredArticles.map((article) => (
            <article
              key={article.slug}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-5"
            >
              <span className="text-[11px] text-muted-foreground">
                更新于 {article.updatedAt} · 约 {article.readingMinutes} 分钟阅读
              </span>
              <h3 className="mt-2 text-[16px] leading-snug font-bold tracking-tight">
                <Link
                  href={`/articles/${article.slug}`}
                  prefetch={false}
                  className="transition-colors hover:text-brand"
                >
                  {article.title}
                </Link>
              </h3>
              <p className="mt-2 flex-1 text-[12.5px] leading-6 text-muted-foreground">
                {article.description}
              </p>
              <Link
                href={`/articles/${article.slug}`}
                prefetch={false}
                className="mt-4 text-[12px] font-semibold text-brand hover:underline"
              >
                阅读全文 →
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <ShieldCheck className="size-4 text-brand" />
              真实仓库数据，不展示虚拟评分
            </h3>
            <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">
              SwitchRecomp 由独立开发者维护，不收录盗版下载或游戏文件。Star 与最近推送时间来自 GitHub 公开接口快照，状态标签基于项目 README 人工归纳并标注归档、失效、停更与过时情况；卡片和排序不使用虚构的用户评论或 AI 打分。
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium">
              <Link href="/about" prefetch={false} className="text-brand hover:underline">
                关于本站 →
              </Link>
              <Link href="/articles/how-we-curate" prefetch={false} className="text-muted-foreground hover:text-brand">
                收录方法白皮书
              </Link>
              <Link href="/contact" prefetch={false} className="text-muted-foreground hover:text-brand">
                联系我们
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <HelpCircle className="size-4 text-brand" />
              常见问题
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-muted-foreground">
              {faqs.slice(4, 7).map((item, index) => (
                <li key={item.question}>
                  <Link
                    href={`/faq#q-${index + 4}`}
                    prefetch={false}
                    className="transition-colors hover:text-brand"
                  >
                    · {item.question}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/faq"
              prefetch={false}
              className="mt-3 inline-flex text-[12.5px] font-medium text-brand hover:underline"
            >
              查看全部常见问题 →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
