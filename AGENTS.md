<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 封面图规范

- 游戏封面禁止使用 AI 生成图片。
- 封面请直接使用任天堂 eShop / 官方商店的真实封面，或其它可信来源（官方宣传图、维基百科词条封面等）。
- 来源不明确的图片不要使用；找不到可用封面时先向用户确认，不要自行生成占位图。
- 封面统一保存为 `public/covers/<slug>.jpg`，母图统一为 **640×360 JPEG**（mozjpeg q80），并压缩到合适体积。
- 封面是母图：EdgeOne 构建插件会注入自定义图片 loader，浏览器实际请求的是 CDN 端 `imageMogr2` 按展示宽度裁剪的 WebP。不要用低质量参数反复重编码母图来硬凑体积；`scripts/compress-covers.mjs` 默认幂等（已是 640×360 的文件直接跳过），支持 `node scripts/compress-covers.mjs --dry-run` 预览。

## EdgeOne 构建与部署约束

- 详情页静态化：`npm run prebuild` 运行 `scripts/generate-static-pages.ts` 生成 `public/games-static/<slug>.html` 与 `public/series-static/<slug>.html`，由 `edgeone.json` 的 rewrites（`/games/*`、`/series/*`）直接提供静态 HTML。这两个目录已 gitignore，不要手动编辑。
- 客户端精简索引：`prebuild` 还会运行 `scripts/generate-browser-index.ts` 生成 `src/lib/generated/browser-index.json`（gitignored）。新克隆仓库后先跑 `npm run prebuild` 再跑 `tsc`/`eslint`。
- 桌面端清单：`prebuild` 还会运行 `scripts/generate-desktop-catalog.ts` 生成 `public/desktop/catalog.json`（JSON v2 游戏+仓库元数据，目录已 gitignore，单文件约 13 MB < 25 MiB 限制）。默认模式只写 `public/desktop/`，绝不向 `desktop/` 写文件；桌面离线快照 `desktop/data_gen.mbt` 只在显式运行 `npm run desktop:snapshot` 时重新生成。
- 不要在客户端组件（`"use client"`）中直接 import `src/lib/games.ts`、`src/lib/projects.ts`、`src/lib/series.ts` 的全量数据；图标与筛选元数据用 `@/lib/ui-meta`，卡片数据用 `@/lib/card-game` 的 `CardGame`，浏览列表用 `@/lib/client-browser-data` 或精简 props。注意 `useSearchParams` 会让所在 `Suspense` 边界静态预渲染成 fallback，需要 SSR 卡片直出的列表页不要用它初始化 state。
- EdgeOne 构建流程：平台先加载 `@edgeone/opennextjs-pages`，`onPreBuild` 设置 `NEXT_PRIVATE_STANDALONE=true` 并改写 `next.config` 注入图片 loader，然后执行 `npm run build`（含 `prebuild` 与 `postbuild`），成功后才执行插件 `onBuild`/`onPostBuild` 生成 `.edgeone/assets` 与 `.edgeone/cloud-functions/ssr-node`。
- **不要删除或清空 `.next/standalone` 与 `.next/server`**：它们是插件打包 SSR 云函数和预渲染页的输入；CI 上 `.next` 含 standalone 会有约 80–150 MB，属于正常现象。
- `scripts/clean-build.mjs`（`postbuild`）只清理 map、`.next/cache`、`.next/dev` 与诊断文件，并按平台硬限制校验：**单文件 ≤ 25 MiB、静态上传文件数 ≤ 20,000**；同时按 OpenNext 插件拷贝规则估算并打印实际部署体积（`.edgeone/assets` 与 `ssr-node` 云函数包），云函数免费版代码包上限 128 MB（超过 100 MB 会打印预警）。不要再加拍脑袋的总 MB 硬失败（历史 200 MB 自设护栏曾导致部署在 `postbuild` 阶段失败，报 `Code: 18`）。账号历史部署存储另有 5 GiB 上限，若平台在部署阶段提示 `account storage limit` 需到 EdgeOne 控制台清理旧部署。
