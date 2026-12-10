"use client";

/**
 * The enchanting library: one parametric Three.js scene for all five books.
 *
 * Design constraints (see the be-delusional brief):
 *  - one component, one data source, no per-book copies;
 *  - no binary assets — every texture is a tiny procedural pixel tile;
 *  - book motion is a PURE function of scroll progress, so scrolling up is
 *    the exact inverse of scrolling down and no animation state can drift;
 *  - a single rAF loop, paused whenever the reader is in front.
 */

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { SECTIONS, type SectionSpec } from "./sections";

export type SceneProps = {
  /** 0 = books on shelves, 1 = books displayed around the table. */
  progress: number;
  mode: "scroll" | "direct";
  reducedMotion: boolean;
  paused: boolean;
  onSelect: (id: string) => void;
  onFallback: () => void;
  /** Tooltip lives at the root so it is never buried under the scene UI. */
  tooltipRef: RefObject<HTMLDivElement | null>;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) =>
  n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type TileKind = "plank" | "brick" | "obsidian" | "gold" | "leather" | "carpet";

const shade = (hex: string, amount: number) => {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.min(255, Math.max(0, ((value >> shift) & 255) + amount));
  return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
};

type Tile = { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
const TILE = 32;

const hash = (x: number, y: number, seed: number) => {
  let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const noise2 = (x: number, y: number, scale: number, seed: number) => {
  const fx = x / scale;
  const fy = y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = smooth(fx - ix);
  const ty = smooth(fy - iy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
};
const fbm = (x: number, y: number, seed: number) =>
  0.55 * noise2(x, y, 8, seed) +
  0.3 * noise2(x, y, 4, seed + 7) +
  0.15 * noise2(x, y, 2, seed + 19);

/**
 * 32px material tiles with paired height maps. Multi-octave noise, knots,
 * chipped mortar, crystalline obsidian, stitched leather and woven carpet
 * replace the flat 16px colour grids. Zero asset files, still pixel-crisp.
 */
const voxelTile = (kind: TileKind, palette: string[], seed = 1): Tile => {
  const colourCanvas = document.createElement("canvas");
  const heightCanvas = document.createElement("canvas");
  colourCanvas.width = colourCanvas.height = TILE;
  heightCanvas.width = heightCanvas.height = TILE;
  const ctx = colourCanvas.getContext("2d");
  const hctx = heightCanvas.getContext("2d");
  if (!ctx || !hctx)
    return { map: new THREE.CanvasTexture(), bump: new THREE.CanvasTexture() };

  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      let colour = palette[0];
      let height = 0.5;

      if (kind === "plank") {
        const row = Math.floor(y / 8);
        const seam = y % 8 === 0;
        const grain = Math.sin(x * 0.45 + noise2(x, y, 10, seed) * 5 + row * 1.9);
        const knotX = Math.floor(hash(row, row, seed) * TILE);
        const knotDistance = Math.hypot(x - knotX, y - (row * 8 + 4));
        colour = shade(palette[0], Math.round(grain * 22 - 8));
        if (knotDistance < 5)
          colour = knotDistance < 2 ? palette[2] : shade(palette[0], -20);
        if (seam) colour = palette[2];
        if ((x === 2 || x === 29) && y % 8 === 4) colour = palette[3];
        height = seam ? 0.12 : knotDistance < 5 ? 0.3 : 0.55 + grain * 0.12;
      } else if (kind === "brick") {
        const row = Math.floor(y / 8);
        const mx = (x + (row % 2 ? 8 : 0)) % 16;
        const my = y % 8;
        const mortar = my === 0 || mx === 0;
        const chip = noise2(x, y, 3, seed) > 0.78 && (my < 2 || mx < 2);
        const base = (Math.floor((x + (row % 2 ? 8 : 0)) / 16) + row) % 2 === 0
          ? palette[0]
          : palette[1];
        colour = shade(base, Math.round((fbm(x, y, seed) - 0.5) * 30));
        if (mortar || chip) colour = palette[2];
        if (y > 20 && noise2(x, y, 6, seed + 3) > 0.72) colour = palette[3];
        height = mortar || chip ? 0.12 : 0.6 + fbm(x, y, seed) * 0.2;
      } else if (kind === "obsidian") {
        const n = fbm(x, y, seed);
        const shard = noise2(x, y, 3, seed + 5);
        colour = shade(palette[0], Math.round((shard - 0.5) * 28));
        if (n > 0.84) colour = palette[1];
        if (n > 0.93) colour = palette[2];
        if ((x + y + Math.floor(shard * 8)) % 17 === 0)
          colour = shade(palette[0], 20);
        height = 0.35 + n * 0.5;
      } else if (kind === "gold") {
        const n = fbm(x, y, seed);
        const border = x < 2 || x > 29 || y < 2 || y > 29;
        colour = shade(palette[0], Math.round((n - 0.5) * 42));
        if (border) colour = palette[1];
        if ((x === 3 || x === 28) && (y === 3 || y === 28)) colour = palette[2];
        height = border ? 0.7 : 0.45 + n * 0.2;
      } else if (kind === "leather") {
        const border = x < 3 || x > 28 || y < 3 || y > 28;
        const stitch = border && (x + y) % 3 === 0;
        const crease = fbm(x, y, seed);
        colour = shade(palette[0], Math.round((crease - 0.5) * 36));
        if (border) colour = palette[1];
        if (x === 3 || x === 28 || y === 3 || y === 28) colour = palette[2];
        if (stitch) colour = palette[3];
        if (!border && noise2(x, y, 2, seed + 11) > 0.9)
          colour = shade(palette[0], -18);
        height = stitch ? 0.8 : border ? 0.62 : 0.4 + crease * 0.25;
      } else {
        const edge = x < 3 || x > 28 || y < 3 || y > 28;
        const weave = (x + y) % 2 === 0 ? 7 : -7;
        const diamond = !edge && (Math.abs(x - 16) + Math.abs(y - 16) === 6 ||
          Math.abs(x - 16) + Math.abs(y - 16) === 12);
        colour = shade(
          edge ? palette[2] : palette[0],
          weave + Math.round((fbm(x, y, seed) - 0.5) * 16),
        );
        if (diamond || (edge && (x % 4 === 0 || y % 4 === 0))) colour = palette[1];
        height = 0.4 + (weave > 0 ? 0.08 : 0) + (diamond ? 0.15 : 0);
      }

      ctx.fillStyle = colour;
      ctx.fillRect(x, y, 1, 1);
      const h = Math.round(Math.min(1, Math.max(0, height)) * 255);
      hctx.fillStyle = `rgb(${h},${h},${h})`;
      hctx.fillRect(x, y, 1, 1);
    }
  }

  const make = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestMipmapNearestFilter;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  return { map: make(colourCanvas, true), bump: make(heightCanvas, false) };
};

/** A gilded title embossed on the front board, drawn as a transparent tile. */
const titleTexture = (title: string, glow: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Texture();
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = glow;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.75;
  ctx.strokeRect(26, 30, 204, 196);
  ctx.beginPath();
  ctx.moveTo(50, 76);
  ctx.lineTo(206, 76);
  ctx.moveTo(50, 180);
  ctx.lineTo(206, 180);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.font = "bold 60px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff3c4";
  ctx.shadowColor = glow;
  ctx.shadowBlur = 12;
  ctx.fillText(title, 128, 128, 188);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

type BookRig = {
  id: string;
  group: THREE.Group;
  spine: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  shelf: THREE.Vector3;
  shelfRotation: number;
  display: THREE.Vector3;
  baseY: number;
  index: number;
  phase: number;
  scale: number;
};

/** Deterministic path: shelf → two orbits → display arc. */
const placeBook = (book: BookRig, progress: number, direct: boolean) => {
  const phase = direct ? 0 : clamp01((progress - book.index * 0.1) / 0.5);
  const e = ease(phase);
  /* Two full laps: sin/cos return to their start at phase 1, so the
     settle position is unchanged and scrolling back still retraces it. */
  const orbit = Math.sin(phase * Math.PI * 4);
  const orbitZ = (Math.cos(phase * Math.PI * 4) - 1) * 0.5;
  book.phase = phase;
  book.group.position.set(
    lerp(book.shelf.x, book.display.x, e) + orbit * 2.4 * (1 - e * 0.3),
    lerp(book.shelf.y, book.display.y, e) + Math.sin(phase * Math.PI) * 2.1,
    lerp(book.shelf.z, book.display.z, e) + orbitZ * 2.4,
  );
  book.baseY = book.group.position.y;
  book.group.rotation.set(
    0,
    lerp(book.shelfRotation, 0, e) + phase * Math.PI * 4,
    Math.sin(phase * Math.PI) * 0.16,
  );
  book.group.scale.setScalar(book.scale);
};

export function EnchantScene({
  progress,
  mode,
  reducedMotion,
  paused,
  onSelect,
  onFallback,
  tooltipRef,
}: SceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ progress, mode, reducedMotion, paused, onSelect });

  /* Hand the latest props to the imperative scene without re-running setup. */
  useEffect(() => {
    latest.current = { progress, mode, reducedMotion, paused, onSelect };
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    } catch {
      onFallback();
      return;
    }

    const isPhone = window.matchMedia("(max-width: 767px)").matches;
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const gpuName = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : "";
    const software = /swiftshader|llvmpipe|software|mesa offscreen/i.test(gpuName);
    /* Software WebGL (CI, headless, old laptops) trades pixels for frames. */
    renderer.setPixelRatio(
      software ? 0.6 : Math.min(window.devicePixelRatio, isPhone ? 1.25 : 1.75),
    );
    renderer.setClearColor(0x0b1020, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    if (!software) scene.fog = new THREE.Fog(0x0b1020, 14, 30);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(0, isPhone ? 4.6 : 4.2, isPhone ? 14 : 11.5);
    camera.lookAt(0, 2, 0);

    scene.add(new THREE.AmbientLight(0xbcd3ff, 1.1));
    const key = new THREE.DirectionalLight(0xffe4b8, 1.35);
    key.position.set(4, 9, 7);
    scene.add(key);
    const magic = new THREE.PointLight(0x6ad7ff, 28, 12, 1.6);
    magic.position.set(0, 2.6, 0);
    scene.add(magic);

    /* --------------------------- materials --------------------------- */
    const tiles: Tile[] = [];
    const makeTile = (kind: TileKind, palette: string[], seed: number) => {
      const tile = voxelTile(kind, palette, seed);
      tiles.push(tile);
      return tile;
    };
    const oak = makeTile("plank", ["#7a4a24", "#8b5729", "#5c361d", "#c9b27a"], 2);
    const darkOak = makeTile("plank", ["#4a2c17", "#5c361d", "#2f1c0e", "#a99260"], 5);
    const stone = makeTile("brick", ["#3f3a55", "#4a4462", "#27243a", "#465b46"], 7);
    const obsidian = makeTile("obsidian", ["#141326", "#2b4a6b", "#6a3f8c"], 11);
    const gold = makeTile("gold", ["#b98a2e", "#e8c46a", "#8c651f"], 13);
    const carpet = makeTile("carpet", ["#8d2f38", "#b8544e", "#5d2029"], 17);

    const material = (
      tile: Tile,
      options: THREE.MeshStandardMaterialParameters,
      bumpScale = 0.05,
    ) =>
      new THREE.MeshStandardMaterial({
        map: tile.map,
        bumpMap: software ? null : tile.bump,
        bumpScale,
        ...options,
      });
    const woodMat = material(oak, { roughness: 0.95 });
    const darkWoodMat = material(darkOak, { roughness: 0.9 });
    const stoneMat = material(stone, { roughness: 1 }, 0.07);
    const obsidianMat = material(obsidian, { roughness: 0.55 }, 0.035);
    const goldMat = material(gold, { metalness: 0.5, roughness: 0.4 }, 0.03);
    const carpetMat = material(carpet, { roughness: 1 }, 0.025);
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf3e8c8, roughness: 1 });
    const pageEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd8c79c, roughness: 1 });

    const box = (w: number, h: number, d: number, mat: THREE.Material) =>
      new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

    /* ----------------------------- room ------------------------------ */
    const floor = box(18, 0.5, 16, woodMat);
    floor.position.y = -0.25;
    scene.add(floor);

    carpet.map.repeat.set(3, 9);
    carpet.bump.repeat.set(3, 9);
    const runner = box(2.6, 0.02, 12, carpetMat);
    runner.position.set(0, 0.015, 1.5);
    scene.add(runner);

    const backWall = box(18, 7, 0.5, stoneMat);
    backWall.position.set(0, 3.5, -6.5);
    scene.add(backWall);
    for (const side of [-1, 1]) {
      const wall = box(0.5, 7, 13, stoneMat);
      wall.position.set(side * 8.75, 3.5, 0);
      scene.add(wall);
    }

    /* Bookshelves: two instanced meshes for every frame, one for all the
       coloured filler books. 28 frame meshes collapse into two draw calls. */
    const bookMatrices: THREE.Matrix4[] = [];
    const bookColors: THREE.Color[] = [];
    const frameMatrices: THREE.Matrix4[] = [];
    const plankMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    const shelves = [
      { x: -7.6, z: -1.4, rot: Math.PI / 2 },
      { x: 7.6, z: -1.4, rot: -Math.PI / 2 },
      { x: -3.3, z: -6.1, rot: 0 },
      { x: 3.3, z: -6.1, rot: 0 },
    ];
    const addFramePart = (
      list: THREE.Matrix4[],
      origin: THREE.Object3D,
      lx: number,
      ly: number,
      lz: number,
      sx: number,
      sy: number,
      sz: number,
    ) => {
      const part = new THREE.Object3D();
      part.position.set(lx, ly, lz);
      part.scale.set(sx, sy, sz);
      part.updateMatrix();
      list.push(new THREE.Matrix4().multiplyMatrices(origin.matrixWorld, part.matrix));
    };
    for (const shelf of shelves) {
      const origin = new THREE.Object3D();
      origin.position.set(shelf.x, 0, shelf.z);
      origin.rotation.y = shelf.rot;
      origin.updateMatrixWorld(true);
      addFramePart(frameMatrices, origin, 0, 2.4, 0, 3.4, 4.6, 0.16);
      for (const y of [0.2, 1.55, 2.9, 4.25])
        addFramePart(plankMatrices, origin, 0, y, 0.35, 3.4, 0.16, 0.75);
      for (const x of [-1.7, 1.7])
        addFramePart(frameMatrices, origin, x, 2.4, 0.35, 0.18, 4.7, 0.8);

      if (!isPhone && !software) {
        for (let row = 0; row < 4; row++) {
          for (let i = 0; i < 11; i++) {
            const colour = SECTIONS[(i + row) % SECTIONS.length].colour;
            dummy.position.set(
              shelf.x + (shelf.rot === 0 ? -1.5 + i * 0.3 : 0.35),
              0.32 + row * 1.35 + ((i * 7) % 5) * 0.012,
              shelf.z + (shelf.rot === 0 ? 0.36 : -1.5 + i * 0.3),
            );
            dummy.rotation.set(0, shelf.rot, 0);
            dummy.scale.set(0.23, 0.85 + ((i * 3) % 4) * 0.07, 0.22);
            dummy.updateMatrix();
            bookMatrices.push(dummy.matrix.clone());
            bookColors.push(new THREE.Color(colour));
          }
        }
      }
    }
    const instanced = (matrices: THREE.Matrix4[], material: THREE.Material) => {
      if (!matrices.length) return;
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, matrices.length);
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
      mesh.instanceMatrix.needsUpdate = true;
      scene.add(mesh);
    };
    instanced(frameMatrices, darkWoodMat);
    instanced(plankMatrices, woodMat);
    if (bookMatrices.length) {
      const fill = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.85 }),
        bookMatrices.length,
      );
      bookMatrices.forEach((matrix, i) => {
        fill.setMatrixAt(i, matrix);
        fill.setColorAt(i, bookColors[i]);
      });
      fill.instanceMatrix.needsUpdate = true;
      scene.add(fill);
    }

    /* ------------------------ enchanting table ----------------------- */
    const table = new THREE.Group();
    const base = box(2.9, 0.7, 2.9, obsidianMat);
    base.position.y = 0.35;
    table.add(base);
    const rim = box(3.15, 0.16, 3.15, goldMat);
    rim.position.y = 0.74;
    table.add(rim);
    const top = box(2.6, 0.12, 2.6, obsidianMat);
    top.position.y = 0.86;
    table.add(top);
    const postMatrices: THREE.Matrix4[] = [];
    const capMatrices: THREE.Matrix4[] = [];
    for (const x of [-1.35, 1.35]) {
      for (const z of [-1.35, 1.35]) {
        postMatrices.push(new THREE.Matrix4().makeTranslation(x, 1.4, z));
        capMatrices.push(new THREE.Matrix4().makeTranslation(x, 2.02, z));
      }
    }
    const posts = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.22, 1.15, 0.22),
      obsidianMat,
      postMatrices.length,
    );
    const caps = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.32),
      goldMat,
      capMatrices.length,
    );
    postMatrices.forEach((matrix, i) => {
      posts.setMatrixAt(i, matrix);
      caps.setMatrixAt(i, capMatrices[i]);
    });
    posts.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    table.add(posts, caps);
    const openBook = new THREE.Group();
    for (const side of [-1, 1]) {
      const page = box(0.85, 0.05, 1.15, pageMat);
      page.position.set(side * 0.45, 1.06, 0);
      page.rotation.z = side * 0.18;
      openBook.add(page);
    }
    openBook.rotation.y = 0.3;
    table.add(openBook);
    table.position.y = 0.15;
    scene.add(table);

    /* ------------------------- glowing motes ------------------------- */
    const moteCount = software ? 24 : isPhone ? 48 : 110;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 10;
      motePositions[i * 3 + 1] = 0.5 + Math.random() * 5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
      moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0x8fe8ff,
        size: 0.09,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    scene.add(motes);

    /* --------------------------- six books --------------------------- */
    const titleTextures: THREE.Texture[] = [];
    const books: BookRig[] = SECTIONS.map((spec: SectionSpec, i) => {
      const group = new THREE.Group();

      /* The section's colour IS the book's colour: it tints the leather,
         the spine and the glow, and the reader inherits the same token. */
      const leather = makeTile(
        "leather",
        [
          spec.colour,
          shade(spec.colour, 34),
          shade(spec.colour, -34),
          shade(spec.colour, 16),
        ],
        20 + i,
      );
      const coverMat = new THREE.MeshStandardMaterial({
        map: leather.map,
        bumpMap: software ? null : leather.bump,
        bumpScale: 0.045,
        roughness: 0.72,
        emissive: new THREE.Color(spec.glow),
        emissiveIntensity: 0.05,
      });
      const spineMat = new THREE.MeshStandardMaterial({
        map: leather.map,
        bumpMap: software ? null : leather.bump,
        bumpScale: 0.045,
        roughness: 0.68,
        emissive: new THREE.Color(spec.glow),
        emissiveIntensity: 0.06,
      });

      const cover = box(0.64, 1.18, 0.14, coverMat);
      const pages = box(0.55, 1.04, 0.16, pageMat);
      pages.position.z = -0.005;
      const pageEdge = box(0.55, 0.025, 0.17, pageEdgeMat);
      pageEdge.position.set(0, -0.51, -0.005);
      const spine = box(0.16, 1.18, 0.24, spineMat) as THREE.Mesh<
        THREE.BoxGeometry,
        THREE.MeshStandardMaterial
      >;
      spine.position.x = -0.36;
      const bandTop = box(0.18, 0.045, 0.26, goldMat);
      bandTop.position.set(-0.36, 0.38, 0);
      const bandBottom = box(0.18, 0.045, 0.26, goldMat);
      bandBottom.position.set(-0.36, -0.38, 0);

      const parts = [cover, pages, pageEdge, spine, bandTop, bandBottom];
      parts.forEach((part) => {
        part.userData.sectionId = spec.id;
        group.add(part);
      });

      /* The front board carries the section name, so a book is identifiable
         from any position — including the side shelves. */
      const titleMap = titleTexture(spec.title, spec.glow);
      titleTextures.push(titleMap);
      const title = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 1.02),
        new THREE.MeshBasicMaterial({
          map: titleMap,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      title.position.z = 0.078;
      title.userData.sectionId = spec.id;
      group.add(title);
      scene.add(group);

      const side = i % 2 === 0 ? -1 : 1;
      const startY = 1.9 + (i % 3) * 1.25;
      const display = new THREE.Vector3((i - (SECTIONS.length - 1) / 2) * 1.42, 2.5, 3.05);
      group.position.copy(display);
      group.position.y = startY;
      return {
        id: spec.id,
        group,
        spine,
        /* On a phone the side shelves would fall outside the narrow camera,
           so the same books sit on a closer pair of plinths instead. */
        shelf: isPhone
          ? new THREE.Vector3(side * 2.05, startY, -3.4 + (i % 2) * 1.1)
          : new THREE.Vector3(side * 7.15, startY, -1.4 + (i % 2) * 1.4),
        /* Face the camera on the shelf too, so the engraved title stays
           readable on both the left and right walls. */
        shelfRotation: 0,
        display,
        baseY: startY,
        index: i,
        phase: 0,
        scale: 1,
      };
    });

    /* ----------------------- pointer interaction --------------------- */
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const pickTargets = books.flatMap((book) => book.group.children);
    let hovered: BookRig | undefined;
    let downAt: { x: number; y: number } | null = null;

    const pick = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(pickTargets, false)[0];
      if (!hit) return undefined;
      return books.find((book) => book.group.children.includes(hit.object as THREE.Mesh));
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = pick(event);
      renderer.domElement.style.cursor = hovered ? "pointer" : "default";
      const tip = tooltipRef.current;
      if (tip) {
        const spec = hovered ? SECTIONS.find((s) => s.id === hovered!.id) : undefined;
        tip.textContent = spec ? `${spec.title} — ${spec.tagline}` : "";
        tip.dataset.visible = spec ? "true" : "false";
        /* Fixed, clamped coordinates keep the label on screen over the
           left and right shelves and clear of the header and nav. */
        tip.style.left = `${Math.min(Math.max(event.clientX, 110), window.innerWidth - 110)}px`;
        tip.style.top = `${Math.max(event.clientY - 22, 62)}px`;
      }
    };
    const onPointerLeave = () => {
      hovered = undefined;
      renderer.domElement.style.cursor = "default";
      const tip = tooltipRef.current;
      if (tip) tip.dataset.visible = "false";
    };
    const onPointerDown = (event: PointerEvent) => {
      downAt = { x: event.clientX, y: event.clientY };
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!downAt) return;
      const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
      downAt = null;
      if (moved > 8) return;
      const book = pick(event);
      if (!book) return;
      const { mode: currentMode, onSelect: select } = latest.current;
      if (currentMode === "direct" || book.phase > 0.8) select(book.id);
    };
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    /* -------------------------- render loop -------------------------- */
    let frame = 0;
    let lastProgress = -1;
    let lastMode = "";
    const resize = () => {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const render = (time: number) => {
      frame = requestAnimationFrame(render);
      const state = latest.current;
      if (state.paused) return;

      if (state.progress !== lastProgress || state.mode !== lastMode) {
        lastProgress = state.progress;
        lastMode = state.mode;
        for (const book of books)
          placeBook(book, state.progress, state.mode === "direct" || state.reducedMotion);
      }

      const t = time * 0.001;
      for (const book of books) {
        const target = hovered === book ? 1.14 : 1;
        book.scale += (target - book.scale) * 0.18;
        const glow =
          state.mode === "direct"
            ? 0.45 + Math.sin(t * 2.4 + book.display.x) * 0.22
            : hovered === book
              ? 0.5
              : 0.06;
        book.spine.material.emissiveIntensity +=
          (glow - book.spine.material.emissiveIntensity) * 0.15;
        book.group.scale.setScalar(book.scale);
        /* A settled book breathes; a hovered book lifts off the table. */
        const breathe =
          book.phase > 0.98 && !state.reducedMotion
            ? Math.sin(t * 1.4 + book.index) * 0.035
            : 0;
        book.group.position.y =
          book.baseY + breathe + (hovered === book ? 0.12 : 0);
      }

      if (!software) {
        const positions = moteGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < moteCount; i++) {
          let y = positions.getY(i) + 0.004 + (i % 3) * 0.001;
          if (y > 5.5) y = 0.5;
          positions.setY(i, y);
          positions.setX(i, positions.getX(i) + Math.sin(t + moteSeeds[i]) * 0.002);
        }
        positions.needsUpdate = true;
      }
      openBook.rotation.y = 0.3 + Math.sin(t * 0.7) * 0.05;
      magic.intensity = 26 + Math.sin(t * 2) * 4;
      renderer.render(scene, camera);
      (window as unknown as { __sceneStats?: object }).__sceneStats = {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        engravedTitles: titleTextures.length,
        textureSize: TILE,
        bumpMaps: software ? 0 : tiles.length,
        software,
      };
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      [...tiles.flatMap((tile) => [tile.map, tile.bump]), ...titleTextures].forEach((texture) =>
        texture.dispose(),
      );
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFallback, tooltipRef]);

  return (
    <div className="scene-canvas" ref={mountRef}>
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
