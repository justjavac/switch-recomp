---
name: add-recomp-games-queue
description: Queue-driven pipeline to batch-add recompilation projects from GitHub repos. Use when asked to add "more games", "more projects", or a batch of recomp entries. Feeds multiple repos at once → dedup → fetch → suggest data → human confirm → apply covers → validate → commit.
---

# 队列式重编译项目流水线

一次性处理 6–20 个 GitHub 仓库：自动去重、抓取元数据、推断游戏信息、批量生成 games/projects/comparisons 数据、合成封面、全流水线校验与提交。

## 适用场景

- "继续添加更多游戏"
- "再找 X 个 Xbox 360 重编译项目"
- "把 Y 作者的全部仓库加进去"
- "从 issue 里的 repo 列表批量入库"

## 前提

已安装并登录 `gh`，路径在 `D:\Code\*` 下（当前仓库默认 `justjavac` 账号）。

## 流水线

### Step 0. 切账号 + 预检

```powershell
gh auth switch --hostname github.com --user justjavac
gh api user --jq .login
git status --short
# 输出 games/projects/comparisons 当前计数
npx tsx -e "import {games} from './src/lib/games'; import {projects} from './src/lib/projects'; import {projectNotes} from './src/lib/comparisons'; console.log('G', games.length, 'P', projects.length, 'C', Object.keys(projectNotes).length)"
```

### Step 1. 喂队列

**方式 A** — 给关键词自动搜：

```powershell
node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' search "xbox 360 recomp" 15
node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' search "switch recomp site:github.com/justjavac" 10
```

**方式 B** — 给 repo 文件（每行一个 `owner/repo`，# 开头跳过）：

```powershell
node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' feed 'repos.txt'
```

**方式 C** — 直接在 prompt 里列 repo 名：

```powershell
node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' repos owner/game-recomp owner/another-recomp
```

脚本会输出 `queue-report.json`，含：

```json
{
  "total": 12,
  "new": 8,           // 真正新增
  "deduped": 3,       // 已在库里
  "skipped": 1,       // 解析失败
  "items": [
    {
      "repo": "yassinsolim/bo1-recomp",
      "stars": 23,
      "pushedAt": "2026-12-14",
      "license": "MIT",
      "slug": "call-of-duty-black-ops",
      "titleZh": "使命召唤：黑色行动",
      "titleEn": "Call of Duty: Black Ops",
      "series": "使命召唤",
      "year": 2010,
      "console": "Xbox 360",
      "category": "action",
      "icon": "Crosshair",
      "platforms": ["android"],
      "status": "beta",
      "description": "...",
      "aliases": [],
      "blurb": "..."
    }
  ]
}
```

> 注意：脚本生成的 `series` / `console` / `category` / `icon` / `status` 是**启发式推断**，人类必须在 Step 2 逐行审核修正。

### Step 2. 人工审核 `queue-report.json`

打开 JSON，对每个 item 校验：

| 字段 | 怎么核 |
|------|--------|
| `slug` | 与 `src/lib/games.ts` 现有 slug 无冲突；格式 `kebab-case` |
| `series` | 在 `src/lib/series.ts` 的 `seriesDefinitions.name` 中**精确存在**；没有时去追加 |
| `console` | 必须是 `GameConsole` 联合成员（见 `src/lib/games.ts` 顶部 `type GameConsole`） |
| `category` | 必须是 `rpg | action | fighting | sports | mario | racing | simulation | shooter | party` 之一 |
| `icon` | 从 `Axe, Banana, Blocks, Car, CircleDot, Crown, Crosshair, Ghost, Link2, Mountain, Music, Sparkles, Sprout, Star, Sword, Swords, WandSparkles` 选 |
| `status` | `playable | beta | experimental`（无 `in-dev`！） |
| `platforms` | `windows | linux | macos | android | ios`（无 Xbox/PS/Switch！重编译目标平台，不是原始主机） |
| `description` | 从 repo README 摘要，不要编造 |
| `aliases` | 游戏英文名、别名，用于搜索 |

**追加场景** — 同一游戏已有项目时，把 item 的 `slug` 改成现有 slug，后续 Step 3 会追加 `projectIds`。

### Step 3. 一键生成数据 + 封面

```powershell
node '.trae/skills/add-recomp-games-queue/scripts/queue-runner.cjs' apply 'queue-report.json'
```

此命令会：
1. 追加 `projects.ts` 条目（自动排到末尾）
2. 追加 `games.ts` 的 `recentlyAdded` + `gameDefinitions`（已存在 slug → 追加 `projectIds`）
3. 追加 `comparisons.ts` 条目
4. 尝试从 libretro 找真实盒绘 → 找不到则生成深色渐变占位（与 `cover` 渐变色一致）

**必须先审核 Step 2 的 JSON 再 apply！** apply 会改写源文件。

### Step 4. 流水线校验

```powershell
npm run validate     # 第一关，失败立即改
npm run lint         # 第二关
npx tsc --noEmit     # 第三关
npm run build        # 第四关，体积 ≤ 200MB
```

常见报错速查：

