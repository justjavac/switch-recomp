---
name: add-recomp-games
description: Add new recompilation games, projects, series and covers to the SwitchRecomp library. Use when asked to add more games or expand the game library. Do not use for UI redesign, deployment, or bug fixes.
---

# 添加重编译游戏与项目

按既有数据结构新增一批（建议 8–10 款）真实存在的静态重编译项目，保证不重复、系列可访问、封面为真实盒绘，并通过校验与 CI。

## 硬性约束

- 封面禁止 AI 生成。只用 libretro-thumbnails、任天堂 eShop、官方、维基或 Fandom 的真实盒绘。
- `Project.platforms` 只能取 `windows`、`linux`、`macos`、`android`、`ios`。目标为 3DS、PSP、Vita、Dreamcast 等主机的项目不要硬套，选择 Windows 目标的项目。
- `Game.series` 必须与 `seriesDefinitions.name` 完全一致，否则系列页 404。
- `/games` 必须保持静态渲染，不要在页面里读取服务端 `searchParams`。
- 仓库属于 `justjavac`。任何 GitHub 操作前先切账号，提交作者由现有 `includeIf` 与 Hooks 决定，不要手改身份配置。

## 数据文件

| 文件 | 内容 |
| --- | --- |
| `src/lib/projects.ts` | `Project[]`，项目条目 |
| `src/lib/games.ts` | `GameConsole` 联合、`recentlyAdded`、`gameDefinitions` |
| `src/lib/series.ts` | `seriesDefinitions`，每项 `slug`、`name`、`description` |
| `src/lib/comparisons.ts` | 每个 project id 一条简短说明 |
| `src/lib/game-index.ts` | 自动从上面汇总，通常无需修改 |
| `public/covers/<slug>.jpg` | 1024×576 封面 |
| `.trae/skills/add-recomp-games/scripts/compose-covers.cjs` | 封面合成脚本 |

项目条目示例：

```ts
{
  id: "example-recomp",
  titleZh: "游戏中文名（PC 移植）",
  game: "Game English Title",
  repo: "owner/repo",
  host: "github",
  stars: 123,
  category: "action",
  platforms: ["windows", "linux"],
  status: "beta",
  icon: Crosshair,
  description: "一到两句准确描述，含平台、特性与是否需要自备 ROM。",
  aliases: ["english alias", "游戏别名"],
}
```

游戏条目示例：

```ts
{
  slug: "example-game",
  titleZh: "游戏中文名",
  titleEn: "Game English Title",
  series: "系列中文名",
  year: 2004,
  console: "Nintendo GameCube",
  category: "action",
  icon: Crosshair,
  cover: "from-[#221c14] via-[#110e0a] to-[#060504]",
  blurb: "一两句介绍玩法与历史地位。",
  projectIds: ["example-recomp"],
}
```

状态判定：`playable` 可完整游玩，`beta` 大体可玩，`experimental` 早期或未完整测试。

## 流程

### 1. 准备

在仓库根目录执行：

```powershell
git status --short
npx tsx -e "import {games} from './src/lib/games'; import {projects} from './src/lib/projects'; console.log('games', games.length, 'projects', projects.length)"
gh auth switch --hostname github.com --user justjavac
gh api user --jq .login
```

确认账号输出为 `justjavac`。若工作区有未提交改动，先弄清来源再继续。

### 2. 找候选仓库并去重

```powershell
gh api "search/repositories?q=recomp+created:>2026-09-01&sort=stars&order=desc&per_page=50&page=1" --jq '.items[] | [.full_name, .stargazers_count, (.description // "")] | @tsv'
```

可替换关键词：`switch recomp`、`gamecube recomp`、`n64 recomp`、`ps2 recomp`、`xbox recomp`、`psp recomp`、`dreamcast recomp`、`sega saturn recomp`，并翻页。

去重必须同时检查三处，任一命中就跳过：

```powershell
# repo 名
Grep(pattern: "owner/repo", path: "src/lib/projects.ts")
# 游戏英文名
Grep(pattern: "Game English Title", path: "src/lib/games.ts")
# slug 或别名
Grep(pattern: "example-game", path: "src/lib")
```

拿到详情与 README：

