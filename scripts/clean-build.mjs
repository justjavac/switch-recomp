import { lstat, readdir, rm } from "node:fs/promises";
import { join } from "node:path";

// EdgeOne Pages 平台硬限制：单文件不超过 25 MiB，单次部署文件数不超过 20000
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_DEPLOY_FILES = 20000;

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

// 静态部署文件数上界估算：public 全量 + .next/static + .next/server 非 nft 文件
const estimatedStaticFiles =
  publicDir.files + nextStatic.files + nextServer.files;
console.log(
  `预计静态上传文件数上界：${estimatedStaticFiles}（平台单次部署上限 ${MAX_DEPLOY_FILES}）`,
);

if (publicDir.files > MAX_DEPLOY_FILES || estimatedStaticFiles > MAX_DEPLOY_FILES) {
  console.error(`产物文件数超过平台上限 ${MAX_DEPLOY_FILES}`);
  process.exit(1);
}
