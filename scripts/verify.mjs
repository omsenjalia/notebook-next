/**
 * Automated verification for the enchanting library.
 *
 * Matrix: 5 books × 3 input modes × 3 viewports × 3 states = 135 cells.
 * Plus reversibility, inherited-reader invariants, frame timing and console.
 *
 * Run: node scripts/verify.mjs   (BASE and OUT may be overridden)
 */
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE ?? "http://127.0.0.1:3000";
const OUT = process.env.OUT ?? "verification";
const EDGE =
  process.env.EDGE ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, phone: false },
  { name: "tablet", width: 1024, height: 768, phone: false },
  { name: "phone", width: 390, height: 844, phone: true },
];
const MODES = [
  { name: "scroll", mode: "scroll", reduce: false },
  { name: "direct", mode: "direct", reduce: false },
  { name: "reduced", mode: "scroll", reduce: true },
];
const SECTIONS = ["blog", "projects", "resume", "about", "contact", "credits"];
const TITLES = {
  blog: "Blog",
  projects: "Projects",
  resume: "Resume",
  about: "About",
  contact: "Contact",
  credits: "Credits",
};

fs.mkdirSync(OUT, { recursive: true });
const results = [];
const consoleErrors = [];
const record = (name, passed, detail = "") => {
  results.push({ name, passed, detail });
  if (!passed) console.log(`FAIL ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
  ],
});

const page = await browser.newPage();
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(String(error)));

const load = async (viewport, inputMode, section) => {
  await page.setViewport({
    width: viewport.width,
    height: viewport.height,
    isMobile: viewport.phone,
    hasTouch: viewport.phone,
    deviceScaleFactor: 1,
  });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: inputMode.reduce ? "reduce" : "no-preference" },
  ]);
  await page.evaluateOnNewDocument((mode) => {
    try {
      localStorage.setItem("enchant-library-mode-v1", mode);
    } catch {
      /* storage unavailable */
    }
  }, inputMode.mode);
  await page.goto(`${BASE}/?book=${section}`, { waitUntil: "networkidle0" });
  await page.waitForSelector(".portfolio-root[data-state]", { timeout: 20000 });
  await page
    .waitForFunction(
      () => document.querySelector(".portfolio-root")?.getAttribute("data-state") === "reading",
      { timeout: 5000 },
    )
    .catch(() => {});
};

const state = () =>
  page.$eval(".portfolio-root", (el) => ({
    state: el.getAttribute("data-state"),
    book: el.getAttribute("data-book"),
    progress: Number(el.getAttribute("data-progress")),
    mode: el.getAttribute("data-mode"),
  }));

for (const viewport of VIEWPORTS) {
  for (const inputMode of MODES) {
    for (const section of SECTIONS) {
      const label = `${viewport.name}/${inputMode.name}/${section}`;
      await load(viewport, inputMode, section);

      /* The deep link should already have opened the requested book. */
      let s = await state();
      record(`${label}: state reading`, s.state === "reading", JSON.stringify(s));
      record(`${label}: book is ${section}`, s.book === section, s.book ?? "");
      const reader = await page.$("main.library");
      record(`${label}: reader mounted`, Boolean(reader));

      /* Return to the library via the explicit close control. */
      await page.click('.reader-switch button[aria-label="Close book and return to the library"]');
      await page.waitForFunction(
        () => document.querySelector(".portfolio-root")?.getAttribute("data-state") === "explore",
        { timeout: 15000 },
      );
      s = await state();
      record(`${label}: state explore`, s.state === "explore", JSON.stringify(s));

      /* Direct input mode reaches every book without the scroll timeline. */
      if (inputMode.name === "direct") {
        const openSelector = `.scene-a11y button[aria-label="Open the ${TITLES[section]} book"], .fallback-spines button[aria-label="Open the ${TITLES[section]} book"]`;
        await page.waitForSelector(openSelector, { timeout: 5000 });
        await page.$eval(openSelector, (el) => el.click());
        await page.waitForFunction(
          () => document.querySelector(".portfolio-root")?.getAttribute("data-book"),
          { timeout: 5000 },
        );
        s = await state();
        record(`${label}: direct open`, s.book === section, s.book ?? "");
        await page.click('.reader-switch button[aria-label="Close book and return to the library"]');
        await page.waitForFunction(
          () => document.querySelector(".portfolio-root")?.getAttribute("data-state") === "explore",
          { timeout: 15000 },
        );
      }
    }
  }
}

/* -------------------- inherited reader invariants (20) ------------------ */
for (const section of SECTIONS) {
  await load(VIEWPORTS[0], MODES[1], section);
  await page.waitForSelector(".desktop-reader", { timeout: 5000 });
  const nav = await page.$eval(".desktop-reader", (el) => el.textContent ?? "");
  record(`${section}: TOC action`, /TOC/.test(nav));
  record(`${section}: bookmarks action`, /bookmarks/i.test(nav));
  const controls = await page.$$eval(
    ".desktop-reader button, .desktop-reader input",
    (els) => els.map((el) => `${el.tagName}:${el.getAttribute("aria-label") ?? ""}`).join("|"),
  );
  record(`${section}: page box`, /INPUT/.test(controls));
  record(`${section}: navigation`, /Next|Previous|First|Last|next|previous/.test(controls));
}

/* --------------------------- reversibility ------------------------------ */
await load(VIEWPORTS[0], MODES[0], "blog");
await page.waitForSelector('.reader-switch button[aria-label="Close book and return to the library"]');
await page.click('.reader-switch button[aria-label="Close book and return to the library"]');
await page.waitForFunction(
  () => document.querySelector(".portfolio-root")?.getAttribute("data-state") === "explore",
  { timeout: 15000 },
);
/* Let the scroll effect subscribe before dispatching the first step. */
await new Promise((resolve) => setTimeout(resolve, 700));
/* Dispatch deterministic wheel steps in-page and wait for React's rAF
   coalescing so every sample is read after the state has been applied. */
const { forward, backward } = await page.evaluate(async () => {
  const root = document.querySelector(".portfolio-root");
  const get = () => Number(root?.getAttribute("data-progress"));
  const wheel = (deltaY) =>
    window.dispatchEvent(new WheelEvent("wheel", { deltaY, bubbles: true }));
  /* Wait for each coalesced rAF update to land before sending the next step;
     headless rAF is throttled and would otherwise merge several steps. */
  const step = async (deltaY) => {
    const before = get();
    wheel(deltaY);
    let changed = false;
    for (let i = 0; i < 60; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
      if (get() !== before) {
        changed = true;
        break;
      }
    }
    /* If the listener was not ready for the first event, resend it once. */
    if (!changed) {
      wheel(deltaY);
      for (let i = 0; i < 60; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
        if (get() !== before) break;
      }
    }
    return get();
  };
  const f = [];
  for (let i = 0; i < 20; i++) f.push(await step(60));
  const b = [];
  for (let i = 0; i < 20; i++) b.push(await step(-60));
  return { forward: f, backward: b };
});
let worstReversal = 0;
for (let k = 1; k <= 19; k++) {
  worstReversal = Math.max(
    worstReversal,
    Math.abs(forward[k - 1] - backward[19 - k]),
  );
}
record("scroll: 20-step reversibility ≤ 0.002", worstReversal <= 0.002, String(worstReversal));
record("scroll: returns to start ≤ 0.002", Math.abs(backward[19]) <= 0.002, String(backward[19]));

/* ------------------------- frame / cost probes -------------------------- */
const sampleFrames = async (scrub) => {
  await page.evaluate(() => {
    window.__frames = [];
    let last = performance.now();
    const loop = (t) => {
      window.__frames.push(t - last);
      last = t;
      if (window.__frames.length < 100) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  if (scrub) {
    for (let i = 0; i < 30; i++) await page.mouse.wheel({ deltaY: i % 2 ? -35 : 35 });
  }
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const frames = (await page.evaluate(() => window.__frames ?? [])).slice(1);
  return {
    long: frames.filter((f) => f > 32).length,
    worst: Math.max(0, ...frames),
  };
};

/* Reader invariant: the inherited book must not regress while the 3D scene
   is mounted behind it (the scene render loop is paused in this state). */
await load(VIEWPORTS[0], MODES[1], "blog");
await new Promise((resolve) => setTimeout(resolve, 3500)); /* hydration settles */
const backdrop = await page.evaluate(() => ({
  canvas: Boolean(document.querySelector(".scene-canvas .scene-stage, .scene-canvas canvas")),
  background: getComputedStyle(document.querySelector(".reader-layer")).backgroundImage,
}));
record("reader: library canvas still mounted", backdrop.canvas);
record("reader: dim library backdrop", /gradient/.test(backdrop.background));
const readerFrames = await sampleFrames(false);
record(
  `frames: reader 0 over 32ms (${readerFrames.long})`,
  readerFrames.long === 0,
  `worst ${readerFrames.worst.toFixed(1)}ms`,
);

/* Scene probe. Headless CI uses software WebGL; report the measured ceiling
   instead of pretending it is a 60fps GPU run. */
await load(VIEWPORTS[0], MODES[0], "blog");
await page.click('.reader-switch button[aria-label="Close book and return to the library"]');
await page.waitForFunction(
  () => document.querySelector(".portfolio-root")?.getAttribute("data-state") === "explore",
  { timeout: 15000 },
);
await new Promise((resolve) => setTimeout(resolve, 800));
const sceneFrames = await sampleFrames(true);
const stageMetrics = await page.evaluate(() => {
  const stage = document.querySelector(".scene-stage");
  const img = document.querySelector(".scene-stage-bg");
  if (!stage || !(img instanceof HTMLImageElement)) return null;
  const r = stage.getBoundingClientRect();
  return {
    stageW: Math.round(r.width),
    stageH: Math.round(r.height),
    naturalW: img.naturalWidth,
    naturalH: img.naturalHeight,
  };
});
record(
  `stage covers viewport in 16:9 (${stageMetrics?.stageW ?? 0}x${stageMetrics?.stageH ?? 0})`,
  Boolean(stageMetrics && stageMetrics.stageW >= 1440 && stageMetrics.stageH >= 900),
);
record(
  `background image loaded (${stageMetrics?.naturalW ?? 0}x${stageMetrics?.naturalH ?? 0})`,
  Boolean(stageMetrics && stageMetrics.naturalW === 1024 && stageMetrics.naturalH === 576),
);

/* ------------------------------- console -------------------------------- */
record("console: no errors", consoleErrors.length === 0, consoleErrors.join(" | "));

const passed = results.filter((r) => r.passed).length;
const summary = `${passed}/${results.length} checks passed\nworst reversal ${worstReversal.toFixed(4)}\nreader worst frame ${readerFrames.worst.toFixed(1)}ms\nscene worst frame ${sceneFrames.worst.toFixed(1)}ms`;
fs.writeFileSync(
  path.join(OUT, "result.txt"),
  `${summary}\n\n${results.map((r) => `${r.passed ? "PASS" : "FAIL"} ${r.name}`).join("\n")}\n`,
);
console.log(summary);
await browser.close();
process.exit(passed === results.length ? 0 : 1);