```powershell
$d = gh api "repos/owner/repo" | ConvertFrom-Json
$d.stargazers_count, $d.pushed_at, $d.license.spdx_id, $d.homepage, $d.description
$c = gh api "repos/owner/repo/readme" --jq .content
[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($c)) -split "`n" | Select-Object -First 40
```

从 README 确认：支持平台、可玩程度、是否需自备 ROM、安装方式。不要在没读 README 的情况下编造特性。

### 3. 写数据

1. `projects.ts` 末尾追加项目，`repo` 用 `owner/name`，`platforms` 只用受支持值。
2. `games.ts`：
   - 在 `recentlyAdded` 末尾为每个新 slug 加当天日期；
   - 在 `gameDefinitions` 末尾追加游戏，`console` 必须是 `GameConsole` 联合成员；
   - `icon` 从已导入的 lucide 图标中选：`Axe`、`Banana`、`Blocks`、`Car`、`CircleDot`、`Crown`、`Crosshair`、`Ghost`、`Link2`、`Mountain`、`Music`、`Sparkles`、`Sprout`、`Star`、`Sword`、`Swords`、`WandSparkles`。
3. `series.ts`：只有缺失时才新增；`name` 必须与游戏 `series` 完全一致。
4. `comparisons.ts`：为每个新 project id 加一条平台与特性说明。

检查缺失系列：

```powershell
npx tsx -e "import {games} from './src/lib/games'; import {seriesDefinitions} from './src/lib/series'; const names=new Set(seriesDefinitions.map(s=>s.name)); console.log('missing series:', [...new Set(games.map(g=>g.series))].filter(n=>!names.has(n)))"
```

输出必须为空数组。

### 4. 封面

libretro 系统映射：

| 主机 | 仓库 |
| --- | --- |
| PS1 | `Sony_-_PlayStation` |
| PS2 | `Sony_-_PlayStation_2` |
| PSP | `Sony_-_PlayStation_Portable` |
| GameCube | `Nintendo_-_GameCube` |
| N64 | `Nintendo_-_Nintendo_64` |
| Dreamcast | `Sega_-_Dreamcast` |
| Saturn | `Sega_-_Saturn` |
| Xbox | `Microsoft_-_Xbox` |
| Wii | `Nintendo_-_Wii` |
| Wii U | `Nintendo_-_Wii_U` |
| DS | `Nintendo_-_Nintendo_DS` |
| 3DS | `Nintendo_-_Nintendo_3DS` |
| GBA | `Nintendo_-_Game_Boy_Advance` |

找精确文件名：

```powershell
gh api "repos/libretro-thumbnails/Nintendo_-_GameCube/git/trees/master?recursive=1" --jq '.tree[].path' | Select-String -Pattern 'Named_Boxarts/(关键词1|关键词2)'
```

URL 使用 `https://raw.githubusercontent.com/libretro-thumbnails/<系统>/master/Named_Boxarts/<文件名>`。空格编码为 `%20`，逗号编码为 `%2C`，否则 sharp 会报 unsupported image format。先用 HEAD 预检：

```powershell
Invoke-WebRequest -Method Head -Uri $url -MaximumRedirection 5
```

写 map JSON（`{ "slug": "url" }`）后合成：

```powershell
$env:NODE_PATH='d:\Code\game-recomp\node_modules'
node '.trae/skills/add-recomp-games/scripts/compose-covers.cjs' 'd:\Code\game-recomp\public\covers' '<map.json>'
```

每张应输出 `ok <slug> 1024x576`。若某张失败，修正 URL 后重跑；脚本按 slug 覆盖，不会影响旧封面。

### 5. 校验与本地抽查

```powershell
npm run validate
npm run lint
npx tsc --noEmit
npm run build
```

`validate` 会打印游戏 / 项目总数，应与新增数量对得上。

本地抽查：

```powershell
npx next start -p 3100
```

另开命令检查新页面：

```powershell
Invoke-WebRequest -Uri "http://localhost:3100/games/<slug>" -UseBasicParsing -TimeoutSec 20 | Select-Object StatusCode, RawContentLength
Invoke-WebRequest -Uri "http://localhost:3100/games" -UseBasicParsing -TimeoutSec 20 | Select-Object StatusCode, RawContentLength
```

全部应为 200。若 3100 被占用，先结束残留进程：

```powershell
(Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique | ForEach-Object { Stop-Process -Id $_ -Force }
```

抽查结束后停止服务。

### 6. 提交与 CI

```powershell
git add src/lib/games.ts src/lib/projects.ts src/lib/series.ts src/lib/comparisons.ts public/covers
git commit -m "feat: 新增 N 款 <平台> 重编译游戏与项目"
git push origin main
gh run list --repo justjavac/switch-recomp --limit 2 --json databaseId,status,conclusion,headSha --jq '.[] | [.databaseId, .status, (.conclusion // "-"), .headSha[0:7]] | @tsv'
gh run watch <run-id> --repo justjavac/switch-recomp --exit-status
```

提交作者应为 `迷渡 <justjavac@gmail.com>`。CI 必须为 success。

完成后提醒用户：线上需要在 EdgeOne 控制台手动部署，部署后核对 `https://recomp.denohub.com/games` 与新增详情页。

## 完成检查表

- [ ] 新项目 repo 与游戏均未在 `src/lib` 中出现过
- [ ] 每个游戏至少一个项目，系列名精确匹配
- [ ] 每张封面 1024×576，来源为真实盒绘
- [ ] `validate`、`lint`、`tsc`、`build` 全部通过
- [ ] 新详情页与 `/games` 本地 200
- [ ] CI 成功
- [ ] 已提醒用户在 EdgeOne 手动部署
