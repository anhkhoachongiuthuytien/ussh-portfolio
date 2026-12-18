"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
  type SpringOptions,
} from "motion/react";

/**
 * Spring-animated numeric odometer for live depth telemetry
 * Adapted from ibelick/motion-primitives (components/core/animated-number.tsx)
 */
export function DepthOdometer({
  meters,
  className = "",
}: {
  meters: number;
  className?: string;
}) {
  const spring = useSpring(meters, {
    stiffness: 110,
    damping: 22,
    mass: 0.7,
  });
  const formatted = useTransform(spring, (current) => {
    const rounded = Math.max(0, Math.round(current));
    if (rounded === 0) return "DEPTH 0000M";
    return `DEPTH -${String(rounded).padStart(4, "0")}M`;
  });

  useEffect(() => {
    spring.set(meters);
  }, [spring, meters]);

  return (
    <motion.span className={`tabular-nums ${className}`}>
      {formatted}
    </motion.span>
  );
}

/**
 * Subtle magnetic cursor attraction for primary editorial CTAs
 * Adapted from ibelick/motion-primitives (components/core/magnetic.tsx)
 */
export function Magnetic({
  children,
  intensity = 0.24,
  range = 110,
  springOptions = { stiffness: 180, damping: 18, mass: 0.25 },
}: {
  children: React.ReactNode;
  intensity?: number;
  range?: number;
  springOptions?: SpringOptions;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, springOptions);
  const sy = useSpring(y, springOptions);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      if (hovered && dist <= range) {
        const scale = 1 - dist / range;
        x.set(dx * intensity * scale);
        y.set(dy * intensity * scale);
      } else {
        x.set(0);
        y.set(0);
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [hovered, intensity, range, x, y]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={ref}
        className="inline-block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          x.set(0);
          y.set(0);
        }}
        style={{ x: sx, y: sy }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

/**
 * Word-level BlurText editorial reveal preserving Vietnamese diacritics intact
 * Adapted from DavidHDev/react-bits (TextAnimations/BlurText/BlurText.tsx)
 */
export function BlurRevealText({
  text,
  className = "",
  delayMs = 55,
}: {
  text: string;
  className?: string;
  delayMs?: number;
}) {
  const words = text.split(" ");
  return (
    <MotionConfig reducedMotion="user">
      <span className={`inline-flex flex-wrap ${className}`}>
        <span className="sr-only">{text}</span>
        {words.map((word, idx) => (
          <motion.span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="inline-block will-change-[transform,filter,opacity]"
            initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
            whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: 0.55,
              delay: (idx * delayMs) / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        ))}
      </span>
    </MotionConfig>
  );
}
