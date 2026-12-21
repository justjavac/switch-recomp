import type { Metadata } from "next";
import Link from "@/components/app-link";
import { FileText } from "lucide-react";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "使用条款",
  description:
    "SwitchRecomp 使用条款：网站定位、信息准确性、第三方链接、版权与下架、广告与责任限制。",
  alternates: {
    canonical: "/terms",
  },
};

const sections = [
  {
    title: "1. 网站定位",
    body: [
      "SwitchRecomp 是一个非官方、独立维护的社区项目索引站，用于整理公开仓库中的主机游戏静态重编译与原生移植项目信息。本站与任天堂、索尼、微软、GitHub、GitLab 及任何被收录项目的作者均无隶属、赞助或合作关系。",
      "本站不提供游戏文件、ROM、密钥、破解工具或规避技术措施的方法，也不托管任何项目源码与预编译二进制。",
    ],
  },
  {
    title: "2. 信息准确性",
    body: [
      "页面中的项目状态、支持平台、Star 数与仓库地址来自公开资料的定期快照，可能存在延迟、遗漏或判断偏差。所有信息仅供参考，实际功能与兼容性请以原仓库的 README、Release 与 Issue 为准。",
      "我们会尽力修正错误与失效链接，但不对信息的完整性、及时性或适用性作出任何明示或默示保证。",
    ],
  },
  {
    title: "3. 第三方链接与项目",
    body: [
      "本站包含指向 GitHub、GitLab 及其他第三方站点的链接。这些站点的内容、安全性与隐私做法由相应运营者负责，访问第三方链接所产生的风险由你自行承担。",
      "被收录不代表本站对项目的合法性、稳定性、安全性或用途作出认可。下载、构建或运行任何第三方项目前，请自行评估风险并遵守当地法律与游戏许可协议。",
    ],
  },
  {
    title: "4. 版权与下架",
    body: [
      "游戏名称、封面与商标归各自权利人所有；本站使用封面仅用于识别与介绍对应作品。如果你认为本站内容侵犯了你的权利，请通过联系页面提交具体页面、权利依据与处理诉求，我们会在核实后移除或调整。",
      "指向第三方仓库的代码与资产由仓库作者负责；如仓库本身存在侵权问题，也建议通过对应平台的官方渠道举报。",
    ],
  },
  {
    title: "5. 广告与隐私",
    body: [
      "本站通过第三方广告平台展示广告，以覆盖域名、构建与维护成本。广告内容由广告平台及其合作伙伴提供，本站不控制具体广告，也不因你点击广告而获取你的个人信息。",
      "关于 Cookie、广告同意与数据处理方式，请阅读本站隐私政策。你可以随时通过页面底部的 Cookie 设置入口调整同意选择。",
    ],
  },
  {
    title: "6. 责任限制与条款变更",
    body: [
      "在法律允许的最大范围内，本站维护者不对因使用或无法使用本站信息、第三方链接或社区项目而产生的任何直接或间接损失承担责任。",
      "我们可能根据运营需要更新本条款，更新后的条款自发布在本页面之日起生效。继续使用本站即视为接受更新后的条款。",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <FileText className="size-3.5" />
        使用条款
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        使用本站前请了解
      </h1>
      <p className="mt-3 text-[14px] leading-7 text-muted-foreground">
        最后更新：2026.12.21
      </p>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-[17px] font-semibold tracking-tight">
              {section.title}
            </h2>
            <div className="mt-2 space-y-2">
              {section.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[13.5px] leading-7 text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
        <Link href="/about" prefetch={false} className="hover:text-brand">
          关于本站 →
        </Link>
        <Link href="/privacy" prefetch={false} className="hover:text-brand">
          隐私政策 →
        </Link>
        <Link href="/contact" prefetch={false} className="hover:text-brand">
          联系我们 →
        </Link>
        <a href={siteConfig.repository} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
          开源仓库 →
        </a>
      </div>
    </div>
  );
}
