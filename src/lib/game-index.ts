import type { GameConsole } from "@/lib/games";

export type SortId = "stars" | "updated" | "playable" | "projects";

export const PAGE_SIZE = 24;

export const sortOptions: { id: SortId; label: string }[] = [
  { id: "stars", label: "热度" },
  { id: "updated", label: "最近更新" },
  { id: "playable", label: "可玩优先" },
  { id: "projects", label: "项目数" },
];

export function shortConsole(console: GameConsole) {
  return console
    .replace("Nintendo Switch / Nintendo Switch 2", "Switch / Switch 2")
    .replace("Nintendo Switch 2", "Switch 2")
    .replace("Nintendo Switch", "Switch")
    .replace("Nintendo Entertainment System", "NES")
    .replace("Nintendo 64", "N64")
    .replace("Nintendo GameCube", "GameCube")
    .replace("Nintendo Wii U", "Wii U")
    .replace("Nintendo Wii", "Wii")
    .replace("Nintendo 3DS", "3DS")
    .replace("Nintendo DS", "NDS")
    .replace("Game Boy Advance", "GBA")
    .replace("PlayStation Portable", "PSP")
    .replace("PlayStation Vita", "PS Vita")
    .replace("PlayStation 4", "PS4")
    .replace("PlayStation 3", "PS3")
    .replace("PlayStation 2", "PS2")
    .replace("PlayStation", "PS1")
    .replace("Sega Saturn", "Saturn")
    .replace("Sega Master System", "Master System")
    .replace("Sega Game Gear", "Game Gear")
    .replace("Virtual Boy", "VB")
    .replace("Philips CD-i", "CD-i");
}
