import type { Metadata } from "next";
import Link from "@/components/app-link";
import { BookOpen, Clock } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { articles } from "@/lib/articles";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "专题与指南",
  description:
    "SwitchRecomp 原创深度专题与实战指南：静态重编译原理、多项目横向案例拆解、常见故障排查、五大目标平台对比、游戏文件版本核对、术语表与收录方法白皮书。",
  alternates: {
    canonical: "/articles",
  },
};

export default function ArticlesPage() {
  const listLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "专题与指南",
    description:
      "关于主机游戏静态重编译、原生移植与项目选择的原创中文指南与数据观察文章。",
    url: `${siteConfig.url}/articles`,
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: `${siteConfig.url}/articles/${article.slug}`,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <JsonLd data={listLd} />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <BookOpen className="size-3.5" />
        专题与指南
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        读懂重编译，选对项目
      </h1>
      <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
        这里收录我们原创撰写并持续维护的中文指南与数据观察，涵盖技术原理对比、多分支横向案例拆解、故障排查步骤、目标平台实战、游戏文件版本核对、术语参考与收录方法白皮书。文章内的统计数字直接来自当前库快照，配有对比表格与可核实的项目链接。
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="flex h-full flex-col rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span>更新于 {article.updatedAt}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" />
                约 {article.readingMinutes} 分钟阅读
              </span>
            </div>
            <h2 className="mt-2 text-[18px] leading-snug font-bold tracking-tight">
              <Link
                href={`/articles/${article.slug}`}
                prefetch={false}
                className="transition-colors hover:text-brand"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-[13px] leading-6 text-muted-foreground">
              {article.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border px-2 py-0.5 text-[10.5px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
            <Link
              href={`/articles/${article.slug}`}
              prefetch={false}
              className="mt-4 text-[12.5px] font-semibold text-brand hover:underline"
            >
              阅读全文 →
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card px-5 py-4 text-[13px] leading-7 text-muted-foreground">
        刚接触这个领域？可以先读
        <Link
          href="/articles/what-is-static-recompilation"
          prefetch={false}
          className="mx-1 font-medium text-foreground hover:text-brand"
        >
          《静态重编译是什么》
        </Link>
        ，再看一组真实的
        <Link
          href="/articles/multi-project-comparison-cases"
          prefetch={false}
          className="mx-1 font-medium text-foreground hover:text-brand"
        >
          《多项目横向对比案例》
        </Link>
        ，然后回到
        <Link
          href="/games"
          prefetch={false}
          className="mx-1 font-medium text-foreground hover:text-brand"
        >
          游戏库
        </Link>
        或
        <Link
          href="/faq"
          prefetch={false}
          className="mx-1 font-medium text-foreground hover:text-brand"
        >
          常见问题
        </Link>
        按设备筛选项目。
      </div>
    </div>
  );
}