| 报错 | 修复 |
|------|------|
| 缺少封面 | 去 Step 3 手动补 `public/covers/<slug>.jpg` |
| 项目未被任何游戏引用 | 该项目 id 没被任何 `gameDefinitions.projectIds` 引用 |
| 系列页 404 | `series` 字段与 `seriesDefinitions.name` 不精确匹配 |
| `platformer` 不是 CategoryId | 用 `action` / `mario` / `sports` 代替 |
| `in-dev` 不是 StatusId | 用 `beta` / `experimental` |
| `"Game Boy Color"` 不是 GameConsole | 用 `"Game Boy"` |

### Step 5. 提交 + CI

```powershell
git add src/lib/projects.ts src/lib/games.ts src/lib/comparisons.ts src/lib/series.ts public/covers
git commit -m "feat: N more recomp projects (M new games + K additions)"
git push
$runId = (gh run list --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch $runId --exit-status
```

CI 全绿后**提醒用户去 EdgeOne 手动部署**。

### Step 6. 清理

```powershell
Remove-Item queue-report.json, repos.txt -Force -ErrorAction SilentlyContinue
```

## 类型速查

### GameConsole 联合（games.ts 顶部）

```
"PlayStation" | "PlayStation 2" | "PlayStation 3" | "PlayStation 4"
| "Xbox" | "Xbox 360" | "Xbox One" | "Xbox Series X"
| "Nintendo Wii" | "Nintendo Wii U" | "Nintendo Switch"
| "Nintendo GameCube" | "Nintendo N64" | "Game Boy"
| "Nintendo Game Boy Advance" | "Nintendo DS" | "Nintendo 3DS"
| "Steam" | "Dreamcast" | "Sega Saturn" | "Sega Genesis" | "Sega Master System"
| "Arcade"
```

### Lucide 图标

```ts
Axe Banana Blocks Car CircleDot Crown Crosshair Ghost
Link2 Mountain Music Sparkles Sprout Star Sword Swords WandSparkles
```

### CategoryId

`rpg | action | fighting | sports | mario | racing | simulation | shooter | party`

## 系列名速查（已收录）

| name（必须精确匹配） | slug |
|----------------------|------|
| 使命召唤 | call-of-duty |
| 黑暗之魂 | dark-souls |
| 铁拳 | tekken |
| 恶魔城 | castlevania |
| 雷曼 | rayman |
| 极限竞速 | forza |
| HALO | halo |
| 战争机器 | gears-of-war |
| WWE | wwe |
| Conan | conan |
| ICO | team-ico |
| 火爆狂飙 | burnout |
| FAST | fast |
| 索尼克 | sonic |
| 宝可梦 | pokemon |
| 超级马力欧 | super-mario |
| 生化危机 | resident-evil |
| 无主之地 | borderlands |
| 龙腾世纪 | dragon-age |
| 寂静岭 | silent-hill |
| 最终幻想 | final-fantasy |
| 刺客信条 | assassins-creed |
| 古墓丽影 | tomb-raider |
| ATLUS | atlus |

没有匹配的 → 去 `series.ts` 追加一个新 `seriesDefinition`，但建议先进队跑几轮观察是否值得常驻。

## libretro 系统映射

| 主机 | 仓库 |
|------|------|
| PS1 | `Sony_-_PlayStation` |
| PS2 | `Sony_-_PlayStation_2` |
| PS3 | `Sony_-_PlayStation_3` |
| PSP | `Sony_-_PlayStation_Portable` |
| GameCube | `Nintendo_-_GameCube` |
| N64 | `Nintendo_-_Nintendo_64` |
| Switch | `Nintendo_-_Switch` |
| Wii | `Nintendo_-_Wii` |
| Xbox | `Microsoft_-_Xbox` |
| Xbox 360 | `Microsoft_-_Xbox_360` |
| Dreamcast | `Sega_-_Dreamcast` |

## 常见坑

| 现象 | 原因 | 修法 |
|------|------|------|
| Xbox 360 盒绘 ≈ 0% 覆盖 | libretro 对 XBLA/360 盒绘收录极少 | 占位，游戏 console 仍标 Xbox 360 |
| 同名不同 repo 被 dedup 掉 | 项目列表里已有 slug，不一定同一游戏 | 查 `gameDefinitions` 确认是追加还是新建 |
| 系列页 404 | `series` 字段名字有细微差异（如"Halo" vs "HALO"） | 改 `seriesDefinitions` 或改游戏字段 |
| CI 失败 | lint 报错：`import {X} from "@/lib"` tsx 不认 | 改用相对路径 |
| 临时文件被 eslint 扫到 | 忘了删 `_g.js` / `_cm.json` / `_d.ts` | 写完 apply 立即清理 |

## 与旧 Skill 的关系

- 旧 Skill `add-recomp-games` — 单条/少量手动添加，详细手册
- 新 Skill `add-recomp-games-queue` — 批量流水线，脚本驱动

两者共享 `compose-covers.cjs` 和类型约束，queue 在它之上增加了搜索/去重/批量生成环节。
