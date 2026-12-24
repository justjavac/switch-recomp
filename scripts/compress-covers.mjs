import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("public/covers");
const dryRun = process.argv.includes("--dry-run");
const files = (await readdir(dir)).filter((f) => /\.jpe?g$/i.test(f));

let before = 0;
let after = 0;
let changed = 0;
let cursor = 0;

async function worker() {
  while (cursor < files.length) {
    const file = files[cursor++];
    const full = path.join(dir, file);
    const input = await readFile(full);
    const buf = await sharp(input)
      .rotate()
      .resize({ width: 800, height: 450, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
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
  `covers${dryRun ? "（dry-run）" : ""}: ${files.length} 张, 可优化 ${changed} 张, ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`,
);
