const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const outDir = process.argv[2];
const mapFile = process.argv[3];
const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));

const W = 1024;
const H = 576;

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      Referer: "https://www.fandom.com/",
      Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

(async () => {
  for (const [slug, url] of Object.entries(map)) {
    try {
      const buf = await fetchBuffer(url);
      const bg = await sharp(buf)
        .resize(W, H, { fit: "cover", position: "attention" })
        .blur(28)
        .modulate({ brightness: 0.45, saturation: 1.2 })
        .toBuffer();
      const fg = await sharp(buf)
        .resize({ height: Math.round(H * 0.9), fit: "inside" })
        .toBuffer();
      const fgMeta = await sharp(fg).metadata();
      const out = await sharp(bg)
        .composite([
          {
            input: fg,
            left: Math.round((W - fgMeta.width) / 2),
            top: Math.round((H - fgMeta.height) / 2),
          },
        ])
        .jpeg({ quality: 76, mozjpeg: true })
        .toFile(path.join(outDir, `${slug}.jpg`));
      console.log(
        "ok",
        slug,
        `${out.width}x${out.height}`,
        `${Math.round(out.size / 1024)}KB`,
      );
    } catch (err) {
      console.error("FAIL", slug, err.message);
      process.exitCode = 1;
    }
  }
})();
