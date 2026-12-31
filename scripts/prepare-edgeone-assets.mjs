import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PART_SIZE = 512 * 1024;

const catalogFile = path.resolve(".edgeone/assets/desktop/catalog.json");
if (!fs.existsSync(catalogFile)) {
  console.log("[edgeone] desktop/catalog.json 不存在，跳过分片");
  process.exit(0);
}

const raw = fs.readFileSync(catalogFile);
if (raw.length <= PART_SIZE) {
  console.log(`[edgeone] catalog.json 体积 ${(raw.length / 1024).toFixed(1)} KiB，无需分片`);
  process.exit(0);
}

const shardDir = path.join(path.dirname(catalogFile), "catalog");
fs.rmSync(shardDir, { recursive: true, force: true });
fs.mkdirSync(shardDir, { recursive: true });

const parts = [];
for (let offset = 0, index = 0; offset < raw.length; offset += PART_SIZE, index += 1) {
  const name = `part-${String(index).padStart(3, "0")}.txt`;
  fs.writeFileSync(path.join(shardDir, name), raw.subarray(offset, offset + PART_SIZE));
  parts.push(name);
}

const sha256 = createHash("sha256").update(raw).digest("hex");
const manifest = {
  v: 2,
  encoding: "utf8",
  bytes: raw.length,
  sha256,
  parts,
};
fs.writeFileSync(
  path.join(shardDir, "manifest.json"),
  JSON.stringify(manifest),
);
fs.rmSync(catalogFile);

console.log(
  `[edgeone] catalog.json（${(raw.length / 1024 / 1024).toFixed(2)} MiB）已拆分为 ${parts.length} 个 ≤512 KiB 分片到 desktop/catalog/（sha256: ${sha256.slice(0, 12)}…）`,
);

const appManifestFile = path.resolve(
  ".edgeone/cloud-functions/ssr-node/app.json",
);
if (fs.existsSync(appManifestFile)) {
  const appManifest = JSON.parse(fs.readFileSync(appManifestFile, "utf8"));
  if (appManifest.config && "includedFilesBasePath" in appManifest.config) {
    appManifest.config.includedFilesBasePath = ".";
    fs.writeFileSync(appManifestFile, JSON.stringify(appManifest));
    console.log('[edgeone] ssr-node app.json includedFilesBasePath 已归一为 "."');
  }
}
