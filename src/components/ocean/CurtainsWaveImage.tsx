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
  enableTilt?: boolean;
}

/**
 * Curtains.js-inspired scroll-velocity wave distortion & 3D hover tilt image plane
 * paired with real WebGL `liquid-ripple` pointer refraction on hover.
 */
export function CurtainsWaveImage({
  src,
  alt,
  topHex = "#1a506b",
  bottomHex = "#06131f",
  accentHex = "#67c7d8",
  className = "",
  enableTilt = true,
}: CurtainsWaveImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { scrollVelocity } = useOcean();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Scroll-velocity wave skew & parallax (adapted from Curtains.js scroll example)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    let smoothedVel = 0;
    const tick = () => {
      smoothedVel += (scrollVelocity.current - smoothedVel) * 0.08;
      if (imgRef.current) {
        const clamped = Math.max(-22, Math.min(22, smoothedVel));
        const skewY = clamped * 0.09;
        const scaleY = 1.04 + Math.min(0.05, Math.abs(clamped) * 0.0022);
        imgRef.current.style.transform = `scale(${scaleY}) skewY(${skewY.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollVelocity]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 5.5, ry: nx * 6.5 });
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`relative overflow-hidden transition-transform duration-500 ease-out will-change-transform ${className}`}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
    >
      <img
        ref={imgRef}
        src={assetPath(src)}
        alt={alt}
        className="h-full w-full object-cover object-center will-change-transform"
      />
      <LiquidRippleOverlay
        topHex={topHex}
        bottomHex={bottomHex}
        accentHex={accentHex}
      />
    </div>
  );
}
