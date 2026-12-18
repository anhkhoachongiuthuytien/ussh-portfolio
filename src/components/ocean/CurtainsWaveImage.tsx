"use client";

import React, { useEffect, useRef, useState } from "react";
import { useOcean } from "@/context/OceanContext";
import { LiquidRippleOverlay } from "./LiquidRippleCard";
import { assetPath } from "@/lib/assets";

interface CurtainsWaveImageProps {
  src: string;
  alt: string;
  topHex?: string;
  bottomHex?: string;
  accentHex?: string;
  className?: string;
  imgClassName?: string;
  enableTilt?: boolean;
}

/**
 * High-Efficiency Underwater Image Plane:
 * - Visibility-gated & demand-driven rAF (0 reflows & 0 DOM writes when off-screen or stationary!)
 * - 3-Layer Parallax (1.06x vertical plane) + scroll-velocity skew clamped to ±1.2deg settling cleanly to 0deg
 * - Direct-DOM 3D perspective tilt + refractive glass sheen (zero React re-renders per mouse move)
 */
export function CurtainsWaveImage({
  src,
  alt,
  topHex = "#1a506b",
  bottomHex = "#06131f",
  accentHex = "#67c7d8",
  className = "",
  imgClassName = "",
  enableTilt = true,
}: CurtainsWaveImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const { scrollVelocity } = useOcean();
  const [reducedMotion, setReducedMotion] = useState(false);

  const visibleRef = useRef(true);
  const hoveredRef = useRef(false);
  const pointerShiftRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const startLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Demand-driven + visibility-gated rAF loop: sleeps cleanly when scroll & pointer are settled
  useEffect(() => {
    if (reducedMotion || !frameRef.current) return;

    let rafId = 0;
    let smoothedVel = 0;
    let smoothedParallaxY = 0;
    let needsParallax = true;

    const tick = () => {
      rafId = 0;
      if (!visibleRef.current || !imgRef.current || !frameRef.current) return;

      const rawVel = scrollVelocity.current;
      smoothedVel += (rawVel - smoothedVel) * 0.1;

      const p = pointerShiftRef.current;
      p.x += (p.tx - p.x) * 0.14;
      p.y += (p.ty - p.y) * 0.14;

      if (needsParallax || Math.abs(rawVel) > 0.04 || Math.abs(smoothedVel) > 0.02) {
        const rect = frameRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const targetParallaxY = Math.max(-18, Math.min(18, centerOffset * 26));
        smoothedParallaxY += (targetParallaxY - smoothedParallaxY) * 0.12;
        needsParallax = Math.abs(targetParallaxY - smoothedParallaxY) > 0.15;
      }

      const skewY = Math.max(-1.2, Math.min(1.2, smoothedVel * 0.055));
      const scaleY = 1.06 + Math.min(0.022, Math.abs(skewY) * 0.014);

      imgRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(
        p.y + smoothedParallaxY
      ).toFixed(1)}px, 0) scale(${scaleY.toFixed(4)}) skewY(${skewY.toFixed(2)}deg)`;

      const stillMoving =
        Math.abs(rawVel) > 0.03 ||
        Math.abs(smoothedVel) > 0.015 ||
        needsParallax ||
        Math.abs(p.tx - p.x) > 0.08 ||
        Math.abs(p.ty - p.y) > 0.08;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        // Snap cleanly to zero skew when settled
        imgRef.current.style.transform = `translate3d(${p.tx.toFixed(1)}px, ${(
          p.ty + smoothedParallaxY
        ).toFixed(1)}px, 0) scale(1.06) skewY(0deg)`;
      }
    };

    const wake = () => {
      if (!rafId && visibleRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    startLoopRef.current = wake;

    const onScroll = () => {
      needsParallax = true;
      wake();
    };

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = Boolean(entries[0]?.isIntersecting);
        if (visibleRef.current) {
          needsParallax = true;
          wake();
        }
      },
      { rootMargin: "140px 0px" }
    );
    io.observe(frameRef.current);

    window.addEventListener("scroll", onScroll, { passive: true });
    wake();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      startLoopRef.current = null;
    };
  }, [scrollVelocity, reducedMotion]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || reducedMotion || e.pointerType === "touch" || !frameRef.current) {
      return;
    }
    hoveredRef.current = true;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

    // Direct GPU transform & sheen update — zero React state re-renders!
    frameRef.current.style.transform = `perspective(1000px) rotateX(${(-ny * 4.8).toFixed(
      2
    )}deg) rotateY(${(nx * 5.8).toFixed(2)}deg)`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0.22";
      sheenRef.current.style.background = `radial-gradient(circle 220px at ${(
        (nx + 0.5) *
        100
      ).toFixed(1)}% ${((ny + 0.5) * 100).toFixed(
        1
      )}%, ${accentHex}66 0%, rgba(255,255,255,0.22) 28%, transparent 72%)`;
    }

    pointerShiftRef.current.tx = -nx * 9;
    pointerShiftRef.current.ty = -ny * 7;
    startLoopRef.current?.();
  };

  const handleLeave = () => {
    hoveredRef.current = false;
    if (frameRef.current) {
      frameRef.current.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
    pointerShiftRef.current.tx = 0;
    pointerShiftRef.current.ty = 0;
    startLoopRef.current?.();
  };

  const isAbsoluteBackdrop = /\babsolute\b/.test(className);

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`${
        isAbsoluteBackdrop ? "" : "relative"
      } overflow-hidden transition-transform duration-500 ease-out will-change-transform ${className}`}
    >
      <img
        ref={imgRef}
        src={assetPath(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover object-center will-change-transform ${imgClassName}`}
      />
      <LiquidRippleOverlay
        topHex={topHex}
        bottomHex={bottomHex}
        accentHex={accentHex}
      />
      {enableTilt && !reducedMotion && (
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500"
          style={{ mixBlendMode: "screen" }}
        />
      )}
    </div>
  );
}
