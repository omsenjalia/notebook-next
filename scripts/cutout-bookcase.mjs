/**
 * Cuts out the antique carved oak bookcase from the beige wall/carpet using
 * an edge-connected flood fill + feathering + tight crop, then saves
 * public/images/bookcase.png and public/images/bookcase.webp.
 *
 * Run: node scripts/cutout-bookcase.mjs [inputPath]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const EDGE =
  process.env.EDGE ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const input =
  process.argv[2] ??
  "C:\\Users\\Om Senjalia\\.gemini\\antigravity\\brain\\02d63276-7c6c-4e57-95a3-335a361bff96\\.user_uploaded\\media_1796900943407_f5d1ea06.jpg";

fs.mkdirSync("public/images", { recursive: true });
const b64 = fs.readFileSync(input).toString("base64");

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage();

const pngB64 = await page.evaluate(async (srcB64) => {
  const img = new Image();
  img.src = "data:image/jpeg;base64," + srcB64;
  await new Promise((res) => (img.onload = res));

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const isBg = (x, y, idx) => {
    if (y < 76 || y > h - 46 || x < 12 || x > w - 12) return true;
    // Clear the carpet between/below the two front feet (y > h - 76, between x = 92 and x = w - 92)
    if (y > h - 76 && x > 92 && x < w - 92) return true;
    // Protect the carved oak side posts from highlight bleed-in
    if (y > 140 && y < h - 95 && x >= 38 && x <= w - 38) return false;
    // Trim outer wall/shadow nubs outside the side posts
    if (y > 165 && y < h - 105 && (x < 34 || x > w - 34)) return true;
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum > 86 && r >= b && r - b < 95;
  };

  // BFS flood fill from all 4 outer borders so interior cream books & glass are untouched
  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const push = (x, y) => {
    const p = y * w + x;
    if (bgMask[p]) return;
    if (isBg(x, y, p * 4)) {
      bgMask[p] = 1;
      queue[tail++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // Clean 1px beige fringe & apply soft edge alpha
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      if (bgMask[p]) {
        d[idx + 3] = 0;
        continue;
      }
      // Check 4-neighbors for border edge
      let adjBg = 0;
      if (x > 0 && bgMask[p - 1]) adjBg++;
      if (x < w - 1 && bgMask[p + 1]) adjBg++;
      if (y > 0 && bgMask[p - w]) adjBg++;
      if (y < h - 1 && bgMask[p + w]) adjBg++;
      if (adjBg > 0) {
        d[idx + 3] = adjBg >= 2 ? 110 : 185;
        // Decontaminate warm beige spill on edge pixels
        d[idx] = Math.max(0, d[idx] - 18);
        d[idx + 1] = Math.max(0, d[idx + 1] - 15);
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Tightly crop to non-transparent bounding box
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  out.getContext("2d").drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
  return out.toDataURL("image/png").split(",")[1];
}, b64);

await browser.close();
fs.writeFileSync("public/images/bookcase.png", Buffer.from(pngB64, "base64"));
execFileSync("ffmpeg", [
  "-y",
  "-i",
  "public/images/bookcase.png",
  "-c:v",
  "libwebp",
  "-lossless",
  "1",
  "public/images/bookcase.webp",
]);
console.log("Saved public/images/bookcase.png and public/images/bookcase.webp");
