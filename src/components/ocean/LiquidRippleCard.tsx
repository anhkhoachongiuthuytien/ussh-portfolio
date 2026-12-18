"use client";

import React, { useEffect, useRef, useState } from "react";
import { createLiquidRipple, type LiquidRipple } from "liquid-ripple";
import { useOcean } from "@/context/OceanContext";

interface LiquidRippleOverlayProps {
  topHex?: string;
  bottomHex?: string;
  accentHex?: string;
}

/**
 * Real WebGL fragment-shader pointer ripple refraction powered by `liquid-ripple`
 * (AsimRauf/liquid-ripple: height-field swell, finite-difference refraction normal,
 * crossing-sine caustics & Phong specular crest glint).
 *
 * Mounts its WebGL canvas only while hovered and destroys cleanly after decay
 * so 7 project cards never exhaust browser WebGL context limits.
 */
export function LiquidRippleOverlay({
  topHex = "#1a506b",
  bottomHex = "#06131f",
  accentHex = "#67c7d8",
}: LiquidRippleOverlayProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instanceRef = useRef<LiquidRipple | null>(null);
  const [hovered, setHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { ecosystemMode } = useOcean();

  useEffect(() => {
    if (ecosystemMode === "off") return;
    const wrapper = wrapperRef.current;
    const parent = wrapper?.parentElement;
    if (!parent) return;

    let unmountTimer = 0;
    let mountDelayTimer = 0;
    let lastDropAt = 0;

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      window.clearTimeout(unmountTimer);
      window.clearTimeout(mountDelayTimer);
      // 130ms hover-intent avoids compiling WebGL shaders while swiftly scrolling across cards!
      mountDelayTimer = window.setTimeout(() => {
        setHovered(true);
        setMounted(true);
        lastDropAt = performance.now();
        if (instanceRef.current) {
          instanceRef.current.drop(e.clientX, e.clientY, "client");
        }
      }, 130);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !instanceRef.current) return;
      const now = performance.now();
      if (now - lastDropAt < 56) return;
      lastDropAt = now;
      instanceRef.current.drop(e.clientX, e.clientY, "client");
    };

    const onLeave = () => {
      window.clearTimeout(mountDelayTimer);
      setHovered(false);
      unmountTimer = window.setTimeout(() => {
        setMounted(false);
      }, 550);
    };

    parent.addEventListener("pointerenter", onEnter, { passive: true });
    parent.addEventListener("pointermove", onMove, { passive: true });
    parent.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      window.clearTimeout(mountDelayTimer);
      window.clearTimeout(unmountTimer);
      parent.removeEventListener("pointerenter", onEnter);
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
    };
  }, [ecosystemMode]);

  useEffect(() => {
    if (!mounted || ecosystemMode === "off") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createLiquidRipple(canvas, {
      palette: {
        top: topHex,
        bottom: bottomHex,
        glint: accentHex,
      },
      wave: {
        swell: 0.55,
        amplitude: 0.36,
        ringSpeed: 0.36,
        decay: 1.7,
        wavelength: 56,
        life: 3.4,
        refraction: 0.14,
        caustics: 0.38,
        specular: 0.9,
      },
      maxRipples: 10,
      interactive: false,
      ambient: 0,
      dprCap: 1.5,
      opacity: 0.42,
      respectReducedMotion: true,
    });

    instanceRef.current = handle;

    return () => {
      instanceRef.current = null;
      handle?.destroy();
    };
  }, [mounted, ecosystemMode, topHex, bottomHex, accentHex]);

  if (ecosystemMode === "off") return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-10 overflow-hidden mix-blend-screen transition-opacity duration-500"
      style={{ opacity: hovered ? 0.85 : 0 }}
    >
      {mounted && (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
        />
      )}
    </div>
  );
}
