"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BIOMES,
  BiomeDefinition,
  BiomeId,
  PROJECTS,
  TransitionStyle,
  getBiomeForPath,
  resolveTransitionStyle,
} from "@/data/portfolio";

export type EcosystemMode = "full" | "minimal" | "off";

export type TransitionPhase = "idle" | "exiting" | "entering";

export type TransitionDirectionMode =
  | "dive"
  | "drift-next"
  | "drift-prev"
  | "ascend"
  | "reduced";

export interface PortalRect {
  left: number;
  top: number;
  width: number;
  height: number;
  imagePath?: string;
}

export interface TransitionState {
  active: boolean;
  style: TransitionStyle;
  mode: TransitionDirectionMode;
  fromBiome: BiomeDefinition;
  toBiome: BiomeDefinition;
  direction: "forward" | "backward";
  portalRect?: PortalRect;
}

interface OceanContextValue {
  biome: BiomeDefinition;
  activeVisualBiome: BiomeDefinition;
  biomeId: BiomeId;
  ecosystemMode: EcosystemMode;
  transition: TransitionState | null;
  transitionPhase: TransitionPhase;
  transitionMode: TransitionDirectionMode;
  navigateWithTransition: (
    href: string,
    options?: {
      style?: TransitionStyle;
      portalRect?: PortalRect;
      direction?: "forward" | "backward";
    }
  ) => void;
  scrollProgress: number;
  setScrollProgress: (v: number) => void;
  scrollVelocity: React.MutableRefObject<number>;
  liveDepthMeters: number;
  setAtlasLiveDepth: (meters: number | null) => void;
  setAmbientBiomeId: (id: BiomeId | null) => void;
  pointer: React.MutableRefObject<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    clientX: number;
    clientY: number;
    active: boolean;
  }>;
}

const OceanContext = createContext<OceanContextValue | null>(null);

const ATLAS_DEPTH_STOPS = PROJECTS.map((p) => p.depthMeters); // [80, 180, 450, 750, 1200, 2400, 3800]

/** Smoothly interpolate /projects depth rail across all 7 real lesson depths (-80m -> -3800m) */
function interpolateAtlasDepth(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  const lastIdx = ATLAS_DEPTH_STOPS.length - 1;
  const scaled = p * lastIdx;
  const idx = Math.min(lastIdx - 1, Math.floor(scaled));
  const frac = scaled - idx;
  const from = ATLAS_DEPTH_STOPS[idx];
  const to = ATLAS_DEPTH_STOPS[idx + 1];
  return Math.round(from + (to - from) * frac);
}

function resolveDirectionMode(
  fromPath: string,
  toPath: string,
  fromBiome: BiomeDefinition,
  toBiome: BiomeDefinition,
  explicitDirection?: "forward" | "backward"
): TransitionDirectionMode {
  const fromIsLesson = fromPath.startsWith("/projects/") && fromPath !== "/projects";
  const toIsLesson = toPath.startsWith("/projects/") && toPath !== "/projects";

  if (fromIsLesson && toIsLesson) {
    if (explicitDirection === "backward") return "drift-prev";
    if (explicitDirection === "forward") return "drift-next";
    return toBiome.depthMeters >= fromBiome.depthMeters
      ? "drift-next"
      : "drift-prev";
  }

  if (
    toPath === "/reflection" ||
    toPath === "/" ||
    (fromPath === "/reflection" && toPath !== "/reflection") ||
    explicitDirection === "backward" ||
    toBiome.depthMeters < fromBiome.depthMeters
  ) {
    return "ascend";
  }

  return "dive";
}

