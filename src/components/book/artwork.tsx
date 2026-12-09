import { memo } from "react";
import { component$ } from "@/lib/qwik-compat";

/**
 * Small, self-contained illustrated "prints" used as placeholders for the
 * personal photographs of the original notebook. Everything is drawn with
 * SVG so the clone has no external image dependencies.
 */

export type ArtKind =
  | "stage"
  | "hills"
  | "botanical"
  | "blueprint"
  | "blocks"
  | "jungle"
  | "editorial"
  | "portrait"
  | "desk"
  | "dunes"
  | "city"
  | "waves";

type Props = {
  kind: ArtKind;
  className?: string;
  /** Adds a warm paper grain + vignette on top of the drawing. */
  grain?: boolean;
};

const Grain = () => (
  <filter id="grain">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.9"
      numOctaves="2"
      stitchTiles="stitch"
    />
    <feColorMatrix type="saturate" values="0" />
    <feComponentTransfer>
      <feFuncA type="linear" slope="0.14" />
    </feComponentTransfer>
  </filter>
);

const Scene = {
  stage: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of an empty theatre stage">
      <defs>
        <linearGradient id="stage-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2a24" />
          <stop offset="0.55" stopColor="#42513d" />
          <stop offset="1" stopColor="#c9a06a" />
        </linearGradient>
        <radialGradient id="stage-glow" cx="50%" cy="38%" r="55%">
          <stop offset="0" stopColor="#f4dfb4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f4dfb4" stopOpacity="0" />
        </radialGradient>
        <pattern id="stage-curtain" width="46" height="800" patternUnits="userSpaceOnUse">
          <rect width="46" height="800" fill="#26352c" />
          <path d="M8 0C4 200 18 380 10 800M30 0c8 220-6 400 4 800" stroke="#0e1712" strokeWidth="7" fill="none" opacity="0.6" />
          <path d="M22 0c-2 240 6 420 0 800" stroke="#55654e" strokeWidth="2" opacity="0.5" fill="none" />
        </pattern>
      </defs>
      <rect width="600" height="800" fill="url(#stage-bg)" />
      <rect width="600" height="330" fill="url(#stage-curtain)" opacity="0.95" />
      <rect y="300" width="600" height="150" fill="url(#stage-glow)" />
      <rect x="118" y="270" width="364" height="250" rx="6" fill="#171310" opacity="0.85" />
      <rect x="118" y="270" width="364" height="250" rx="6" fill="none" stroke="#6b5b44" strokeWidth="4" />
      <path d="M118 520h364v40H118z" fill="#4a3c2c" />
      <rect x="0" y="520" width="600" height="280" fill="#8a6b45" />
      <path d="M0 560h600M0 600h600M0 640h600M0 680h600M0 720h600M0 760h600" stroke="#6d5233" strokeWidth="3" opacity="0.6" />
      <path d="M60 800L190 520h40L100 800zM540 800L410 520h-40l130 280z" fill="#5d4529" opacity="0.55" />
      <g fill="#1d1915">
        <circle cx="300" cy="470" r="20" />
        <rect x="286" y="485" width="28" height="58" rx="10" />
        <path d="M290 540l-16 46M310 540l16 46" stroke="#1d1915" strokeWidth="14" strokeLinecap="round" />
        <path d="M270 500l-26 30M330 500l30 -22" stroke="#1d1915" strokeWidth="10" strokeLinecap="round" />
        <path d="M262 585h44l10 30h-64z" />
      </g>
      <ellipse cx="300" cy="620" rx="90" ry="16" fill="#3c2f1e" opacity="0.4" />
      <circle cx="300" cy="86" r="26" fill="#efe2c0" opacity="0.8" />
    </svg>
  ),

  hills: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of layered hills at sunset">
      <defs>
        <linearGradient id="hills-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e6c8" />
          <stop offset="1" stopColor="#e7b98a" />
        </linearGradient>
        <linearGradient id="hills-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3512f" />
          <stop offset="1" stopColor="#8f3a22" />
        </linearGradient>
        <linearGradient id="hills-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d98245" />
          <stop offset="1" stopColor="#c06330" />
        </linearGradient>
        <linearGradient id="hills-c" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f5a45" />
          <stop offset="1" stopColor="#2c4033" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#hills-sky)" />
      <circle cx="410" cy="220" r="105" fill="#f7d9a4" opacity="0.9" />
      <circle cx="410" cy="220" r="76" fill="#f9e3bb" />
      <path d="M0 460C120 380 210 430 300 470s210 20 300-60v390H0z" fill="url(#hills-a)" />
      <path d="M0 540C140 470 230 520 330 550s180 0 270-50v300H0z" fill="url(#hills-b)" />
      <path d="M0 640c150-50 260 0 360 20s170-10 240-40v180H0z" fill="url(#hills-c)" />
      <path d="M0 700c130-20 240 20 340 30s180-10 260-30v100H0z" fill="#23352a" />
      <g stroke="#f3e6c8" strokeWidth="3" opacity="0.55" fill="none">
        <path d="M60 620c60-18 120-18 180 0M360 600c50-14 100-12 150 4" />
        <path d="M120 680c40-10 80-8 120 2M330 660c40-12 80-10 120 2" />
      </g>
      <g fill="#2b2119">
        <rect x="292" y="572" width="8" height="26" rx="3" />
        <circle cx="296" cy="562" r="8" />
      </g>
    </svg>
  ),

  botanical: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of botanical leaves">
      <defs>
        <linearGradient id="bot-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#123c3a" />
          <stop offset="1" stopColor="#1f5b4b" />
        </linearGradient>
        <linearGradient id="bot-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb08a" />
          <stop offset="1" stopColor="#3d7a63" />
        </linearGradient>
        <linearGradient id="bot-leaf2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d49b" />
          <stop offset="1" stopColor="#7d9d6d" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#bot-bg)" />
      <circle cx="300" cy="270" r="170" fill="#e7d7a2" opacity="0.16" />
      <circle cx="300" cy="270" r="120" fill="#efdfae" opacity="0.22" />
      <g fill="url(#bot-leaf)" opacity="0.95">
        <path d="M300 740C120 700 40 520 60 380c140 10 240 130 240 360z" />
        <path d="M310 740c180-50 250-230 230-380c-140 20-230 140-230 380z" opacity="0.85" />
      </g>
      <g fill="url(#bot-leaf2)" opacity="0.85">
        <path d="M292 720C190 620 160 460 190 340c100 60 130 200 102 380z" />
        <path d="M318 730c100-110 120-270 88-390c-100 60-122 210-88 390z" />
      </g>
      <g stroke="#0c2a26" strokeWidth="4" opacity="0.5" fill="none">
        <path d="M300 740C210 640 150 520 120 420M300 740c90-110 150-230 180-330" />
      </g>
      <g fill="#0e2b27" opacity="0.55">
        <path d="M0 800V520c40-90 90-120 150-130-40 110-40 240 10 410z" />
        <path d="M600 800V500c-50-80-100-100-160-110 50 110 50 250 0 410z" />
      </g>
      <circle cx="120" cy="120" r="4" fill="#f2e6bb" opacity="0.8" />
      <circle cx="490" cy="180" r="3" fill="#f2e6bb" opacity="0.7" />
      <circle cx="430" cy="80" r="2" fill="#f2e6bb" opacity="0.6" />
    </svg>
  ),

  blueprint: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a technical blueprint">
      <defs>
        <linearGradient id="bp-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10233f" />
          <stop offset="1" stopColor="#1b3a63" />
        </linearGradient>
        <pattern id="bp-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0v40" fill="none" stroke="#4f7fae" strokeWidth="1" opacity="0.35" />
        </pattern>
      </defs>
      <rect width="600" height="800" fill="url(#bp-bg)" />
      <rect width="600" height="800" fill="url(#bp-grid)" />
      <g fill="none" stroke="#8fc2e8" strokeWidth="2.5" opacity="0.9">
        <circle cx="300" cy="330" r="150" />
        <circle cx="300" cy="330" r="100" strokeDasharray="6 8" />
        <circle cx="300" cy="330" r="52" />
        <path d="M120 330h360M300 150v360" strokeDasharray="4 10" opacity="0.7" />
        <path d="M300 180l120 240H180z" opacity="0.8" />
        <rect x="210" y="250" width="180" height="160" rx="10" opacity="0.6" />
      </g>
      <g fill="#bfe0f7">
        <circle cx="300" cy="330" r="10" />
        <circle cx="420" cy="420" r="7" />
        <circle cx="180" cy="420" r="7" />
        <circle cx="300" cy="180" r="6" />
      </g>
      <g stroke="#7fb2da" strokeWidth="1.5" opacity="0.6" fill="none">
        <path d="M80 620h440M80 660h300M80 700h360" />
        <path d="M80 560h200" />
      </g>
      <g fill="#7fb2da" opacity="0.8" fontFamily="monospace" fontSize="14">
        <text x="80" y="540">STACK / 01</text>
        <text x="80" y="750">SCALE 1:1 — PLACEHOLDER SHEET</text>
      </g>
    </svg>
  ),

  blocks: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of geometric arches">
      <defs>
        <linearGradient id="bl-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dfc4" />
          <stop offset="1" stopColor="#f0c9a2" />
        </linearGradient>
        <linearGradient id="bl-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d95f3b" />
          <stop offset="1" stopColor="#b8452b" />
        </linearGradient>
        <linearGradient id="bl-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9a15c" />
          <stop offset="1" stopColor="#d07f3c" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#bl-bg)" />
      <path d="M110 640V330a190 190 0 0 1 380 0v310z" fill="url(#bl-a)" />
      <path d="M180 640V350a120 120 0 0 1 240 0v290z" fill="#f4dfc6" />
      <path d="M240 640V380a60 60 0 0 1 120 0v260z" fill="url(#bl-b)" />
      <rect x="280" y="180" width="40" height="40" fill="#f4dfc6" opacity="0.8" />
      <circle cx="300" cy="120" r="34" fill="#b8452b" opacity="0.85" />
      <g fill="#b8452b" opacity="0.7">
        <circle cx="110" cy="740" r="50" />
        <circle cx="500" cy="710" r="70" opacity="0.35" />
      </g>
      <path d="M0 700h600v100H0z" fill="#8f3a22" opacity="0.9" />
      <g stroke="#f6dfc4" strokeWidth="3" opacity="0.7">
        <path d="M40 720h120M220 720h90M420 720h140" />
      </g>
    </svg>
  ),

  jungle: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a lush jungle">
      <defs>
        <linearGradient id="ju-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f2e1c" />
          <stop offset="0.6" stopColor="#1d4a2b" />
          <stop offset="1" stopColor="#081a10" />
        </linearGradient>
        <radialGradient id="ju-glow" cx="50%" cy="30%" r="60%">
          <stop offset="0" stopColor="#d9d26a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#d9d26a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#ju-bg)" />
      <rect width="600" height="800" fill="url(#ju-glow)" />
      <g fill="#0b2416" opacity="0.9">
        <path d="M0 800V440c90-40 150 20 190 90 30 50 30 120 10 270z" />
        <path d="M600 800V400c-100-20-170 50-200 130-20 60-10 150 10 270z" />
      </g>
      <g fill="#2f6a42" opacity="0.9">
        <path d="M120 800c-20-170 20-300 120-390 20 130-10 270-60 390z" />
        <path d="M480 800c20-190-30-320-140-410-20 140 20 290 80 410z" />
      </g>
      <g fill="#d9d26a" opacity="0.9">
        <path d="M300 800c-30-130-10-240 70-330 30 110 10 220-30 330z" opacity="0.35" />
      </g>
      <g fill="#081a10">
        <path d="M250 800c0-80 20-150 50-200 30 60 40 130 40 200z" />
      </g>
      <g stroke="#7fae6a" strokeWidth="2" opacity="0.5" fill="none">
        <path d="M40 700c100-40 200-30 300 10s180 20 240-20" />
        <path d="M0 740c120-30 240-10 340 20s200 10 260-20" />
      </g>
      <circle cx="300" cy="250" r="4" fill="#f3edb0" />
      <circle cx="180" cy="160" r="2" fill="#f3edb0" opacity="0.7" />
      <circle cx="430" cy="200" r="3" fill="#f3edb0" opacity="0.6" />
    </svg>
  ),

  editorial: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of an editorial layout">
      <defs>
        <linearGradient id="ed-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a1d32" />
          <stop offset="1" stopColor="#5b2b42" />
        </linearGradient>
        <linearGradient id="ed-circle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8c07a" />
          <stop offset="1" stopColor="#cf8f4a" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#ed-bg)" />
      <circle cx="330" cy="300" r="190" fill="url(#ed-circle)" opacity="0.92" />
      <circle cx="330" cy="300" r="150" fill="none" stroke="#3a1d32" strokeWidth="2" opacity="0.4" />
      <g fill="#f3e6cf">
        <rect x="60" y="560" width="480" height="3" opacity="0.7" />
        <rect x="60" y="590" width="330" height="3" opacity="0.45" />
        <rect x="60" y="620" width="420" height="3" opacity="0.45" />
        <rect x="60" y="650" width="260" height="3" opacity="0.45" />
      </g>
      <g fill="#f3e6cf" opacity="0.8" fontFamily="Georgia, serif">
        <text x="60" y="120" fontSize="16" letterSpacing="6">INVITATION</text>
        <text x="60" y="160" fontSize="12" letterSpacing="3" opacity="0.6">A SMALL COLLECTION OF DECKS</text>
      </g>
      <g fill="#e8c07a">
        <circle cx="500" cy="650" r="46" opacity="0.25" />
        <circle cx="500" cy="650" r="30" opacity="0.5" />
      </g>
    </svg>
  ),

  portrait: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Abstract portrait placeholder">
      <defs>
        <linearGradient id="po-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#20362f" />
          <stop offset="1" stopColor="#16261f" />
        </linearGradient>
        <linearGradient id="po-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8bc94" />
          <stop offset="1" stopColor="#c98f63" />
        </linearGradient>
        <linearGradient id="po-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a3b28" />
          <stop offset="1" stopColor="#2f1b13" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#po-bg)" />
      <circle cx="300" cy="300" r="180" fill="#3c5b47" opacity="0.55" />
      <g>
        <path d="M170 800c0-160 60-260 130-260s130 100 130 260z" fill="#d9c9a6" />
        <path d="M240 800c0-110 26-180 60-180s60 70 60 180z" fill="#b9a984" opacity="0.65" />
        <ellipse cx="300" cy="350" rx="105" ry="130" fill="url(#po-skin)" />
        <path d="M195 360c0-120 40-200 105-200s105 80 105 200c0-70-20-140-60-150-30 40-100 50-140 10-8 30-10 90-10 140z" fill="url(#po-hair)" />
        <path d="M190 380c-10 70 10 120 30 140-30-10-50-60-50-130z" fill="url(#po-hair)" opacity="0.9" />
        <path d="M410 380c10 70-10 120-30 140 30-10 50-60 50-130z" fill="url(#po-hair)" opacity="0.9" />
        <path d="M262 340c8-6 18-6 26 0M312 340c8-6 18-6 26 0" stroke="#4a2c1e" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="275" cy="352" r="5" fill="#2c1a12" />
        <circle cx="325" cy="352" r="5" fill="#2c1a12" />
        <path d="M300 360v34M288 410c8 8 24 8 32 0" stroke="#9c6644" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M258 440c26 16 58 16 84 0" stroke="#a35a4a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M240 300c20-20 40-24 60-16M300 284c20-8 40-4 60 16" stroke="#3c2318" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
      <g fill="#e7d7a2" opacity="0.5">
        <circle cx="120" cy="180" r="3" />
        <circle cx="470" cy="150" r="4" />
        <circle cx="500" cy="420" r="2" />
      </g>
    </svg>
  ),

  desk: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a writing desk">
      <defs>
        <linearGradient id="de-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe3cc" />
          <stop offset="1" stopColor="#dcc7a7" />
        </linearGradient>
        <linearGradient id="de-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9c6b46" />
          <stop offset="1" stopColor="#77492c" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#de-bg)" />
      <rect y="470" width="600" height="330" fill="url(#de-wood)" />
      <g stroke="#6b3f25" strokeWidth="3" opacity="0.4">
        <path d="M0 520h600M0 580h600M0 640h600M0 700h600M0 760h600" />
      </g>
      <g transform="rotate(-4 300 470)">
        <rect x="150" y="360" width="300" height="150" rx="6" fill="#f7f1e3" stroke="#cbbfa8" />
        <path d="M150 400h300M150 440h300M150 480h300" stroke="#d9d0bd" />
        <path d="M180 420h160M180 460h220M180 500h120" stroke="#a89c86" strokeWidth="4" />
      </g>
      <circle cx="440" cy="340" r="38" fill="#3f5a45" />
      <circle cx="440" cy="340" r="26" fill="#7d9d6d" />
      <path d="M440 318v44" stroke="#2c4033" strokeWidth="4" />
      <g fill="#2d2a26">
        <rect x="110" y="330" width="14" height="120" rx="7" />
        <path d="M117 330l-18-26 18 8 18-8z" />
      </g>
      <g fill="#f3e6cf" opacity="0.7">
        <rect x="60" y="720" width="80" height="4" />
        <rect x="60" y="740" width="130" height="4" />
      </g>
    </svg>
  ),

  dunes: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of desert dunes">
      <defs>
        <linearGradient id="du-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4e2bd" />
          <stop offset="1" stopColor="#e8bf85" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#du-sky)" />
      <circle cx="300" cy="250" r="110" fill="#f9edcf" opacity="0.85" />
      <path d="M0 520c150-80 260-40 360 30s170 30 240 0v250H0z" fill="#d99b5c" />
      <path d="M0 600c150-60 280 10 380 40s160 0 220-30v190H0z" fill="#c07a3f" />
      <path d="M0 690c180-40 300 20 400 40s160 0 200-20v90H0z" fill="#9c5c2c" />
      <g fill="#7a4420" opacity="0.7">
        <ellipse cx="300" cy="560" rx="90" ry="8" />
      </g>
    </svg>
  ),

  city: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a city skyline">
      <defs>
        <linearGradient id="ci-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2d9c0" />
          <stop offset="1" stopColor="#e3a97f" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#ci-sky)" />
      <circle cx="420" cy="250" r="90" fill="#f8e7cb" opacity="0.8" />
      <g fill="#7a4b3a">
        <rect x="40" y="430" width="90" height="300" />
        <rect x="140" y="380" width="70" height="350" />
        <rect x="220" y="460" width="100" height="270" />
        <rect x="330" y="340" width="80" height="390" />
        <rect x="420" y="420" width="110" height="310" />
        <rect x="540" y="470" width="60" height="260" />
      </g>
      <g fill="#f2d9c0" opacity="0.7">
        <rect x="55" y="450" width="14" height="20" /><rect x="85" y="450" width="14" height="20" />
        <rect x="55" y="490" width="14" height="20" /><rect x="85" y="490" width="14" height="20" />
        <rect x="152" y="400" width="12" height="18" /><rect x="180" y="400" width="12" height="18" />
        <rect x="340" y="360" width="14" height="22" /><rect x="370" y="360" width="14" height="22" />
        <rect x="340" y="410" width="14" height="22" /><rect x="370" y="410" width="14" height="22" />
      </g>
      <rect y="730" width="600" height="70" fill="#4c2f24" />
    </svg>
  ),

  waves: () => (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of ocean waves">
      <defs>
        <linearGradient id="wa-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dce9e6" />
          <stop offset="0.45" stopColor="#a7c9c7" />
          <stop offset="1" stopColor="#2d5d63" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#wa-bg)" />
      <circle cx="300" cy="210" r="80" fill="#f7f2df" opacity="0.85" />
      <path d="M0 420c100-30 200 30 300 0s200-30 300 0v80H0z" fill="#8db6b5" />
      <path d="M0 500c100-40 200 20 300-10s200-20 300 10v80H0z" fill="#5d8f92" />
      <path d="M0 580c100-30 200 30 300 0s200-30 300 0v90H0z" fill="#3c7178" />
      <path d="M0 670c100-30 200 20 300-10s200-20 300 10v130H0z" fill="#24525a" />
      <g stroke="#e8f0ea" strokeWidth="3" opacity="0.5" fill="none">
        <path d="M60 470c60-20 120-20 180 0M380 500c50-20 100-16 160 0" />
        <path d="M100 620c50-16 100-14 150 2M350 640c60-18 110-14 170 4" />
      </g>
    </svg>
  ),
};

const ArtworkImpl = component$<Props>(({ kind, className: cls, grain = true }) => {
  const SceneFor = Scene[kind];
  return (
    <div className={["artwork", cls].filter(Boolean).join(" ")}>
      {SceneFor()}
      {grain && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.35] mix-blend-multiply">
          <defs>
            <Grain />
          </defs>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      )}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_30px_#00000038]" />
    </div>
  );
});

/** Artwork is pure decoration: skip re-rendering the whole SVG tree. */
export const Artwork = memo(
  ArtworkImpl,
  (prev, next) =>
    prev.kind === next.kind &&
    prev.className === next.className &&
    prev.grain === next.grain,
);
