import { existsSync } from "node:fs";
import { lstat, readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// EdgeOne Pages 平台硬限制：单文件不超过 25 MiB，单次部署文件数不超过 20000
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_DEPLOY_FILES = 20000;
// Cloud Functions 免费版代码包限制（含依赖），仅用于日志展示与接近上限预警
const CLOUD_FUNC_FREE_BYTES = 128 * 1024 * 1024;
const CLOUD_FUNC_WARN_BYTES = 100 * 1024 * 1024;
// 插件运行时模块（dist/run 及依赖）占用估算，单独标注
const PLUGIN_RUNTIME_ESTIMATE_BYTES = 1.5 * 1024 * 1024;

async function removeMaps(dir) {
  let removed = 0;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return removed;
  }
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      removed += await removeMaps(fullPath);
    } else if (entry.isFile() && entry.name.endsWith(".map")) {
      await rm(fullPath, { force: true });
      removed += 1;
    }
  }
  return removed;
}

async function measure(dir) {
  const result = { bytes: 0, files: 0, oversized: [] };
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return result;
  }
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    try {
      const info = await lstat(fullPath);
      if (info.isDirectory()) {
        const sub = await measure(fullPath);
        result.bytes += sub.bytes;
        result.files += sub.files;
        result.oversized.push(...sub.oversized);
      } else {
        result.bytes += info.size;
        result.files += 1;
        if (info.size > MAX_FILE_BYTES) {
          result.oversized.push(`${fullPath} (${(info.size / 1048576).toFixed(1)} MiB)`);
        }
      }
    } catch {
      // 忽略读取失败的临时文件
    }
  }
  return result;
}

async function walkFiles(dir) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    try {
      if (entry.isDirectory()) {
        out.push(...(await walkFiles(fullPath)));
      } else if (entry.isFile() || entry.isSymbolicLink()) {
        const info = await lstat(fullPath);
        out.push({ full: fullPath, bytes: info.size });
      }
    } catch {
      // 忽略读取失败的临时文件
    }
  }
  return out;
}

async function fileBytesIfExists(filePath) {
  try {
    const info = await lstat(filePath);
    return info.isFile() ? info.size : null;
  } catch {
    return null;
  }
}

const removedMaps = await removeMaps(".next");
console.log(`已清理 ${removedMaps} 个 source map 文件`);

// 仅清理构建缓存与诊断产物；.next/standalone 与 .next/server 是 EdgeOne OpenNext 打包 SSR 云函数的输入，必须保留
for (const name of ["dev", "cache", "diagnostics", "trace", "trace-build"]) {
  await rm(join(".next", name), { recursive: true, force: true });
}

const nextDir = await measure(".next");
const nextStatic = await measure(join(".next", "static"));
const nextServer = await measure(join(".next", "server"));
const standalone = await measure(join(".next", "standalone"));
const publicDir = await measure("public");

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1);
console.log(
  `构建产物明细：.next ${mb(nextDir.bytes)} MB（standalone ${mb(standalone.bytes)} MB / server ${mb(nextServer.bytes)} MB / static ${mb(nextStatic.bytes)} MB）+ public ${mb(publicDir.bytes)} MB（${publicDir.files} 个文件）`,
);

const oversized = [...publicDir.oversized, ...nextDir.oversized];
if (oversized.length > 0) {
  console.error("以下文件超过 EdgeOne 单文件 25 MiB 上限：");
  for (const item of oversized.slice(0, 20)) console.error(`  - ${item}`);
  process.exit(1);
}

// 按 @edgeone/opennextjs-pages onBuild 的规则预估 .edgeone/assets（按目标相对路径去重，避免把同名 meta 等重复计入）
const staticAssets = new Map();
const putAsset = (destKey, bytes) => {
  staticAssets.set(String(destKey).replace(/^[/\\]+/, ""), bytes);
};
const addTree = async (srcDir, destPrefix = "") => {
  for (const file of await walkFiles(srcDir)) {
    let rel = file.full.slice(srcDir.length).replace(/^[/\\]+/, "");
    if (destPrefix) rel = join(destPrefix, rel);
    putAsset(rel, file.bytes);
  }
};

await addTree("public", "");
await addTree(join(".next", "static"), join("_next", "static"));
for (const file of await walkFiles(join(".next", "server", "pages"))) {
  if (file.full.endsWith(".html")) {
    const rel = file.full.slice(join(".next", "server", "pages").length).replace(/^[/\\]+/, "");
    putAsset(rel, file.bytes);
  }
}

