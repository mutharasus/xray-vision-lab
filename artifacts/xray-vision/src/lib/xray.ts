import type { BandSettings, CosmicTarget, LabSettings } from "@workspace/api-client-react";

export type BandKey = "low" | "medium" | "high";
export const BAND_KEYS: BandKey[] = ["low", "medium", "high"];
export const BAND_NAMES: Record<BandKey, string> = { low: "Low / Soft", medium: "Medium", high: "High / Hard" };

export interface BandData {
  w: number;
  h: number;
  low: Uint8ClampedArray;
  medium: Uint8ClampedArray;
  high: Uint8ClampedArray;
}

export function assetUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

const cache = new Map<string, Promise<BandData>>();

export function loadBands(target: CosmicTarget, maxDim = 900): Promise<BandData> {
  const key = `${target.slug}:${maxDim}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = (async () => {
    const imgs = await Promise.all(BAND_KEYS.map((k) => loadImage(assetUrl(target.bands[k].imageUrl))));
    const first = imgs[0];
    const scale = Math.min(1, maxDim / Math.max(first.naturalWidth, first.naturalHeight));
    const w = Math.max(1, Math.round(first.naturalWidth * scale));
    const h = Math.max(1, Math.round(first.naturalHeight * scale));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    const out: Partial<BandData> = { w, h };
    imgs.forEach((img, i) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const g = new Uint8ClampedArray(w * h);
      for (let j = 0, p = 0; j < g.length; j++, p += 4) g[j] = Math.max(d[p], d[p + 1], d[p + 2]);
      out[BAND_KEYS[i]] = g;
    });
    return out as BandData;
  })();
  cache.set(key, p);
  p.catch(() => cache.delete(key));
  return p;
}

export function histogram(arr: Uint8ClampedArray): number[] {
  const h = new Array<number>(256).fill(0);
  for (let i = 0; i < arr.length; i++) h[arr[i]]++;
  return h;
}

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function buildLut(b: BandSettings): Float32Array {
  const lut = new Float32Array(256);
  const black = b.blackPoint;
  const white = Math.max(black + 1, b.whitePoint);
  const inv = 1 / Math.max(0.05, b.gamma);
  const op = b.opacity / 100;
  for (let v = 0; v < 256; v++) {
    let t = (v - black) / (white - black);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    lut[v] = Math.pow(t, inv) * op;
  }
  return lut;
}

export function renderToCanvas(canvas: HTMLCanvasElement, data: BandData, s: LabSettings) {
  const { w, h } = data;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const px = img.data;
  const screen = s.blendMode !== "lighter";
  const active = BAND_KEYS.filter((k) => s[k].visible).map((k) => ({
    src: data[k],
    lut: buildLut(s[k]),
    rgb: s.colorizeEnabled ? hexToRgb(s[k].color) : ([1, 1, 1] as [number, number, number]),
  }));
  const n = w * h;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    let r = 0, g = 0, bl = 0;
    for (let a = 0; a < active.length; a++) {
      const band = active[a];
      const v = band.lut[band.src[i]];
      if (v === 0) continue;
      const cr = v * band.rgb[0], cg = v * band.rgb[1], cb = v * band.rgb[2];
      if (screen) {
        r = 1 - (1 - r) * (1 - cr); g = 1 - (1 - g) * (1 - cg); bl = 1 - (1 - bl) * (1 - cb);
      } else {
        r = Math.min(1, r + cr); g = Math.min(1, g + cg); bl = Math.min(1, bl + cb);
      }
    }
    px[p] = r * 255; px[p + 1] = g * 255; px[p + 2] = bl * 255; px[p + 3] = 255;
  }
  if (s.smoothing > 0) {
    const tmp = document.createElement("canvas");
    tmp.width = w; tmp.height = h;
    tmp.getContext("2d")!.putImageData(img, 0, 0);
    ctx.save();
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.filter = `blur(${(s.smoothing * 0.7 * w) / 900}px)`;
    ctx.drawImage(tmp, 0, 0);
    ctx.restore();
  } else {
    ctx.putImageData(img, 0, 0);
  }
}

export function defaultSettings(t: CosmicTarget): LabSettings {
  const band = (k: BandKey): BandSettings => ({
    visible: true,
    color: t.bands[k].defaultColor,
    blackPoint: t.bands[k].defaultBlack,
    gamma: t.bands[k].defaultGamma,
    whitePoint: t.bands[k].defaultWhite,
    opacity: 100,
  });
  return { low: band("low"), medium: band("medium"), high: band("high"), smoothing: 1, blendMode: "screen", colorizeEnabled: true };
}

export function rawSettings(t: CosmicTarget): LabSettings {
  const d = defaultSettings(t);
  const raw = (b: BandSettings, visible: boolean): BandSettings => ({
    ...b,
    visible,
    blackPoint: 0,
    gamma: 0.72,
    whitePoint: 255,
    opacity: 100,
  });
  return {
    ...d,
    low: raw(d.low, true),
    medium: raw(d.medium, false),
    high: raw(d.high, false),
    smoothing: 0,
    colorizeEnabled: false,
  };
}

export interface Palette { name: string; blurb: string; colors: [string, string, string] }
export const PALETTES: Palette[] = [
  { name: "NASA Classic", blurb: "Red low, green medium, blue high", colors: ["#ff3b2f", "#33f06a", "#3d7bff"] },
  { name: "Thermal Glow", blurb: "Embers to white-hot", colors: ["#ff4a00", "#ffb000", "#fff1c2"] },
  { name: "Cosmic Violet", blurb: "Magenta, violet, ice", colors: ["#ff3fa4", "#8a4bff", "#3ad8ff"] },
  { name: "Ocean Depth", blurb: "Teal trench to surface", colors: ["#0fd1b4", "#2a7fff", "#d2f6ff"] },
  { name: "Solar Flare", blurb: "Crimson, orange, gold", colors: ["#ff1e3c", "#ff8a00", "#ffe14d"] },
];

export function detectPalette(s: LabSettings): string {
  if (!s.colorizeEnabled) return "Raw Grayscale";
  const cur = BAND_KEYS.map((k) => s[k].color.toLowerCase());
  const p = PALETTES.find((pl) => pl.colors.every((c, i) => c.toLowerCase() === cur[i]));
  return p ? p.name : "Custom Mix";
}

const EXPLORER_KEY = "xrv-explorer";
export function getExplorerName(): string {
  try { return localStorage.getItem(EXPLORER_KEY) ?? ""; } catch { return ""; }
}
export function setExplorerName(n: string) {
  try { localStorage.setItem(EXPLORER_KEY, n); } catch { /* ignore */ }
}

const COMPLETED_KEY = "xrv-completed-targets";
export function getCompletedTargets(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function markTargetCompleted(slug: string): string[] {
  const next = Array.from(new Set([...getCompletedTargets(), slug]));
  try { localStorage.setItem(COMPLETED_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

const MY_CREATIONS_KEY = "xrv-my-creations";
export function getMyCreationsCount(): number {
  try { return Math.max(0, Number(localStorage.getItem(MY_CREATIONS_KEY) ?? "0") || 0); } catch { return 0; }
}
export function incrementMyCreations(): number {
  const next = getMyCreationsCount() + 1;
  try { localStorage.setItem(MY_CREATIONS_KEY, String(next)); } catch { /* ignore */ }
  return next;
}

const MY_STARS_KEY = "xrv-my-stars";
export function getMyStarsGiven(): number {
  try { return Math.max(0, Number(localStorage.getItem(MY_STARS_KEY) ?? "0") || 0); } catch { return 0; }
}
export function incrementMyStarsGiven(): number {
  const next = getMyStarsGiven() + 1;
  try { localStorage.setItem(MY_STARS_KEY, String(next)); } catch { /* ignore */ }
  return next;
}
