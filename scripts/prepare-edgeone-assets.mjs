import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PART_SIZE = 256 * 1024;
const assetsDir = path.resolve(".edgeone/assets");

for (const rel of ["games-static", "series-static"]) {
  fs.rmSync(path.join(assetsDir, rel), { recursive: true, force: true });
}
for (const rel of [".edgeone/cloud-functions", ".edgeone/server-handler"]) {
  fs.rmSync(path.resolve(rel), { recursive: true, force: true });
}

const catalogFile = path.join(assetsDir, "desktop/catalog.json");
if (fs.existsSync(catalogFile)) {
  const raw = fs.readFileSync(catalogFile);
  if (raw.length > PART_SIZE) {
    const shardDir = path.join(assetsDir, "desktop/catalog");
    fs.rmSync(shardDir, { recursive: true, force: true });
    fs.mkdirSync(shardDir, { recursive: true });

    const parts = [];
    for (let offset = 0, index = 0; offset < raw.length; offset += PART_SIZE, index += 1) {
      const name = `part-${String(index).padStart(3, "0")}.txt`;
      fs.writeFileSync(path.join(shardDir, name), raw.subarray(offset, offset + PART_SIZE));
      parts.push(name);
    }

    const sha256 = createHash("sha256").update(raw).digest("hex");
    fs.writeFileSync(
      path.join(shardDir, "manifest.json"),
      JSON.stringify({ v: 2, encoding: "utf8", bytes: raw.length, sha256, parts }),
    );
    fs.rmSync(catalogFile);
    console.log(
      `[edgeone] catalog.json（${(raw.length / 1024 / 1024).toFixed(2)} MiB）已拆分为 ${parts.length} 个 ≤256 KiB 分片`,
    );
  }
}

fs.rmSync(path.resolve(".edgeone/routes.json"), { force: true });
console.log("[edgeone] 已移除 games-static/series-static 静态散文件与 cloud-functions，并清理旧 routes.json");
