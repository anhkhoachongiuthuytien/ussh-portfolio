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

export type TransitionPhase =
  | "idle"
  | "exiting-forward"
  | "exiting-backward"
  | "entering-forward"
  | "entering-backward";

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

export function OceanProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const currentBiome = useMemo(() => getBiomeForPath(pathname), [pathname]);
  const [ambientBiomeId, setAmbientBiomeId] = useState<BiomeId | null>(null);
  const [atlasLiveDepth, setAtlasLiveDepth] = useState<number | null>(null);
  const [ecosystemMode, setEcosystemMode] = useState<EcosystemMode>("full");
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>("idle");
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
  const timersRef = useRef<number[]>([]);

  // Clear ambient hover override & guarantee transition settles cleanly on route change
  useEffect(() => {
    setAmbientBiomeId(null);
    setAtlasLiveDepth(null);
    const raf = requestAnimationFrame(() => {
      setTransition(null);
      setTransitionPhase("idle");
      navLockRef.current = false;
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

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
      // Exact depth of hovered specimen OR geometrically centered specimen (-80m -> -3800m)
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

      if (reduced) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        window.dispatchEvent(new CustomEvent("ocean-scroll-reset"));
        router.push(href);
        return;
      }

      navLockRef.current = true;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];

      const fromBiome = getBiomeForPath(currentClean);
      const toBiome = getBiomeForPath(targetClean);
      const style =
        options?.style ?? resolveTransitionStyle(currentClean, targetClean);
      const direction: "forward" | "backward" =
        options?.direction ??
        (targetClean === "/"
          ? "backward"
          : toBiome.depthMeters >= fromBiome.depthMeters
            ? "forward"
            : "backward");

      // Phase 1 (0 -> 260ms): Smoothly glide & fade out old content while soft depth veil covers route swap
      setTransitionPhase(
        direction === "forward" ? "exiting-forward" : "exiting-backward"
      );
      setTransition({
        active: true,
        style,
        fromBiome,
        toBiome,
        direction,
        portalRect: options?.portalRect,
      });

      // Hidden Midpoint (260ms): Reset scroll cleanly to 0 (both native & Lenis) and switch route under veil
      const t1 = window.setTimeout(() => {
        document.documentElement.dataset.biome = toBiome.id;
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        window.dispatchEvent(new CustomEvent("ocean-scroll-reset"));
        setScrollProgress(0);
        setTransitionPhase(
          direction === "forward" ? "entering-forward" : "entering-backward"
        );
        router.push(href);
      }, 260);

      // Phase 2 (320ms): Dissolve veil smoothly & bring new content gently into place
      const t2 = window.setTimeout(() => {
        setTransition(null);
        setTransitionPhase("idle");
      }, 330);

      // Unlock navigation cleanly (~600ms total cycle)
      const t3 = window.setTimeout(() => {
        navLockRef.current = false;
      }, 580);

      timersRef.current = [t1, t2, t3];
    },
    [pathname, router]
  );

  const value = useMemo<OceanContextValue>(
    () => ({
      biome: currentBiome,
      activeVisualBiome,
      biomeId: activeVisualBiome.id,
      ecosystemMode,
      transition,
      transitionPhase,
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

export function useOcean() {
  const ctx = useContext(OceanContext);
  if (!ctx) {
    throw new Error("useOcean must be used within an OceanProvider");
  }
  return ctx;
}
