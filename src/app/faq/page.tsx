import type { Metadata } from "next";
import Link from "@/components/app-link";
import { HelpCircle } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { faqs } from "@/lib/articles";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "常见问题",
  description:
    "关于 SwitchRecomp 的常见问题：网站定位、游戏文件、项目状态、数据更新、纠错与下架联系方式。",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${siteConfig.url}/faq`,
    inLanguage: "zh-CN",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <JsonLd data={faqLd} />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <HelpCircle className="size-3.5" />
        常见问题
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        你可能想知道的事
      </h1>
      <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.9] text-muted-foreground">
        下面整理了读者最常问的问题。如果你的疑问不在其中，可以通过
        <Link href="/contact" prefetch={false} className="mx-1 font-medium text-foreground hover:text-brand">
          联系页面
        </Link>
        告诉我们。
      </p>

      <div className="mt-9 divide-y divide-border border-y border-border">
        {faqs.map((item, index) => (
          <section key={item.question} id={`q-${index}`} className="scroll-mt-24 py-5">
            <h2 className="text-[16px] font-semibold tracking-tight">
              {item.question}
            </h2>
            <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">
              {item.answer}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
        <Link href="/articles" prefetch={false} className="hover:text-brand">
          阅读专题与指南 →
        </Link>
        <Link href="/about" prefetch={false} className="hover:text-brand">
          关于本站 →
        </Link>
        <Link href="/privacy" prefetch={false} className="hover:text-brand">
          隐私政策 →
        </Link>
        <Link href="/terms" prefetch={false} className="hover:text-brand">
          使用条款 →
        </Link>
      </div>
    </div>
  );
}
