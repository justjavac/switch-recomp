import Link from "@/components/app-link";
import { BookOpen, HelpCircle, ShieldCheck } from "lucide-react";
import { articles, faqs } from "@/lib/articles";

export function HomeEditorial() {
  const featuredArticles = articles.slice(0, 3);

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
              我们整理了原创中文指南，解释静态重编译的原理、项目状态的含义、游戏文件与版权边界，以及不同目标平台该怎么选。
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
                {article.publishedAt} · {article.readingMinutes} 分钟阅读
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
              关于本站与编辑原则
            </h3>
            <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">
              SwitchRecomp 由独立开发者维护，不向项目收费，不收录盗版下载或游戏文件。数据来自公开仓库快照，状态标签基于项目文档与公开信息归纳。你可以查看完整收录说明、联系反馈纠错或申请内容下架。
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium">
              <Link href="/about" prefetch={false} className="text-brand hover:underline">
                关于本站 →
              </Link>
              <Link href="/contact" prefetch={false} className="text-muted-foreground hover:text-brand">
                联系我们
              </Link>
              <Link href="/terms" prefetch={false} className="text-muted-foreground hover:text-brand">
                使用条款
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <HelpCircle className="size-4 text-brand" />
              常见问题
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-6 text-muted-foreground">
              {faqs.slice(0, 3).map((item) => (
                <li key={item.question}>· {item.question}</li>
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
