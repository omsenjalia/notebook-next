/**
 * Phase 4: Image-space masks, subtle looping animations, and real-time lighting
 * for the 16:9 sanctuary stage.
 */

/** Default time zone for real-time lighting (change to undefined for visitor local time). */
export const SCENE_TIME_ZONE: string | undefined = "Asia/Kolkata";

/**
 * Editable image-space mask coordinates (% of 16:9 stage width & height).
 * Append ?masks=1 to the URL to preview all three masks tinted red.
 */
export const MASK_BOUNDS = {
  sky: { x: 24, y: 0, w: 68, h: 42 },
  waterfall: { x: 59.8, y: 31, w: 3.0, h: 25, mistY: 54, mistW: 6.5, mistH: 7.5 },
  portal: { x: 12.6, y: 20, w: 8.6, h: 28 },
};

export type TimeLook = {
  /** CSS filter applied identically to background image and bookshelf. */
  filter: string;
  /** Atmospheric tint overlay inside the stage. */
  tintColor: string;
  tintOpacity: number;
  /** Sky darkening factor (0 = daylight, 1 = full night sky). */
  nightSky: number;
  /** Extra portal warmth/brightness boost (0 = normal, 1 = night beacon). */
  portalBoost: number;
  /** Label for the temporary time-of-day scrubber. */
  name: string;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type Keyframe = {
  hour: number;
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  hue: number;
  tintRgb: [number, number, number];
  tintAlpha: number;
  nightSky: number;
  portalBoost: number;
  name: string;
};

const KEYFRAMES: Keyframe[] = [
  { hour: 0, brightness: 0.44, contrast: 1.06, saturate: 0.68, sepia: 0.08, hue: -18, tintRgb: [12, 36, 68], tintAlpha: 0.48, nightSky: 1, portalBoost: 1, name: "Night" },
  { hour: 4.5, brightness: 0.46, contrast: 1.05, saturate: 0.7, sepia: 0.1, hue: -16, tintRgb: [14, 38, 70], tintAlpha: 0.46, nightSky: 0.95, portalBoost: 0.95, name: "Night" },
  { hour: 6.0, brightness: 0.84, contrast: 0.92, saturate: 0.92, sepia: 0.16, hue: -8, tintRgb: [255, 196, 178], tintAlpha: 0.18, nightSky: 0.12, portalBoost: 0.35, name: "Dawn" },
  { hour: 7.5, brightness: 1.06, contrast: 1.0, saturate: 0.88, sepia: 0.0, hue: 4, tintRgb: [215, 238, 255], tintAlpha: 0.12, nightSky: 0, portalBoost: 0.05, name: "Day" },
  { hour: 13.0, brightness: 1.08, contrast: 1.02, saturate: 0.86, sepia: 0.0, hue: 6, tintRgb: [220, 240, 255], tintAlpha: 0.14, nightSky: 0, portalBoost: 0.0, name: "Day" },
  { hour: 16.5, brightness: 1.02, contrast: 1.0, saturate: 0.96, sepia: 0.02, hue: 0, tintRgb: [255, 224, 176], tintAlpha: 0.05, nightSky: 0, portalBoost: 0.05, name: "Golden Hour" },
  { hour: 17.5, brightness: 1.0, contrast: 1.0, saturate: 1.0, sepia: 0.0, hue: 0, tintRgb: [255, 210, 140], tintAlpha: 0.0, nightSky: 0, portalBoost: 0.1, name: "Golden Hour" },
  { hour: 19.0, brightness: 0.76, contrast: 1.06, saturate: 1.08, sepia: 0.14, hue: -14, tintRgb: [120, 56, 118], tintAlpha: 0.28, nightSky: 0.45, portalBoost: 0.55, name: "Dusk" },
  { hour: 20.5, brightness: 0.46, contrast: 1.06, saturate: 0.7, sepia: 0.08, hue: -16, tintRgb: [14, 38, 70], tintAlpha: 0.46, nightSky: 0.95, portalBoost: 0.95, name: "Night" },
  { hour: 24.0, brightness: 0.44, contrast: 1.06, saturate: 0.68, sepia: 0.08, hue: -18, tintRgb: [12, 36, 68], tintAlpha: 0.48, nightSky: 1, portalBoost: 1, name: "Night" },
];

/**
 * Returns the interpolated lighting look for a fractional hour (0..24).
 */
export const computeTimeLook = (hourFloat: number): TimeLook => {
  const h = ((hourFloat % 24) + 24) % 24;
  let a = KEYFRAMES[0];
  let b = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].hour && h <= KEYFRAMES[i + 1].hour) {
      a = KEYFRAMES[i];
      b = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, b.hour - a.hour);
  const t = clamp01((h - a.hour) / span);
  const s = t * t * (3 - 2 * t);

  const br = lerp(a.brightness, b.brightness, s);
  const ct = lerp(a.contrast, b.contrast, s);
  const sat = lerp(a.saturate, b.saturate, s);
  const sep = lerp(a.sepia, b.sepia, s);
  const hue = lerp(a.hue, b.hue, s);
  const r = Math.round(lerp(a.tintRgb[0], b.tintRgb[0], s));
  const g = Math.round(lerp(a.tintRgb[1], b.tintRgb[1], s));
  const bl = Math.round(lerp(a.tintRgb[2], b.tintRgb[2], s));
  const ta = lerp(a.tintAlpha, b.tintAlpha, s);

  return {
    filter: `brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)}) saturate(${sat.toFixed(3)}) sepia(${sep.toFixed(3)}) hue-rotate(${hue.toFixed(1)}deg)`,
    tintColor: `rgb(${r}, ${g}, ${bl})`,
    tintOpacity: ta,
    nightSky: lerp(a.nightSky, b.nightSky, s),
    portalBoost: lerp(a.portalBoost, b.portalBoost, s),
    name: t < 0.5 ? a.name : b.name,
  };
};

/**
 * Reads current fractional hour (0..24) in SCENE_TIME_ZONE (or local time).
 */
export const getCurrentZoneHour = (): number => {
  const now = new Date();
  if (!SCENE_TIME_ZONE) {
    return now.getHours() + now.getMinutes() / 60;
  }
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SCENE_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const hh = Number(parts.find((p) => p.type === "hour")?.value ?? 17);
  const mm = Number(parts.find((p) => p.type === "minute")?.value ?? 30);
  return (hh % 24) + mm / 60;
};

export const formatHour = (hourFloat: number): string => {
  const totalMins = Math.round(((hourFloat % 24) + 24) % 24 * 60) % (24 * 60);
  const hh = String(Math.floor(totalMins / 60)).padStart(2, "0");
  const mm = String(totalMins % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

export const parseTimeParam = (raw: string | null): number | null => {
  if (!raw) return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh + mm / 60;
};
