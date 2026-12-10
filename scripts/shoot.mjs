import puppeteer from "puppeteer-core";
import fs from "node:fs";
const OUT = process.env.OUT ?? "verification/shots";
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.evaluateOnNewDocument(() => localStorage.setItem("enchant-library-mode-v1", "scroll"));
await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle0" });
await page.waitForSelector(".scene-canvas canvas");
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${OUT}/library-start.png` });
await page.evaluate(() => {
  for (let i = 0; i < 20; i++) window.dispatchEvent(new WheelEvent("wheel", { deltaY: 60 }));
});
await new Promise((r) => setTimeout(r, 1600));
await page.screenshot({ path: `${OUT}/library-displayed.png` });
await page.$eval('.scene-a11y button[aria-label="Open the Credits book"]', (el) => el.click());
await page.waitForSelector("main.library");
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${OUT}/credits-book.png` });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
await page.evaluateOnNewDocument(() => localStorage.setItem("enchant-library-mode-v1", "direct"));
await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${OUT}/mobile-library.png` });
await browser.close();
console.log("shots written to", OUT);