export function OceanProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const currentBiome = useMemo(() => getBiomeForPath(pathname), [pathname]);
  const [ambientBiomeId, setAmbientBiomeId] = useState<BiomeId | null>(null);
  const [atlasLiveDepth, setAtlasLiveDepth] = useState<number | null>(null);
  const [ecosystemMode, setEcosystemMode] = useState<EcosystemMode>("full");
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [transitionPhase, setTransitionPhase] =
    useState<TransitionPhase>("idle");
  const [transitionMode, setTransitionMode] =
    useState<TransitionDirectionMode>("dive");
  const [scrollProgress, setScrollProgress] = useState(0);

  const scrollVelocity = useRef(0);
  const pointer = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    clientX: 0,
    clientY: 0,
    active: false,
  });
  const navLockRef = useRef(false);
  const pendingTargetRef = useRef<string | null>(null);
  const prevPathRef = useRef<string>(pathname.replace(/\/$/, "") || "/");
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  /** Phase 3 — Reset scroll cleanly under veil, then open veil & glide new content into view */
  const completeEnterPhase = useCallback(
    (isReduced: boolean) => {
      pendingTargetRef.current = null;

      // Reset scroll cleanly BEFORE dissolving veil so new page never jumps
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      window.dispatchEvent(new CustomEvent("ocean-scroll-reset"));
      setScrollProgress(0);
      setTransitionPhase("entering");

      // Double-rAF guarantees browser commits `entering` start transform before animating to `idle`
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTransition(null);
          setTransitionPhase("idle");
          window.dispatchEvent(new CustomEvent("ocean-lenis-start"));

          const unlockId = window.setTimeout(
            () => {
              navLockRef.current = false;
            },
            isReduced ? 180 : 380
          );
          timersRef.current.push(unlockId);
        });
      });
    },
    []
  );

  // Sync on every route change — both OceanLink transitions AND native browser Back/Forward!
  useEffect(() => {
    const clean = pathname.replace(/\/$/, "") || "/";
    const prev = prevPathRef.current;
    prevPathRef.current = clean;

    setAmbientBiomeId(null);
    setAtlasLiveDepth(null);
    document.documentElement.dataset.biome = getBiomeForPath(clean).id;

    // Case A: Route swap initiated by navigateWithTransition -> trigger Phase 3 Enter immediately
    if (pendingTargetRef.current && pendingTargetRef.current === clean) {
      clearTimers();
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      completeEnterPhase(reduced);
      return;
    }

    // Case B: Native Browser Back/Forward navigation -> smooth non-blocking reveal & zero scroll stall
    if (prev !== clean) {
      clearTimers();
      navLockRef.current = false;
      const fromBiome = getBiomeForPath(prev);
      const toBiome = getBiomeForPath(clean);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const mode: TransitionDirectionMode = reduced
        ? "reduced"
        : resolveDirectionMode(prev, clean, fromBiome, toBiome);
      setTransitionMode(mode);
      completeEnterPhase(reduced);
    }
  }, [pathname, clearTimers, completeEnterPhase]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Only allow dark underwater ambient morph on /projects (never morph to light surface!)
  const safeSetAmbientBiomeId = useCallback((id: BiomeId | null) => {
    if (id === "surface") {
      setAmbientBiomeId(null);
      return;
    }
    setAmbientBiomeId(id);
  }, []);

  const activeVisualBiome = useMemo(
    () => (ambientBiomeId ? BIOMES[ambientBiomeId] : currentBiome),
    [ambientBiomeId, currentBiome]
  );

  // Continuous live depth calculation without sudden jumps
  const liveDepthMeters = useMemo(() => {
    const clean = pathname.replace(/\/$/, "") || "/";
    const p = Math.min(1, Math.max(0, scrollProgress));
    if (clean === "/") {
      return Math.round(p * 50); // 0m -> -50m
    }
    if (clean === "/projects") {
      if (ambientBiomeId && BIOMES[ambientBiomeId]) {
        return Math.max(80, BIOMES[ambientBiomeId].depthMeters);
      }
      if (atlasLiveDepth !== null) {
        return Math.max(80, Math.min(3800, Math.round(atlasLiveDepth)));
      }
      return interpolateAtlasDepth(p);
    }
    if (clean === "/reflection") {
      return Math.max(0, Math.round(3800 * (1 - p))); // -3800m -> 0m
    }
    return Math.max(0, currentBiome.depthMeters);
  }, [
    pathname,
    scrollProgress,
    ambientBiomeId,
    atlasLiveDepth,
    currentBiome.depthMeters,
  ]);

  // Auto-adapt to prefers-reduced-motion & track pointer velocity for fluid/boids reactions
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setEcosystemMode("minimal");
    }

    let lastX = 0;
    let lastY = 0;
    const handlePointer = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.current.vx = nx - lastX;
      pointer.current.vy = ny - lastY;
      pointer.current.x = nx;
      pointer.current.y = ny;
      pointer.current.clientX = e.clientX;
      pointer.current.clientY = e.clientY;
      pointer.current.active = true;
      lastX = nx;
      lastY = ny;
    };
    const handleLeave = () => {
      pointer.current.active = false;
      pointer.current.vx = 0;
      pointer.current.vy = 0;
    };
    window.addEventListener("pointermove", handlePointer, { passive: true });
    window.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  // Apply data-biome smoothly via CSS transitions (never flashes light on non-home pages!)
  useEffect(() => {
    document.documentElement.dataset.biome = activeVisualBiome.id;
  }, [activeVisualBiome.id]);

  const navigateWithTransition = useCallback(
    (
      href: string,
      options?: {
        style?: TransitionStyle;
        portalRect?: PortalRect;
        direction?: "forward" | "backward";
      }
    ) => {
      const targetClean = href.replace(/\/$/, "") || "/";
      const currentClean = pathname.replace(/\/$/, "") || "/";
      if (targetClean === currentClean || navLockRef.current) return;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      navLockRef.current = true;
      clearTimers();

      const fromBiome = getBiomeForPath(currentClean);
      const toBiome = getBiomeForPath(targetClean);
      const style =
        options?.style ?? resolveTransitionStyle(currentClean, targetClean);
      const mode: TransitionDirectionMode = reduced
        ? "reduced"
        : resolveDirectionMode(
            currentClean,
            targetClean,
            fromBiome,
            toBiome,
            options?.direction
          );
      const direction: "forward" | "backward" =
        mode === "ascend" || mode === "drift-prev" ? "backward" : "forward";

      // Freeze Lenis scroll inertia cleanly during route transition
      window.dispatchEvent(new CustomEvent("ocean-lenis-stop"));

      // Phase 1 (0 -> 300ms full, 0 -> 100ms reduced): Glide old content out & lower underwater depth veil
      setTransitionMode(mode);
      setTransitionPhase("exiting");
      setTransition({
        active: true,
        style,
        mode,
        fromBiome,
        toBiome,
        direction,
        portalRect: options?.portalRect,
      });

      const exitMs = reduced ? 100 : 300;

      // Phase 2 (300ms): Swap route invisibly behind veil, wait for pathname mount before revealing
      const tSwap = window.setTimeout(() => {
        pendingTargetRef.current = targetClean;
        document.documentElement.dataset.biome = toBiome.id;
        router.push(href, { scroll: false });

        // Safety fallback in case router.push resolves without pathname diff (e.g. query/hash)
        const tFallback = window.setTimeout(() => {
          if (pendingTargetRef.current === targetClean) {
            completeEnterPhase(reduced);
          }
        }, 420);
        timersRef.current.push(tFallback);
      }, exitMs);

      timersRef.current = [tSwap];
    },
    [pathname, router, clearTimers, completeEnterPhase]
  );

  const value = useMemo<OceanContextValue>(
    () => ({
      biome: currentBiome,
      activeVisualBiome,
      biomeId: activeVisualBiome.id,
      ecosystemMode,
      transition,
      transitionPhase,
      transitionMode,
      navigateWithTransition,
      scrollProgress,
      setScrollProgress,
      scrollVelocity,
      liveDepthMeters,
      setAtlasLiveDepth,
      setAmbientBiomeId: safeSetAmbientBiomeId,
      pointer,
    }),
    [
      currentBiome,
      activeVisualBiome,
      ecosystemMode,
      transition,
      transitionPhase,
      transitionMode,
      navigateWithTransition,
      scrollProgress,
      liveDepthMeters,
      safeSetAmbientBiomeId,
    ]
  );

  return (
    <OceanContext.Provider value={value}>{children}</OceanContext.Provider>
  );
}

export const OceanTransitionProvider = OceanProvider;

export function useOcean() {
  const ctx = useContext(OceanContext);
  if (!ctx) {
    throw new Error("useOcean must be used within OceanProvider");
  }
  return ctx;
}
