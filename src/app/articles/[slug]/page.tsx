import type { Metadata } from "next";
import Link from "@/components/app-link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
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
    .slice(0, 3);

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
            {article.readingMinutes} 分钟阅读
          </span>
        </div>
        <p className="mt-5 border-l-2 border-brand/60 pl-4 text-[14.5px] leading-[1.9] text-foreground/80">
          {article.lead}
        </p>
      </header>

      <div className="mt-9 space-y-8">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-[20px] font-bold tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-3 text-[14px] leading-[1.95] text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 space-y-2">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-2 text-[14px] leading-[1.85] text-muted-foreground"
                  >
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[14px] font-semibold">继续浏览</h2>
        <div className="mt-3 grid gap-2">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/articles/${item.slug}`}
              prefetch={false}
              className="text-[13px] text-muted-foreground transition-colors hover:text-brand"
            >
              → {item.title}
            </Link>
          ))}
          <Link
            href="/faq"
            prefetch={false}
            className="text-[13px] text-muted-foreground transition-colors hover:text-brand"
          >
            → 常见问题解答
          </Link>
          <Link
            href="/about"
            prefetch={false}
            className="text-[13px] text-muted-foreground transition-colors hover:text-brand"
          >
            → 关于本站与收录说明
          </Link>
        </div>
      </div>
    </article>
  );
}
