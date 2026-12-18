"use client";

import React, { useEffect, useRef, useState } from "react";
import { useOcean } from "@/context/OceanContext";

interface SonarRipple {
  id: number;
  x: number;
  y: number;
  color: string;
}

/**
 * Global Ambient Ocean Pointer Layer (`z-[5]`, strictly behind content `z-10`, pointer-events-none):
 * - Demand-driven rAF spring follower (sleeps at 0% CPU when pointer is idle!)
 * - Adaptive refractive / bioluminescent cursor aura tinted by active ocean biome
 * - Soft abyssal submarine spotlight (`-1200m` -> `-3800m`) illuminating subtle bathymetric contours
 * - Delicate hairline sonar ring radiating outward when clicking empty canvas space
 */
export function OceanPointerLayer() {
  const { activeVisualBiome, liveDepthMeters } = useOcean();
  const glowRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<SonarRipple[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isLightSurface = activeVisualBiome.id === "surface";
  const accentHex = activeVisualBiome.threeColors.accent;
  const secondaryHex = activeVisualBiome.threeColors.secondary;

  const abyssalStrength = Math.min(
    1,
    Math.max(0, (liveDepthMeters - 1050) / 300)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Demand-driven damped pointer follower (zero idle rAF frames!)
  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.45;
    let curX = targetX;
    let curY = targetY;
    let active = false;
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${(curX - 240).toFixed(
          1
        )}px, ${(curY - 240).toFixed(1)}px, 0)`;
        glowRef.current.style.opacity = active ? "1" : "0";
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty("--spot-x", `${curX.toFixed(1)}px`);
        spotlightRef.current.style.setProperty("--spot-y", `${curY.toFixed(1)}px`);
        spotlightRef.current.style.opacity = active ? "1" : "0";
      }

      if (Math.hypot(targetX - curX, targetY - curY) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      active = true;
      wake();
    };

    const onLeave = () => {
      active = false;
      if (glowRef.current) glowRef.current.style.opacity = "0";
      if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Empty-space click -> hairline sonar ring
  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;

    let counter = 0;
    const timers: number[] = [];

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === "touch") return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "a, button, input, textarea, select, iframe, [role='slider'], [role='button'], [data-depth-hud]"
        )
      ) {
        return;
      }

      const id = ++counter;
      const color = isLightSurface ? secondaryHex : accentHex;
      setRipples((prev) => [
        ...prev.slice(-3),
        { id, x: e.clientX, y: e.clientY, color },
      ]);

      const tid = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 950);
      timers.push(tid);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [accentHex, secondaryHex, isLightSurface, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {/* 1. Ambient Refractive / Bioluminescent Pointer Aura */}
      <div
        ref={glowRef}
        className="absolute left-0 top-0 h-[480px] w-[480px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
        style={{
          background: isLightSurface
            ? `radial-gradient(circle, rgba(19, 78, 111, 0.085) 0%, rgba(200, 100, 70, 0.045) 38%, transparent 72%)`
            : `radial-gradient(circle, ${accentHex}26 0%, ${secondaryHex}14 38%, transparent 72%)`,
          mixBlendMode: isLightSurface ? "multiply" : "screen",
        }}
      />

      {/* 2. Soft Abyssal Submersible Spotlight (-1200m -> -3800m) illuminating bathymetric contours */}
      {abyssalStrength > 0.01 && (
        <div
          ref={spotlightRef}
          className="absolute inset-0 opacity-0 transition-opacity duration-700"
          style={{
            ["--spot-x" as string]: "50vw",
            ["--spot-y" as string]: "45vh",
            maskImage:
              "radial-gradient(circle 250px at var(--spot-x) var(--spot-y), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 50%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(circle 250px at var(--spot-x) var(--spot-y), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 50%, transparent 100%)",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              opacity: 0.24 * abyssalStrength,
              background: `radial-gradient(circle 230px at var(--spot-x) var(--spot-y), ${accentHex}44 0%, rgba(168, 230, 238, 0.14) 48%, transparent 100%)`,
              mixBlendMode: "screen",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              opacity: 0.22 * abyssalStrength,
              backgroundImage: `repeating-radial-gradient(ellipse 68% 48% at 50% 48%, transparent 0px, transparent 34px, ${accentHex}55 34.5px, transparent 35.5px), repeating-linear-gradient(120deg, transparent 0px, transparent 62px, rgba(255,255,255,0.06) 62.5px, transparent 63.5px)`,
            }}
          />
        </div>
      )}

      {/* 3. Empty-Space Click Hairline Sonar Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ocean-sonar-ring"
          style={{
            left: r.x,
            top: r.y,
            borderColor: r.color,
          }}
        >
          <span
            className="ocean-sonar-ring-inner"
            style={{ borderColor: r.color }}
          />
        </span>
      ))}
    </div>
  );
}
