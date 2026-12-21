import type { Metadata } from "next";
import Link from "@/components/app-link";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "隐私政策",
  description:
    "SwitchRecomp 的隐私政策：我们收集哪些信息、Cookie 与本地存储、Google AdSense 广告与同意管理、数据权利及联系方式。",
  alternates: {
    canonical: "/privacy",
  },
};

const sections: {
  id: string;
  title: string;
  body?: string[];
  bullets?: string[];
}[] = [
  {
    id: "overview",
    title: "概述",
    body: [
      "本隐私政策说明 SwitchRecomp（recomp.denohub.com，以下简称“本站”）在你访问和使用本站时如何处理信息。本站是一个非官方、独立维护的开源项目索引站，不要求注册账户，也不收集姓名、邮箱、手机号等个人身份信息。",
      "访问本站即表示你已阅读本政策。如果你不同意其中内容，请停止使用本站，或通过浏览器设置限制 Cookie 与本地存储。",
    ],
  },
  {
    id: "collect",
    title: "我们收集与处理的信息",
    body: [
      "基础访问日志：托管与 CDN 服务商可能记录 IP 地址、请求路径、访问时间、浏览器类型与设备信息，用于安全防护、故障排查和容量统计，不用于识别个人身份。",
      "本地存储：站点使用浏览器 localStorage 保存浅色 / 深色主题偏好、Cookie 同意选择，以及你在交互页面主动收藏或最近浏览的游戏记录。这些数据保存在你的设备上，不会上传到本站服务器。",
      "访问统计：站点使用百度统计了解页面访问量，相关脚本仅在你同意后加载；拒绝同意不会影响页面浏览与项目链接访问。",
      "我们不会主动收集你的精确位置、通讯录、支付信息或生物识别信息，也不会要求你提供账户密码。",
    ],
  },
  {
    id: "cookies",
    title: "Cookie 与广告同意",
    body: [
      "本站使用 Google AdSense 展示广告。Google 及其合作伙伴可能使用 Cookie 或类似技术，根据你访问本站和其他网站的情况投放、限制和衡量广告。",
      "首次访问时，页面底部会显示 Cookie 同意横幅。在你作出选择前，我们通过 Google Consent Mode 将广告与统计相关存储默认设为拒绝；选择“接受全部”后才会启用个性化广告相关 Cookie，选择“仅必要”则只保留站点运行所需的存储。你可以随时点击页面底部的“Cookie 设置”重新选择。",
      "你可以通过 Google 广告设置（adssettings.google.com）、aboutads.info 或 youronlinechoices.eu 管理个性化广告与第三方广告 Cookie；关闭个性化广告后你仍会看到广告，但相关性会降低。",
    ],
  },
  {
    id: "adsense",
    title: "Google AdSense 与第三方广告",
    body: [
      `本站通过 Google AdSense 展示广告，发布商 ID 为 ca-pub-5061364613986259。广告由 Google 及其合作伙伴提供，本站不直接控制具体广告内容，也不会因你点击广告而获得你的个人信息。`,
      "第三方广告供应商（包括 Google）可能使用 DoubleClick DART Cookie 或类似标识符，在本站及其他网站展示基于用户兴趣的广告。Google 如何使用广告 Cookie 的说明可参阅 Google 广告与隐私政策页面（policies.google.com/technologies/ads）。",
      "广告收入用于覆盖域名、构建与维护成本。如果未来增加赞助或联盟链接，会在页面中明确标注，并同步更新本政策。",
    ],
  },
  {
    id: "sharing",
    title: "信息共享与出售",
    body: [
      "本站不会出售、出租或交易你的个人信息。除广告平台按其自身隐私政策处理 Cookie 与设备信息、托管服务商为提供基础服务处理访问日志外，我们不会主动向第三方共享你的信息。",
      "如法律要求或为保护本站、用户或公众的合法权益，我们可能在必要范围内配合有权机关的合法请求。",
    ],
  },
  {
    id: "rights",
    title: "你的权利与选择",
    bullets: [
      "清除或修改本地偏好：可在浏览器设置中删除本站的本地存储与 Cookie。",
      "撤回广告同意：点击页面底部“Cookie 设置”重新选择，或将浏览器设为阻止第三方 Cookie。",
      "访问、更正或删除请求：如果你认为本站持有与你相关的信息，可通过联系页面提交请求，我们会在核实后处理。",
      "EEA / UK / 瑞士用户可依据适用法律行使访问、更正、删除、限制处理与反对处理等权利；加州用户可了解我们不出售个人信息。",
    ],
  },
  {
    id: "third-party",
    title: "第三方链接",
    body: [
      "游戏详情页与文章会跳转到 GitHub、GitLab 等第三方站点，这些站点有自己的隐私政策与数据处理方式。本站无法控制第三方站点的内容与行为，访问前请自行查阅其政策。",
      "游戏封面取自任天堂官方商店页面的公开宣传图，版权归原权利人所有，仅用于识别与介绍对应作品。",
    ],
  },
  {
    id: "retention",
    title: "数据保留、安全与儿童隐私",
    body: [
      "访问日志由托管与 CDN 服务商按其保留策略保存，通常仅用于短期安全与运维分析。本站不建立用户画像数据库。",
      "本站面向普通玩家与技术爱好者，不面向 13 岁以下儿童，也不会主动收集儿童个人信息。如监护人发现儿童向本站提供了个人信息，可通过联系页面申请删除。",
    ],
  },
  {
    id: "updates",
    title: "政策更新与联系我们",
    body: [
      "我们可能根据功能变化或法律要求更新本政策，更新后的版本会发布在本页面并标注最后更新日期。重大变化会在站点显著位置提示。",
      "对收录内容、版权或隐私有疑问，可以通过联系页面或 GitHub 仓库 Issue 与维护者联系。",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">
        <ShieldCheck className="size-3.5" />
        隐私政策
      </span>
      <h1 className="mt-3.5 text-[2rem] font-bold tracking-[-0.01em] sm:text-[2.5rem]">
        你的数据如何被使用
      </h1>
      <p className="mt-3 text-[14px] leading-7 text-muted-foreground">
        最后更新：2026.12.21 · 适用于 {siteConfig.url.replace(/^https?:\/\//, "")}
      </p>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.title} id={section.id}>
            <h2 className="text-[17px] font-semibold tracking-tight">
              {section.title}
            </h2>
            <div className="mt-2 space-y-2">
              {section.body?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-[13.5px] leading-7 text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="space-y-2">
                  {section.bullets.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 text-[13.5px] leading-7 text-muted-foreground"
                    >
                      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-border bg-card/40 p-4 text-[13px] leading-7 text-muted-foreground">
        <span>联系方式：</span>
        <a
          href={`${siteConfig.repository}/issues/new`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          GitHub Issue
        </a>
        <Link href="/contact" prefetch={false} className="hover:text-foreground">
          联系页面
        </Link>
        <a href="#" data-consent-reset className="hover:text-foreground">
          Cookie 设置
        </a>
      </div>
    </div>
  );
}
