import {
  Apple,
  Banana,
  Car,
  CircleDot,
  Leaf,
  Monitor,
  Mountain,
  Music,
  PartyPopper,
  Smartphone,
  Star,
  Sword,
  Swords,
  Tablet,
  Terminal,
  Trophy,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "./site";

export type CategoryId =
  | "zelda"
  | "mario"
  | "pokemon"
  | "action"
  | "rpg"
  | "fighting"
  | "donkey-kong"
  | "racing"
  | "rhythm"
  | "simulation"
  | "sports"
  | "party";

export type CategoryFilterId = "all" | CategoryId;
export type PlatformId = "windows" | "linux" | "macos" | "android" | "ios";
export type PlatformFilterId = "all" | PlatformId;
export type StatusId = "playable" | "beta" | "experimental";
export type RepoStateId =
  | "archived"
  | "missing"
  | "unmaintained"
  | "outdated";

export const categories: {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "zelda", label: "塞尔达传说", icon: Sword },
  { id: "mario", label: "马力欧", icon: Star },
  { id: "pokemon", label: "宝可梦", icon: CircleDot },
  { id: "action", label: "动作冒险", icon: WandSparkles },
  { id: "rpg", label: "角色扮演", icon: Mountain },
  { id: "fighting", label: "格斗", icon: Swords },
  { id: "donkey-kong", label: "咚奇刚", icon: Banana },
  { id: "racing", label: "竞速", icon: Car },
  { id: "rhythm", label: "音乐节奏", icon: Music },
  { id: "simulation", label: "生活模拟", icon: Leaf },
  { id: "sports", label: "体育", icon: Trophy },
  { id: "party", label: "派对", icon: PartyPopper },
];

export const platforms: {
  id: PlatformId;
  label: string;
  icon: LucideIcon;
  short: string;
}[] = [
  { id: "windows", label: "Windows", icon: Monitor, short: "Win" },
  { id: "linux", label: "Linux", icon: Terminal, short: "Linux" },
  { id: "macos", label: "macOS", icon: Apple, short: "Mac" },
  { id: "android", label: "Android", icon: Smartphone, short: "Android" },
  { id: "ios", label: "iOS / iPadOS", icon: Tablet, short: "iOS" },
];

export const statuses: Record<StatusId, { label: string; dot: string }> = {
  playable: { label: "可玩", dot: "bg-emerald-500" },
  beta: { label: "测试版", dot: "bg-amber-500" },
  experimental: { label: "实验性", dot: "bg-sky-500" },
};

export function formatStars(stars: number) {
  if (stars >= 1000) {
    return `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(stars);
}

export const repoStates: Record<
  RepoStateId,
  { label: string; hint: string }
> = {
  archived: { label: "已归档", hint: "上游仓库已归档，仍可构建但不再维护" },
  missing: { label: "仓库失效", hint: "上游仓库当前无法访问，可能已删除或转为私有" },
  unmaintained: {
    label: "停止维护",
    hint: "作者已声明停止维护或停止开发，建议优先选择仍维护的项目",
  },
  outdated: {
    label: "已过时",
    hint: "作者已标注过时、弃用或已被其他实现取代，建议优先查看最新版本或后续项目",
  },
};

export function repoUrl(project: { host: string; repo: string }) {
  return `https://${project.host}.com/${project.repo}`;
}

export function repoAddress(project: { host: string; repo: string }) {
  return `${project.host}.com/${project.repo}`;
}

export function formatUpdateDate(updatedAt: string) {
  const updated = Date.parse(`${updatedAt}T00:00:00Z`);
  const snapshot = Date.parse(`${siteConfig.updatedAt}T00:00:00Z`);

  if (!Number.isFinite(updated) || !Number.isFinite(snapshot)) {
    return updatedAt.slice(5).replace("-", "/");
  }

  const days = Math.round((snapshot - updated) / 86_400_000);

  if (days <= 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days} 天前`;

  return updatedAt.slice(5).replace("-", "/");
}
