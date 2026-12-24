import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const TARGET_WIDTH = 640;
const TARGET_HEIGHT = 360;
const QUALITY = 80;

const dir = path.resolve("public/covers");
const dryRun = process.argv.includes("--dry-run");
const files = (await readdir(dir)).filter((f) => /\.jpe?g$/i.test(f));

let before = 0;
let after = 0;
let changed = 0;
let skipped = 0;
let cursor = 0;

async function worker() {
  while (cursor < files.length) {
    const file = files[cursor++];
    const full = path.join(dir, file);
    const input = await readFile(full);
    const meta = await sharp(input).metadata();

    // 已是目标尺寸的文件跳过，避免重复有损重编码
    if (meta.width === TARGET_WIDTH && meta.height === TARGET_HEIGHT) {
      skipped += 1;
      before += input.byteLength;
      after += input.byteLength;
      continue;
    }

    const buf = await sharp(input)
      .rotate()
      .resize({
        width: TARGET_WIDTH,
        height: TARGET_HEIGHT,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer();

    before += input.byteLength;
    if (buf.byteLength < input.byteLength) {
      after += buf.byteLength;
      changed += 1;
      if (!dryRun) await writeFile(full, buf);
    } else {
      after += input.byteLength;
    }
  }
}

await Promise.all(Array.from({ length: 12 }, () => worker()));

console.log(
  `covers${dryRun ? "（dry-run）" : ""}: ${files.length} 张, 本次压缩 ${changed} 张, 已是目标尺寸跳过 ${skipped} 张, ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`,
);
