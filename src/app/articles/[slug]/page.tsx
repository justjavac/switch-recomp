import type { Metadata } from "next";
import Link from "@/components/app-link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock, List } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { articles, getArticle } from "@/lib/articles";
import { featuredGame } from "@/lib/games";
import { siteConfig } from "@/lib/site";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.description,
    keywords: article.tags,
    alternates: {
      canonical: `/articles/${article.slug}`,
    },
    openGraph: {
      title: `${article.title} · ${siteConfig.name}`,
      description: article.description,
      url: `/articles/${article.slug}`,
      type: "article",
      locale: "zh_CN",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [siteConfig.github],
      tags: article.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} · ${siteConfig.name}`,
      description: article.description,
      images: [featuredGame.image],
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = articles
    .filter((item) => item.slug !== article.slug)
    .slice(0, 4);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "zh-CN",
    mainEntityOfPage: `${siteConfig.url}/articles/${article.slug}`,
    author: {
      "@type": "Person",
      name: "justjavac",
      url: siteConfig.github,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    keywords: article.tags.join(", "),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "首页",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "专题与指南",
        item: `${siteConfig.url}/articles`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${siteConfig.url}/articles/${article.slug}`,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <JsonLd data={[articleLd, breadcrumbLd]} />
      <nav
        aria-label="面包屑"
        className="text-[12px] leading-6 text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          首页
        </Link>
        <span className="mx-2 text-border">/</span>
        <Link
          href="/articles"
          prefetch={false}
          className="transition-colors hover:text-foreground"
        >
          专题与指南
        </Link>
        <span className="mx-2 text-border">/</span>
        <span className="text-foreground">{article.title}</span>
      </nav>

      <header className="mt-6">
        <div className="flex flex-wrap gap-1.5">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[10.5px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
        <h1 className="mt-3 text-[2rem] leading-tight font-bold tracking-[-0.01em] sm:text-[2.4rem]">
          {article.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
          <span>作者：justjavac</span>
          <span>发布：{article.publishedAt}</span>
          <span>更新：{article.updatedAt}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            约 {article.readingMinutes} 分钟阅读
          </span>
        </div>
        <p className="mt-5 border-l-2 border-brand/60 pl-4 text-[14.5px] leading-[1.9] text-foreground/80">
          {article.lead}
        </p>
      </header>

      <nav
        aria-label="文章目录"
        className="mt-8 rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex items-center gap-2 text-[12.5px] font-semibold text-foreground">
          <List className="size-3.5 text-brand" />
          本文目录
        </div>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[12.5px] leading-6">
          {article.sections.map((section, index) => (
            <li key={section.heading}>
              <a
                href={`#sec-${index}`}
                className="text-muted-foreground transition-colors hover:text-brand"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-9 space-y-10">
        {article.sections.map((section, index) => (
          <section
            key={section.heading}
            id={`sec-${index}`}
            className="scroll-mt-24"
          >
            <h2 className="text-[20px] font-bold tracking-tight text-foreground">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-3.5 text-[14px] leading-[2] text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-2.5 text-[14px] leading-[1.9] text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.table ? (
              <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full min-w-[600px] border-collapse text-left text-[12.5px] leading-6">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {section.table.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="px-3.5 py-2.5 font-semibold text-foreground"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80">
                    {section.table.rows.map((row, rowIndex) => (
                      <tr
                        key={`${section.heading}-row-${rowIndex}`}
                        className="align-top"
                      >
                        {row.map((cell, cellIndex) =>
                          cellIndex === 0 ? (
                            <th
                              key={cellIndex}
                              scope="row"
                              className="px-3.5 py-3 font-medium text-foreground/90"
                            >
                              {cell}
                            </th>
                          ) : (
                            <td
                              key={cellIndex}
                              className="px-3.5 py-3 text-muted-foreground"
                            >
                              {cell}
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {section.afterTableParagraphs?.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-3.5 text-[14px] leading-[2] text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            {section.links?.length ? (
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {section.links.map((item) => {
                  const isExternal = item.href.startsWith("http");
                  const inner = (
                    <>
                      <span className="flex items-start justify-between gap-2 text-[13px] font-semibold text-foreground group-hover:text-brand">
                        <span>{item.label}</span>
                        {isExternal ? (
                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                        ) : null}
                      </span>
                      {item.note ? (
                        <span className="mt-1 block text-[12px] leading-5 text-muted-foreground">
                          {item.note}
                        </span>
                      ) : null}
                    </>
                  );
                  return isExternal ? (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="group rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-brand/40"
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      className="group rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-brand/40"
                    >
                      {inner}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </section>
        ))}
      </div>

      <aside className="mt-12 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[14px] font-semibold text-foreground">
          关于作者与数据来源
        </h2>
        <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">
          本文由独立开发者 justjavac 撰写维护，站点源码与收录数据公开在 GitHub 仓库（{siteConfig.repositoryLabel}）。文中引用的 Star、仓库状态与最近推送时间基于 {siteConfig.snapshotDate} 数据快照，具体兼容性与构建要求请以各项目原仓库 README 与 Release 说明为准。本站不展示虚构的用户评分或模拟评论。
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium">
          <a
            href={siteConfig.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand hover:underline"
          >
            查看开源仓库 →
          </a>
          <Link href="/about" prefetch={false} className="text-muted-foreground hover:text-brand">
            收录与编辑说明
          </Link>
          <Link href="/contact" prefetch={false} className="text-muted-foreground hover:text-brand">
            纠错与反馈
          </Link>
        </div>
      </aside>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[14px] font-semibold">继续阅读</h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/articles/${item.slug}`}
              prefetch={false}
              className="text-[13px] leading-6 text-muted-foreground transition-colors hover:text-brand"
            >
              → {item.title}
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-muted-foreground">
          <Link href="/faq" prefetch={false} className="hover:text-brand">
            常见问题解答
          </Link>
          <Link href="/about" prefetch={false} className="hover:text-brand">
            关于本站与收录说明
          </Link>
          <Link href="/games" prefetch={false} className="hover:text-brand">
            进入游戏库
          </Link>
        </div>
      </div>
    </article>
  );
}
