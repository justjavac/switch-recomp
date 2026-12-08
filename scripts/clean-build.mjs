import { readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";

const SIZE_LIMIT = 200 * 1024 * 1024;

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
    } else if (entry.name.endsWith(".map")) {
      await rm(fullPath, { force: true });
      removed += 1;
    }
  }
  return removed;
}

async function totalSize(dir) {
  let total = 0;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return total;
  }
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      total += await totalSize(fullPath);
    } else if (entry.isFile()) {
      try {
        const info = await stat(fullPath);
        total += info.size;
      } catch {
        // 忽略读取失败的临时文件
      }
    }
  }
  return total;
}

const removed = await removeMaps(".next/server");
console.log(`已清理 ${removed} 个服务端 source map 文件`);

// 开发缓存与构建缓存不参与部署，清理后控制产物体积
await rm(join(".next", "dev"), { recursive: true, force: true });
await rm(join(".next", "cache"), { recursive: true, force: true });

const nextSize = await totalSize(".next");
const publicSize = await totalSize("public");
const total = nextSize + publicSize;

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1);
console.log(
  `构建物体积：.next ${mb(nextSize)} MB + public ${mb(publicSize)} MB = ${mb(total)} MB（上限 200 MB）`,
);

if (total > SIZE_LIMIT) {
  console.error(`构建物超过体积上限：${mb(total)} MB > 200 MB`);
  process.exit(1);
}
