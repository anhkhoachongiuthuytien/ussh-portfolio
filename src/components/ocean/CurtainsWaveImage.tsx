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
 * Curtains.js-inspired scroll-velocity wave distortion, subtle 3D hover parallax tilt,
 * and refractive specular sheen paired with WebGL `liquid-ripple` refraction.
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
  const { scrollVelocity } = useOcean();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 3-Layer Parallax (1.06x image plane) + subtle velocity skew clamped to ±1.2deg returning to 0deg
  useEffect(() => {
    if (reducedMotion) return;

    let raf = 0;
    let smoothedVel = 0;
    let smoothedParallaxY = 0;
    const tick = () => {
      smoothedVel += (scrollVelocity.current - smoothedVel) * 0.09;
      if (imgRef.current && frameRef.current) {
        const skewY = Math.max(-1.2, Math.min(1.2, smoothedVel * 0.055));
        const scaleY = 1.06 + Math.min(0.025, Math.abs(skewY) * 0.014);
        const rect = frameRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const targetParallaxY = Math.max(-18, Math.min(18, centerOffset * 28));
        smoothedParallaxY += (targetParallaxY - smoothedParallaxY) * 0.1;

        const shiftX = imgRef.current.dataset.px
          ? Number(imgRef.current.dataset.px)
          : 0;
        const shiftY = imgRef.current.dataset.py
          ? Number(imgRef.current.dataset.py)
          : 0;
        imgRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${(
          shiftY + smoothedParallaxY
        ).toFixed(1)}px, 0) scale(${scaleY.toFixed(4)}) skewY(${skewY.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollVelocity, reducedMotion]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || reducedMotion || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    if (imgRef.current) {
      imgRef.current.dataset.px = String(-nx * 10);
      imgRef.current.dataset.py = String(-ny * 8);
    }
    setTilt({
      rx: -ny * 5.2,
      ry: nx * 6.2,
      px: (nx + 0.5) * 100,
      py: (ny + 0.5) * 100,
      hovered: true,
    });
  };

  const handleLeave = () => {
    if (imgRef.current) {
      imgRef.current.dataset.px = "0";
      imgRef.current.dataset.py = "0";
    }
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });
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
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }
      }
    >
      <img
        ref={imgRef}
        src={assetPath(src)}
        alt={alt}
        className={`h-full w-full object-cover object-center will-change-transform ${imgClassName}`}
      />
      <LiquidRippleOverlay
        topHex={topHex}
        bottomHex={bottomHex}
        accentHex={accentHex}
      />
      {/* Subtle water-glass refractive highlight following cursor */}
      {enableTilt && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            opacity: tilt.hovered ? 0.24 : 0,
            background: `radial-gradient(circle 220px at ${tilt.px}% ${tilt.py}%, ${accentHex}66 0%, rgba(255,255,255,0.22) 28%, transparent 72%)`,
            mixBlendMode: "screen",
          }}
        />
      )}
    </div>
  );
}