if (existsSync(join(".next", "prerender-manifest.json"))) {
  const manifest = JSON.parse(await readFile(join(".next", "prerender-manifest.json"), "utf8"));
  const buildId = (await readFile(join(".next", "BUILD_ID"), "utf8")).trim();
  const routeKey = (route) => (route === "/" ? "/index" : route.startsWith("/") ? route : `/${route}`);
  const addAppCache = async (key) => {
    const appPath = join(".next", "server", "app", key);
    for (const [suffix, destSuffix] of [[".html", ".html"], [".meta", ".meta"]]) {
      const size = await fileBytesIfExists(`${appPath}${suffix}`);
      if (size !== null) putAsset(`${key}${destSuffix}`, size);
    }
    const rscSize = await fileBytesIfExists(`${appPath}.rsc`);
    const prefetchSize = await fileBytesIfExists(`${appPath}.prefetch.rsc`);
    if (rscSize !== null) putAsset(`${key}.rsc`, rscSize);
    else if (prefetchSize !== null) putAsset(`${key}.prefetch.rsc`, prefetchSize);
    await addTree(`${appPath}.segments`, `${key}.segments`);
  };

  for (const [route, meta] of Object.entries(manifest.routes || {})) {
    if (meta.postponed || meta.initialRevalidateSeconds !== false) continue;
    const key = routeKey(route);
    const appPath = join(".next", "server", "app", key);
    if (meta.dataRoute?.endsWith("/default.rsc") && !existsSync(`${appPath}.html`)) continue;
    if (meta.dataRoute?.endsWith(".json")) {
      if ((manifest.notFoundRoutes || []).includes(route)) continue;
      const htmlSize = await fileBytesIfExists(join(".next", "server", "pages", `${key}.html`));
      const jsonSize = await fileBytesIfExists(join(".next", "server", "pages", `${key}.json`));
      if (htmlSize !== null) putAsset(`${key}.html`, htmlSize);
      if (jsonSize !== null) putAsset(join("_next", "data", buildId, `${key}.json`), jsonSize);
    } else if (meta.dataRoute?.endsWith(".rsc")) {
      await addAppCache(key);
    } else if (meta.dataRoute === null) {
      const bodySize = await fileBytesIfExists(`${appPath}.body`);
      const metaSize = await fileBytesIfExists(`${appPath}.meta`);
      if (bodySize !== null) putAsset(key, bodySize);
      if (metaSize !== null) putAsset(`${key}.meta`, metaSize);
    }
  }
  if (existsSync(join(".next", "server", "app", "_not-found.html"))) {
    await addAppCache("/404");
  }
}

const staticAssetBytes = [...staticAssets.values()].reduce((sum, value) => sum + value, 0);
const staticAssetFiles = staticAssets.size;

// 预估云函数 cloud-functions/ssr-node 包大小（standalone/.next 的 server 与非 .next 依赖目录）
const fnFiles = new Map();
let fnHasNodeModules = false;
if (existsSync(join(".next", "standalone"))) {
  fnHasNodeModules = existsSync(join(".next", "standalone", "node_modules"));
  const saRoot = ".next/standalone";
  const saNext = join(saRoot, ".next");
  const ignoreServer = new Set([
    "server/middleware.js",
    "server/middleware.js.map",
    "server/proxy.js",
    "server/src/middleware.js",
    "server/src/proxy.js",
  ]);
  for (const file of await walkFiles(saNext)) {
    const rel = file.full.slice(saNext.length).replace(/^[/\\]+/, "").replaceAll("\\", "/");
    if (rel.startsWith("node_modules/")) continue;
    if (rel !== "BUILD_ID" && !rel.startsWith("server/") && rel.includes("/")) continue;
    if (rel.endsWith(".map") || rel.endsWith(".nft.json") || ignoreServer.has(rel)) continue;
    fnFiles.set(rel, file.bytes);
  }
  // standalone 下除 .next 以外的根目录内容（主要是 node_modules 与 server.js/package.json）
  for (const entry of await readdir(saRoot, { withFileTypes: true })) {
    if (entry.name === ".next") continue;
    if (entry.isDirectory()) {
      const subDir = join(saRoot, entry.name);
      for (const file of await walkFiles(subDir)) {
        const rel = `${entry.name}/${file.full.slice(subDir.length).replace(/^[/\\]+/, "")}`;
        fnFiles.set(rel, file.bytes);
      }
    } else {
      const size = await fileBytesIfExists(join(saRoot, entry.name));
      if (size !== null) fnFiles.set(entry.name, size);
    }
  }
} else {
  for (const file of await walkFiles(join(".next", "server"))) {
    const rel = file.full.slice(join(".next", "server").length).replace(/^[/\\]+/, "").replaceAll("\\", "/");
    if (rel.endsWith(".map") || rel.endsWith(".nft.json")) continue;
    fnFiles.set(rel, file.bytes);
  }
}

const fnEstimatedBytes =
  [...fnFiles.values()].reduce((sum, value) => sum + value, 0) + PLUGIN_RUNTIME_ESTIMATE_BYTES;
const fnPercent = ((fnEstimatedBytes / CLOUD_FUNC_FREE_BYTES) * 100).toFixed(0);

console.log(
  `预计实际部署产物：静态上传 .edgeone/assets 约 ${mb(staticAssetBytes)} MB（${staticAssetFiles} 个文件）+ 云函数 ssr-node 约 ${mb(fnEstimatedBytes)} MB 未压缩（${fnHasNodeModules ? "standalone 口径含依赖" : "非 standalone 构建未含完整依赖"}；免费版上限 128 MB，约占 ${fnPercent}%）`,
);

if (fnEstimatedBytes > CLOUD_FUNC_WARN_BYTES) {
  console.warn(`提示：云函数 ssr-node 估算体积超过 100 MB，接近免费版 128 MB 代码包上限，请留意部署日志中的 Functions 阶段结果。`);
}

if (publicDir.files > MAX_DEPLOY_FILES || staticAssetFiles > MAX_DEPLOY_FILES) {
  console.error(`静态产物文件数超过平台上限 ${MAX_DEPLOY_FILES}`);
  process.exit(1);
}
