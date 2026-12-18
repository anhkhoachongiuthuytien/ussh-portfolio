import * as THREE from "three";

/**
 * Adaptive GPU Quality & Pixel Budget Controller
 * Directly adapted from VictorZakharov/beautiful-water/src/core/adaptive-quality.js
 * and zakky8/web-optimization/01-3d-animation/canvas-setup.md.
 */

export type GpuClass = "software" | "integrated" | "unknown" | "discrete";

const MEGAPIXEL = 1_000_000;

const GPU_PIXEL_BUDGETS: Record<
  GpuClass,
  { minimum: number; initial: number; maximum: number }
> = {
  software: { minimum: 0.65, initial: 1.0, maximum: 1.35 },
  integrated: { minimum: 0.75, initial: 1.55, maximum: 2.3 },
  unknown: { minimum: 0.9, initial: 2.0, maximum: 3.1 },
  discrete: { minimum: 1.4, initial: 3.6, maximum: 5.2 },
};

const SOFTWARE_RE = /basic render|llvmpipe|software|swiftshader|warp/i;
const DISCRETE_RE =
  /\b(?:nvidia|geforce|quadro|rtx|gtx|radeon\s+(?:rx|pro)|intel\s+arc|apple\s+m\d+\s+(?:max|ultra))\b/i;
const INTEGRATED_RE =
  /\b(?:intel|iris|uhd|hd graphics|vega|radeon\(tm\) graphics|amd radeon graphics|adreno|mali|powervr|apple)\b/i;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function cappedDpr(width: number, dpr: number) {
  const maxDpr = width < 720 ? 1.35 : 1.7;
  return clamp(dpr || 1, 0.5, maxDpr);
}

export function inspectGpuClass(renderer: THREE.WebGLRenderer): {
  rendererName: string;
  gpuClass: GpuClass;
} {
  try {
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const name = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "")
      : String(gl.getParameter(gl.RENDERER) || "");

    if (SOFTWARE_RE.test(name)) return { rendererName: name, gpuClass: "software" };
    if (DISCRETE_RE.test(name)) return { rendererName: name, gpuClass: "discrete" };
    if (INTEGRATED_RE.test(name)) return { rendererName: name, gpuClass: "integrated" };

    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4) {
      return { rendererName: name || "Low-core device", gpuClass: "integrated" };
    }
    return { rendererName: name || "WebGL2", gpuClass: "unknown" };
  } catch {
    return { rendererName: "WebGL2", gpuClass: "unknown" };
  }
}

export interface AdaptiveQualityController {
  getPixelRatio: () => number;
  observeFrame: (timestampMs: number) => boolean;
  resize: (width: number, height: number, dpr: number) => number;
  resetSampling: () => void;
}

export function createAdaptiveQuality(params: {
  width: number;
  height: number;
  devicePixelRatio: number;
  gpuClass: GpuClass;
}): AdaptiveQualityController {
  const budgets = GPU_PIXEL_BUDGETS[params.gpuClass] ?? GPU_PIXEL_BUDGETS.unknown;
  let width = Math.max(1, params.width);
  let height = Math.max(1, params.height);
  let displayDpr = params.devicePixelRatio || 1;

  const nativePixels = () => {
    const r = cappedDpr(width, displayDpr);
    return width * height * r * r;
  };

  let pixelBudget = Math.min(budgets.initial * MEGAPIXEL, nativePixels());
  let lastTs: number | null = null;
  let sampleDuration = 0;
  let sampleFrames = 0;
  let smoothedFps = 60;
  let slowWindows = 0;
  let fastWindows = 0;
  let cooldownWindows = 0;

  const minBudget = () => Math.min(budgets.minimum * MEGAPIXEL, nativePixels());
  const maxBudget = () => Math.min(budgets.maximum * MEGAPIXEL, nativePixels());

  const getPixelRatio = () => {
    const natR = cappedDpr(width, displayDpr);
    const budgetR = Math.sqrt(pixelBudget / Math.max(1, width * height));
    return clamp(Math.min(natR, budgetR), 0.65, natR);
  };

  return {
    getPixelRatio,
    resize(w, h, dpr) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      displayDpr = dpr || 1;
      pixelBudget = Math.min(budgets.initial * MEGAPIXEL, nativePixels());
      lastTs = null;
      sampleDuration = 0;
      sampleFrames = 0;
      return getPixelRatio();
    },
    resetSampling() {
      lastTs = null;
      sampleDuration = 0;
      sampleFrames = 0;
      slowWindows = 0;
      fastWindows = 0;
    },
    observeFrame(timestampMs) {
      if (lastTs === null) {
        lastTs = timestampMs;
        return false;
      }
      const delta = timestampMs - lastTs;
      lastTs = timestampMs;
      if (delta <= 0 || delta > 1000) {
        sampleDuration = 0;
        sampleFrames = 0;
        return false;
      }

      sampleDuration += delta;
      sampleFrames += 1;
      if (sampleDuration < 900) return false;

      const fps = (sampleFrames * 1000) / sampleDuration;
      sampleDuration = 0;
      sampleFrames = 0;

      smoothedFps += (fps - smoothedFps) * 0.35;
      if (cooldownWindows > 0) cooldownWindows -= 1;

      if (smoothedFps < 40) {
        slowWindows += 1;
        fastWindows = 0;
      } else if (smoothedFps > 56) {
        fastWindows += 1;
        slowWindows = 0;
      } else {
        slowWindows = 0;
        fastWindows = 0;
      }

      const severe = smoothedFps < 28;
      if ((severe || slowWindows >= 2) && cooldownWindows === 0) {
        const prev = pixelBudget;
        pixelBudget = Math.max(minBudget(), pixelBudget * (severe ? 0.72 : 0.85));
        slowWindows = 0;
        cooldownWindows = 2;
        return pixelBudget < prev - 1;
      }

      if (fastWindows >= 4 && cooldownWindows === 0) {
        const prev = pixelBudget;
        pixelBudget = Math.min(maxBudget(), pixelBudget * 1.12);
        fastWindows = 0;
        cooldownWindows = 3;
        return pixelBudget > prev + 1;
      }

      return false;
    },
  };
}
