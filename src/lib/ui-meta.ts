import {
  Apple,
  Banana,
  Car,
  CircleDot,
  Leaf,
  Monitor,
  Mountain,
  Music,
  Smartphone,
  Star,
  Sword,
  Swords,
  Tablet,
  Terminal,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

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
  { id: "simulation", label: "模拟经营", icon: Leaf },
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
