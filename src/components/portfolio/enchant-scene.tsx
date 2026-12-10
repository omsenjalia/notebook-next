"use client";

/**
 * Phase 3 + Phase 4: Locked 16:9 stage with real HTML/CSS weathered stone &
 * carved wood bookshelf, 6 clickable books, image-space masked animations
 * (clouds, waterfall, portal, dust), and real-time Asia/Kolkata lighting.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import {
  computeTimeLook,
  formatHour,
  getCurrentZoneHour,
  MASK_BOUNDS,
  parseTimeParam,
} from "./sanctuary-effects";
import { SECTIONS } from "./sections";

export type SceneProps = {
  progress: number;
  mode: "scroll" | "direct";
  reducedMotion: boolean;
  paused: boolean;
  onSelect: (id: string) => void;
  onFallback: () => void;
  tooltipRef: RefObject<HTMLDivElement | null>;
};

/** Locked shelf alignment on the 16:9 stage (% of stage width/height). */
const SHELF_CONFIG = { x: 52.6, y: 67.0, scale: 1.0 };

/** Shelf board & book slot positions (% of the 615x895 bookcase image). */
const SHELF_SLOTS = {
  top: { left: 10.4, bottom: 71.8, width: 21.6, height: 17.6 },
  second: { left: 10.4, bottom: 53.6, width: 34.0, height: 18.6 },
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (n: number) =>
  n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Book that flies out on scroll (first book on the top shelf: About). */
const SCROLL_BOOK_ID = "about";

const STARS = Array.from({ length: 28 }, (_, i) => ({
  x: 26 + ((i * 37) % 64),
  y: 3 + ((i * 23) % 30),
  r: 0.7 + (i % 3) * 0.45,
  phase: i * 1.1,
}));

export function EnchantScene({
  progress,
  mode,
  reducedMotion,
  paused,
  onSelect,
}: SceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);

  /* Temporary debug controls (visible only with ?debug=1). */
  const [shelfX, setShelfX] = useState(SHELF_CONFIG.x);
  const [shelfY, setShelfY] = useState(SHELF_CONFIG.y);
  const [shelfScale, setShelfScale] = useState(SHELF_CONFIG.scale);
  const [isPhone, setIsPhone] = useState(false);
  const [showMasks, setShowMasks] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [timeOverride, setTimeOverride] = useState<number | null>(null);
  const [liveHour, setLiveHour] = useState<number>(17.5);

  const activeHour = timeOverride ?? liveHour;
  const look = computeTimeLook(activeHour);
  const lookRef = useRef(look);
  const stateRef = useRef({ reducedMotion, paused, isPhone, showMasks });

  useEffect(() => {
    lookRef.current = look;
  });

  useEffect(() => {
    stateRef.current = { reducedMotion, paused, isPhone, showMasks };
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);

    const params = new URLSearchParams(window.location.search);
    if (params.get("masks") === "1") setShowMasks(true);
    if (params.get("debug") === "1") setShowDebug(true);
    const forcedTime = parseTimeParam(params.get("time"));
    if (forcedTime !== null) {
      setTimeOverride(forcedTime);
    } else {
      setLiveHour(getCurrentZoneHour());
    }

    const timer = window.setInterval(() => {
      setLiveHour(getCurrentZoneHour());
    }, 60_000);

    return () => {
      mq.removeEventListener("change", update);
      window.clearInterval(timer);
    };
  }, []);

  /* Stage 16:9 cover layout centered on (52%, 60%) of the image. */
  useEffect(() => {
    const mount = mountRef.current;
    const stage = stageRef.current;
    if (!mount || !stage) return;

    const layout = () => {
      const vw = mount.clientWidth || window.innerWidth || 1;
      const vh = mount.clientHeight || window.innerHeight || 1;
      const aspect = 16 / 9;

      let sw = vw;
      let sh = vw / aspect;
      if (sh < vh) {
        sh = vh;
        sw = vh * aspect;
      }

      const x = Math.min(0, Math.max(vw - sw, vw * 0.5 - sw * 0.52));
      const y = Math.min(0, Math.max(vh - sh, vh * 0.5 - sh * 0.6));

      stage.style.width = `${Math.round(sw)}px`;
      stage.style.height = `${Math.round(sh)}px`;
      stage.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(mount);
    return () => observer.disconnect();
  }, []);

  /* GPU-light 2D canvas loop for masked clouds, waterfall, portal sparks, stars & dust. */
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1280;
    const H = 720;
    canvas.width = W;
    canvas.height = H;

    const sparks = Array.from({ length: 14 }, (_, i) => ({
      x: MASK_BOUNDS.portal.x + 1.5 + ((i * 2.1) % (MASK_BOUNDS.portal.w - 3)),
      y: MASK_BOUNDS.portal.y + 8 + ((i * 4.3) % (MASK_BOUNDS.portal.h - 10)),
      speed: 1.8 + (i % 4) * 0.55,
      size: 1.2 + (i % 3) * 0.6,
      phase: i * 0.9,
    }));

    const dust = Array.from({ length: 16 }, (_, i) => ({
      x: 15 + ((i * 19.3) % 72),
      y: 18 + ((i * 13.7) % 66),
      vx: 0.35 + (i % 3) * 0.15,
      vy: -0.25 - (i % 4) * 0.1,
      size: 1.1 + (i % 3) * 0.5,
      phase: i * 1.4,
    }));

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let tabHidden = document.hidden;

    const onVisibility = () => {
      tabHidden = document.hidden;
      last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const { reducedMotion: rm, paused: isPaused, isPhone: phone, showMasks: masks } =
        stateRef.current;
      if (isPaused || tabHidden) return;

      const dt = Math.min(0.05, Math.max(0, (now - last) * 0.001));
      last = now;
      if (!rm) elapsed += dt;

      const t = elapsed;
      const curLook = lookRef.current;

      ctx.clearRect(0, 0, W, H);

      /* ---------------- 1. SKY MASK: night sky, stars, moon & drifting clouds ---------------- */
      const skyX = (MASK_BOUNDS.sky.x / 100) * W;
      const skyY = (MASK_BOUNDS.sky.y / 100) * H;
      const skyW = (MASK_BOUNDS.sky.w / 100) * W;
      const skyH = (MASK_BOUNDS.sky.h / 100) * H;

      ctx.save();
      ctx.beginPath();
      ctx.rect(skyX, skyY, skyW, skyH);
      ctx.clip();

      if (curLook.nightSky > 0.02) {
        const skyGrad = ctx.createRadialGradient(
          skyX + skyW * 0.52,
          skyY + skyH * 0.22,
          skyW * 0.1,
          skyX + skyW * 0.52,
          skyY + skyH * 0.25,
          skyW * 0.62,
        );
        skyGrad.addColorStop(0, `rgba(6, 14, 30, ${0.84 * curLook.nightSky})`);
        skyGrad.addColorStop(0.7, `rgba(10, 22, 42, ${0.58 * curLook.nightSky})`);
        skyGrad.addColorStop(1, "rgba(10, 22, 42, 0)");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(skyX, skyY, skyW, skyH);

        // Twinkling stars
        for (const s of STARS) {
          const sx = (s.x / 100) * W;
          const sy = (s.y / 100) * H;
          const alpha =
            curLook.nightSky * (0.45 + 0.55 * Math.sin(t * 2.1 + s.phase)) * 0.85;
          ctx.fillStyle = `rgba(235, 245, 255, ${Math.max(0, alpha)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Soft glowing moon
        const mx = 0.72 * W;
        const my = 0.13 * H;
        const moonGlow = ctx.createRadialGradient(mx, my, 8, mx, my, 76);
        moonGlow.addColorStop(0, `rgba(245, 248, 255, ${0.9 * curLook.nightSky})`);
        moonGlow.addColorStop(0.24, `rgba(210, 228, 255, ${0.42 * curLook.nightSky})`);
        moonGlow.addColorStop(1, "rgba(160, 200, 255, 0)");
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(mx, my, 76, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* ---------------- 2. WATERFALL MASK: downward streaks & pulsing mist ---------------- */
      const wfX = (MASK_BOUNDS.waterfall.x / 100) * W;
      const wfY = (MASK_BOUNDS.waterfall.y / 100) * H;
      const wfW = (MASK_BOUNDS.waterfall.w / 100) * W;
      const wfH = (MASK_BOUNDS.waterfall.h / 100) * H;

      ctx.save();
      ctx.beginPath();
      ctx.rect(wfX, wfY, wfW, wfH);
      ctx.clip();

      for (let i = 0; i < 8; i++) {
        const sx = wfX + (i / 8) * wfW + 2;
        const sy = wfY + (((i * 29 + t * 54) % (wfH + 40)) - 20);
        const sg = ctx.createLinearGradient(0, sy, 0, sy + 28);
        sg.addColorStop(0, "rgba(225, 245, 255, 0)");
        sg.addColorStop(0.5, "rgba(235, 248, 255, 0.36)");
        sg.addColorStop(1, "rgba(225, 245, 255, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(sx, sy, 2, 28);
      }
      ctx.restore();

      // Soft pulsing mist at waterfall base
      const mistX = ((MASK_BOUNDS.waterfall.x + MASK_BOUNDS.waterfall.w * 0.5) / 100) * W;
      const mistY = (MASK_BOUNDS.waterfall.mistY / 100) * H;
      const mistR = (MASK_BOUNDS.waterfall.mistW / 100) * W;
      const mistAlpha = 0.22 + Math.sin(t * 1.1) * 0.06;
      const mg = ctx.createRadialGradient(mistX, mistY, 4, mistX, mistY, mistR);
      mg.addColorStop(0, `rgba(225, 238, 245, ${mistAlpha})`);
      mg.addColorStop(1, "rgba(225, 238, 245, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mistX, mistY, mistR, mistR * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      /* ---------------- 3. PORTAL MASK: breathing glow, spill & rising sparks ---------------- */
      const pX = (MASK_BOUNDS.portal.x / 100) * W;
      const pY = (MASK_BOUNDS.portal.y / 100) * H;
      const pW = (MASK_BOUNDS.portal.w / 100) * W;
      const pH = (MASK_BOUNDS.portal.h / 100) * H;
      const pCx = pX + pW * 0.5;
      const pCy = pY + pH * 0.54;

      const breath = 0.85 + Math.sin(t * 1.8) * 0.1 + Math.sin(t * 5.1) * 0.03;
      const pAlpha = (0.28 + curLook.portalBoost * 0.44) * breath;
      const pRadius = pH * (0.72 + curLook.portalBoost * 0.35);

      const pg = ctx.createRadialGradient(pCx, pCy, 6, pCx, pCy, pRadius);
      pg.addColorStop(0, `rgba(255, 242, 196, ${pAlpha})`);
      pg.addColorStop(0.42, `rgba(255, 185, 76, ${pAlpha * 0.58})`);
      pg.addColorStop(1, "rgba(235, 125, 28, 0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pCx, pCy, pRadius, 0, Math.PI * 2);
      ctx.fill();

      // Rising portal sparks clipped to PORTAL_MASK
      ctx.beginPath();
      ctx.rect(pX, pY, pW, pH);
      ctx.clip();
      const sparkLimit = phone ? 6 : sparks.length;
      for (let i = 0; i < sparkLimit; i++) {
        const sp = sparks[i];
        const sy = pY + pH - (((t * sp.speed * 10 + sp.phase * 25) % pH + pH) % pH);
        const sx = (sp.x / 100) * W + Math.sin(t * 2 + sp.phase) * 4;
        ctx.fillStyle = `rgba(255, 238, 175, ${0.5 + curLook.portalBoost * 0.35})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* ---------------- 4. SPARSE FLOATING DUST & POLLEN ---------------- */
      const dustLimit = phone ? 6 : dust.length;
      for (let i = 0; i < dustLimit; i++) {
        const d = dust[i];
        const dx = (((d.x / 100) * W + t * d.vx * 12) % W + W) % W;
        const dy = (((d.y / 100) * H + t * d.vy * 12) % H + H) % H;
        const da = 0.25 + 0.2 * Math.sin(t * 1.6 + d.phase);
        ctx.fillStyle = `rgba(255, 236, 176, ${da})`;
        ctx.beginPath();
        ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ---------------- 5. DEBUG MASKS (?masks=1) ---------------- */
      if (masks) {
        const drawDebugBox = (
          label: string,
          xPct: number,
          yPct: number,
          wPct: number,
          hPct: number,
        ) => {
          const rx = (xPct / 100) * W;
          const ry = (yPct / 100) * H;
          const rw = (wPct / 100) * W;
          const rh = (hPct / 100) * H;
          ctx.fillStyle = "rgba(255, 36, 36, 0.38)";
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = "rgba(255, 90, 90, 0.95)";
          ctx.lineWidth = 2;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText(label, rx + 8, ry + 20);
        };
        drawDebugBox("SKY MASK", MASK_BOUNDS.sky.x, MASK_BOUNDS.sky.y, MASK_BOUNDS.sky.w, MASK_BOUNDS.sky.h);
        drawDebugBox(
          "WATERFALL",
          MASK_BOUNDS.waterfall.x,
          MASK_BOUNDS.waterfall.y,
          MASK_BOUNDS.waterfall.w,
          MASK_BOUNDS.waterfall.h,
        );
        drawDebugBox(
          "PORTAL MASK",
          MASK_BOUNDS.portal.x,
          MASK_BOUNDS.portal.y,
          MASK_BOUNDS.portal.w,
          MASK_BOUNDS.portal.h,
        );
      }
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const handedOverRef = useRef(false);

  useEffect(() => {
    if (mode !== "scroll" || paused) return;
    if (progress >= 0.97 && !handedOverRef.current) {
      handedOverRef.current = true;
      onSelect(SCROLL_BOOK_ID);
    } else if (progress < 0.9) {
      handedOverRef.current = false;
    }
  }, [progress, mode, paused, onSelect]);

  /* Top shelf: About, Contact, Credits; Second shelf: Blog, Projects, Resume */
  const topRow = SECTIONS.slice(3, 6);
  const midRow = SECTIONS.slice(0, 3);
  const effectiveScale = isPhone ? shelfScale * 1.24 : shelfScale;
  const shelfFilter = `${look.filter} brightness(0.76) contrast(1.06) saturate(0.78)`;
  const flyingActive = !paused && mode === "scroll" && progress > 0.005;
  const slideT = clamp01(progress / 0.22);
  const flyT = easeInOut(clamp01((progress - 0.22) / 0.72));
  const flyScale = lerp(0.16, 0.24, slideT) + flyT * 0.76;
  const flyRotY = reducedMotion ? 0 : flyT * 720;
  const flyRotZ = reducedMotion ? 0 : Math.sin(flyT * Math.PI) * 9;
  const flyOffsetX = lerp(-4.5, 0, flyT);
  const flyOffsetY = lerp(-12, 0, flyT) - (reducedMotion ? 0 : Math.sin(flyT * Math.PI) * 8);
  const flyingSpec = SECTIONS.find((s) => s.id === SCROLL_BOOK_ID) ?? SECTIONS[3];

  return (
    <div className="scene-canvas" ref={mountRef}>
      <div className="scene-stage" ref={stageRef}>
        <img
          src="/images/scene-bg.webp"
          alt=""
          className="scene-stage-bg"
          style={{ filter: look.filter }}
          draggable={false}
          aria-hidden="true"
        />

        {/* Real-time atmospheric color tint */}
        <div
          className="scene-tint-overlay"
          style={{
            backgroundColor: look.tintColor,
            opacity: look.tintOpacity,
          }}
          aria-hidden="true"
        />

        {/* Masked sky/waterfall/portal/dust animations */}
        <canvas
          ref={fxCanvasRef}
          className="scene-effects-canvas"
          aria-hidden="true"
        />

        {/* Antique carved oak bookcase photo standing on the stone medallion */}
        <div
          className="sanctuary-shelf"
          data-night={look.nightSky > 0.5 ? "true" : "false"}
          style={
            {
              left: `${shelfX}%`,
              top: `${shelfY}%`,
              transform: `translate(-50%, -100%) scale(${effectiveScale})`,
              filter: shelfFilter,
            } as CSSProperties
          }
        >
          <div className="shelf-contact-shadow" aria-hidden="true" />

          <div className="shelf-photo-wrap">
            <img
              src="/images/bookcase.webp"
              alt=""
              className="shelf-photo"
              draggable={false}
              aria-hidden="true"
            />
            <div
              className="shelf-light-match"
              style={{ "--portal-boost": look.portalBoost } as CSSProperties}
              aria-hidden="true"
            />
            <div className="shelf-interior-vignette" aria-hidden="true" />

            {/* Sparse, thin muted-olive vine leaves & irregular moss hugging carved edges */}
            <svg
              className="shelf-foliage shelf-foliage--top-left"
              viewBox="0 0 80 60"
              aria-hidden="true"
            >
              <path d="M8 6 Q24 18 16 38 Q12 48 22 56" stroke="#2d391c" strokeWidth="2" fill="none" />
              <ellipse cx="18" cy="14" rx="7" ry="3.2" transform="rotate(-28 18 14)" fill="#3f4e28" />
              <ellipse cx="11" cy="25" rx="6" ry="2.8" transform="rotate(24 11 25)" fill="#344220" />
              <ellipse cx="22" cy="33" rx="6.5" ry="3" transform="rotate(-22 22 33)" fill="#4c5a30" />
              <ellipse cx="15" cy="46" rx="5" ry="2.4" transform="rotate(18 15 46)" fill="#3a4924" />
            </svg>
            <svg
              className="shelf-foliage shelf-foliage--top-right"
              viewBox="0 0 80 60"
              aria-hidden="true"
            >
              <path d="M70 8 Q56 20 64 42" stroke="#2d391c" strokeWidth="1.8" fill="none" />
              <ellipse cx="60" cy="16" rx="6.5" ry="3" transform="rotate(26 60 16)" fill="#3d4c27" />
              <ellipse cx="67" cy="28" rx="5.5" ry="2.6" transform="rotate(-22 67 28)" fill="#33401f" />
              <ellipse cx="58" cy="39" rx="5" ry="2.3" transform="rotate(16 58 39)" fill="#49572e" />
            </svg>
            <svg
              className="shelf-foliage shelf-foliage--base-left"
              viewBox="0 0 100 40"
              aria-hidden="true"
            >
              <path d="M8 34 Q22 24 38 32 Q50 36 62 31 L56 38 L10 38 Z" fill="#354321" opacity="0.88" />
              <ellipse cx="16" cy="24" rx="6" ry="2.6" transform="rotate(-35 16 24)" fill="#49582e" />
              <ellipse cx="28" cy="26" rx="5.5" ry="2.4" transform="rotate(20 28 26)" fill="#3d4c27" />
            </svg>
            <svg
              className="shelf-foliage shelf-foliage--base-right"
              viewBox="0 0 100 40"
              aria-hidden="true"
            >
              <path d="M36 33 Q54 25 72 31 Q84 35 94 33 L90 38 L38 38 Z" fill="#323f1f" opacity="0.86" />
              <ellipse cx="78" cy="25" rx="6" ry="2.5" transform="rotate(30 78 25)" fill="#46542c" />
              <ellipse cx="66" cy="27" rx="5" ry="2.3" transform="rotate(-18 66 27)" fill="#3a4924" />
            </svg>

            {[
              { row: topRow, slot: SHELF_SLOTS.top, offset: 0 },
              { row: midRow, slot: SHELF_SLOTS.second, offset: 3 },
            ].map(({ row, slot, offset }) => (
              <div
                key={offset}
                className="shelf-book-slot"
                style={{
                  left: `${slot.left}%`,
                  bottom: `${slot.bottom}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`,
                }}
              >
                {row.map((spec, colIdx) => {
                  const idx = offset + colIdx;
                  const heightPct = [96, 90, 94, 95, 98, 91][idx] ?? 94;
                  const isFlyingOut = flyingActive && spec.id === SCROLL_BOOK_ID;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      className="sanctuary-book"
                      onClick={() => onSelect(spec.id)}
                      aria-label={`Open the ${spec.title} book`}
                      style={
                        {
                          height: `${heightPct}%`,
                          "--book-color": spec.colour,
                          "--book-glow": spec.glow,
                          opacity: isFlyingOut ? 0 : 1,
                          pointerEvents: isFlyingOut ? "none" : "auto",
                        } as CSSProperties
                      }
                    >
                      <span className="book-spine-band book-spine-band--top" aria-hidden="true" />
                      <span className="book-label">{spec.title}</span>
                      <span className="book-spine-band book-spine-band--bottom" aria-hidden="true" />
                      <span className="book-hover-tag" aria-hidden="true">
                        <strong>{spec.title}</strong>
                        <span>{spec.tagline}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll-driven 3D CSS book flight overlay (pointer-events: none) */}
      {flyingActive && (
        <div
          className="scroll-flight-layer"
          aria-hidden="true"
          style={{ "--flight-dim": (progress * 0.68).toFixed(3) } as CSSProperties}
        >
          <div className="scroll-flight-dim" />
          <div
            className="scroll-flight-book sanctuary-book"
            style={
              {
                "--book-color": flyingSpec.colour,
                "--book-glow": flyingSpec.glow,
                opacity: reducedMotion ? lerp(1, 0.92, flyT) : 1,
                transform: `translate3d(${flyOffsetX.toFixed(2)}vw, ${flyOffsetY.toFixed(2)}vh, ${(slideT * 60).toFixed(1)}px) rotateY(${flyRotY.toFixed(1)}deg) rotateZ(${flyRotZ.toFixed(2)}deg) scale(${flyScale.toFixed(3)})`,
              } as CSSProperties
            }
          >
            <span className="book-spine-band book-spine-band--top" />
            <span className="book-label scroll-flight-label">{flyingSpec.title}</span>
            <span className="book-spine-band book-spine-band--bottom" />
          </div>
        </div>
      )}

      {/* Debug panel hidden for normal visitors; shown only with ?debug=1 */}
      {showDebug && (
        <aside className="shelf-debug-panel" aria-label="Scene debug controls">
          <div className="shelf-debug-title">Shelf &amp; Time Debug</div>
          <label>
            <span>X: {shelfX.toFixed(1)}%</span>
            <input
              type="range"
              min="40"
              max="65"
              step="0.1"
              value={shelfX}
              onChange={(e) => setShelfX(Number(e.target.value))}
            />
          </label>
          <label>
            <span>Y: {shelfY.toFixed(1)}%</span>
            <input
              type="range"
              min="55"
              max="78"
              step="0.1"
              value={shelfY}
              onChange={(e) => setShelfY(Number(e.target.value))}
            />
          </label>
          <label>
            <span>Scale: {shelfScale.toFixed(2)}</span>
            <input
              type="range"
              min="0.6"
              max="1.6"
              step="0.02"
              value={shelfScale}
              onChange={(e) => setShelfScale(Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Time: {formatHour(activeHour)} ({look.name})
            </span>
            <input
              type="range"
              min="0"
              max="23.95"
              step="0.05"
              value={activeHour}
              onChange={(e) => setTimeOverride(Number(e.target.value))}
            />
          </label>
        </aside>
      )}

      {/* Always-available keyboard/screen-reader path to every book. */}
      <div className="scene-a11y">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            aria-label={`Open the ${section.title} book`}
          >
            {section.title}
          </button>
        ))}
      </div>
    </div>
  );
}
