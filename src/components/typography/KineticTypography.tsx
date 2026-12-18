"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
} from "motion/react";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ============================================================================
   1. BUOYANCY WORD-BY-WORD HEADLINE + CAUSTIC LIGHT SHEEN (Home `/` Hero)
   - Each word rises smoothly from below the waterline (105% -> 0%, power3.out)
   - Wrapped in `.vn-mask-clip` (padding-top: 0.16em; padding-bottom: 0.18em)
     so Vietnamese stacked accents (ậ, ế, ồ, ử, ợ) are NEVER clipped
   ============================================================================ */
export function BuoyancyHeadline({
  text,
  className = "",
  causticSheen = true,
}: {
  text: string;
  className?: string;
  causticSheen?: boolean;
}) {
  const words = useMemo(() => text.trim().split(/\s+/), [text]);

  return (
    <MotionConfig reducedMotion="user">
      <h1
        className={`font-editorial leading-[1.18] ${className}`}
        aria-label={text}
      >
        <span className="sr-only">{text}</span>
        {words.map((word, idx) => (
          <React.Fragment key={`${word}-${idx}`}>
            <span className="vn-mask-clip" aria-hidden="true">
              <motion.span
                className={`inline-block will-change-transform ${
                  causticSheen ? "caustic-sheen-text" : ""
                }`}
                initial={{ y: "105%", opacity: 0.01 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.82,
                  delay: 0.08 + idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        ))}
      </h1>
    </MotionConfig>
  );
}

/* ============================================================================
   1B. BUOYANCY LINE REVEAL (Staggered 2-Line Editorial Hero on `/` & `/projects`)
   - Each line rises smoothly from below mask (105% -> 0%, power3.out, stagger 0.08s, once: true)
   - Uses `.vn-line-mask` (padding-block: 0.16em) so Vietnamese accents are NEVER clipped
   ============================================================================ */
export interface BuoyancyLineItem {
  text: string;
  italic?: boolean;
  className?: string;
}

export function BuoyancyLineReveal({
  lines,
  className = "",
  causticSheen = false,
}: {
  lines: BuoyancyLineItem[];
  className?: string;
  causticSheen?: false | "light" | "dark";
}) {
  const fullLabel = useMemo(() => lines.map((l) => l.text).join(" "), [lines]);
  const sheenClass =
    causticSheen === "light"
      ? "caustic-sheen-text"
      : causticSheen === "dark"
        ? "caustic-sheen-text-dark"
        : "";

  return (
    <MotionConfig reducedMotion="user">
      <h1
        className={`font-editorial leading-[1.18] ${className}`}
        aria-label={fullLabel}
      >
        <span className="sr-only">{fullLabel}</span>
        {lines.map((line, idx) => (
          <span
            key={`${line.text}-${idx}`}
            className={`vn-line-mask ${line.className ?? ""}`}
            aria-hidden="true"
          >
            <motion.span
              className={`inline-block will-change-transform ${
                line.italic ? "italic" : "font-medium"
              } ${sheenClass}`}
              initial={{ y: "105%", opacity: 0.01 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{
                duration: 0.84,
                delay: 0.06 + idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {line.text}
            </motion.span>
          </span>
        ))}
      </h1>
    </MotionConfig>
  );
}

/* ============================================================================
   2. TELEMETRY CHARACTER DECODE (Home `/` Oceanographic Instrument Eyebrow)
   - Decodes gently over 0.6s ONCE on initial mount; tabular-nums avoids shift
   - Instant full text under prefers-reduced-motion
   ============================================================================ */
const DECODE_GLYPHS = "0123456789ABCDEF·–";

export function TelemetryDecode({
  text,
  className = "",
  durationMs = 600,
}: {
  text: string;
  className?: string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState(text);
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current || prefersReducedMotion()) {
      setDisplay(text);
      return;
    }
    ranRef.current = true;

    const chars = Array.from(text);
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const settledCount = Math.floor(p * chars.length);

      let out = "";
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (i < settledCount || ch === " " || ch === "·" || ch === "-") {
          out += ch;
        } else {
          const idx = Math.floor((now * 0.04 + i * 7) % DECODE_GLYPHS.length);
          out += DECODE_GLYPHS[idx];
        }
      }
      setDisplay(out);

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, durationMs]);

  return (
    <p
      aria-label={text}
      className={`ocean-telemetry ${className}`}
    >
      <span aria-hidden="true">{display}</span>
    </p>
  );
}

/* ============================================================================
   3. SCROLL-SCRUBBED READING LIGHT (Home `/` Profile Narrative Chapters)
   - Smoothly illuminates each block from opacity 0.28 -> 1.0 as it enters the
     central reading zone (no flicker, instant 1.0 under reduced motion)
   ============================================================================ */
export function ScrollReadingParagraph({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.3 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            end: "top 46%",
            scrub: 0.35,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`will-change-[opacity] ${className}`}>
      {children}
    </div>
  );
}

/* ============================================================================
   4. TABULAR ROLLING COUNTER (Home `/` Journey Telemetry Strip)
   - Rolls smoothly ONCE when scrolled into view; tabular-nums prevents jitter
   ============================================================================ */
export function TabularRollingCounter({
  target,
  prefix = "",
  suffix = "",
  padZero = 0,
  durationMs = 950,
  className = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  padZero?: number;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(target);
  const hasRunRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setVal(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasRunRef.current) return;
        hasRunRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
          else setVal(target);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, durationMs]);

  const formatted =
    padZero > 0
      ? String(Math.abs(val)).padStart(padZero, "0")
      : String(Math.abs(val));

  return (
    <span
      ref={ref}
      className={`font-mono inline-block tabular-nums ${className}`}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/** Smoothly rolling live telemetry number (for depth meters & atm pressure, zero horizontal jitter) */
export function SmoothRollingNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  zeroText,
  className = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  zeroText?: string;
  className?: string;
}) {
  const [shown, setShown] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = value;
      setShown(value);
      return;
    }

    let rafId = 0;
    const step = () => {
      const diff = value - currentRef.current;
      if (Math.abs(diff) < (decimals > 0 ? 0.04 : 0.45)) {
        currentRef.current = value;
        setShown(value);
        return;
      }
      currentRef.current += diff * 0.22;
      setShown(currentRef.current);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, decimals]);

  const rounded = decimals > 0 ? Number(shown.toFixed(decimals)) : Math.round(shown);
  if (zeroText && rounded === 0) {
    return <span className={`tabular-nums ${className}`}>{zeroText}</span>;
  }

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {decimals > 0 ? rounded.toFixed(decimals) : rounded}
      {suffix}
    </span>
  );
}

/* ============================================================================
   5. INTERACTIVE GHOST DEPTH NUMERAL (`/projects` Parallax Outlined Numerals)
   - Hairline stroke (`-webkit-text-stroke: 1px`, opacity 0.11 default)
   - Slow scroll parallax behind specimen + illuminates in biome accent & shifts
     subtly toward pointer on specimen hover
   ============================================================================ */
export function InteractiveGhostDepth({
  label,
  isFocused,
  alignRight = false,
  pointerOffset = { x: 0, y: 0 },
}: {
  label: string;
  isFocused: boolean;
  alignRight?: boolean;
  pointerOffset?: { x: number; y: number };
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -22 },
        {
          y: 26,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <span
      ref={wrapRef}
      aria-hidden="true"
      className={`ocean-ghost-numeral pointer-events-none absolute -top-12 z-0 text-[clamp(5.5rem,13vw,11rem)] transition-[opacity,color,transform] duration-700 ease-out sm:-top-16 ${
        alignRight ? "right-0 sm:right-2" : "left-0 sm:left-2"
      }`}
      style={{
        color: "transparent",
        WebkitTextStrokeColor: isFocused
          ? "var(--biome-accent)"
          : "color-mix(in oklab, var(--biome-ink) 75%, transparent)",
        opacity: isFocused ? 0.48 : 0.11,
        transform: isFocused
          ? `translate3d(${pointerOffset.x.toFixed(1)}px, ${pointerOffset.y.toFixed(1)}px, 0)`
          : "translate3d(0px, 0px, 0)",
      }}
    >
      {label}
    </span>
  );
}

/* ============================================================================
   6. WATERLINE CLIP-PATH WIPE (`/projects/bai-1..7` Detail Page Titles)
   - Reveals text smoothly as if the ocean waterline drops (`once: true`)
   - Generous negative inset on top/bottom guarantees zero Vietnamese accent clipping
   ============================================================================ */
export function WaterlineReveal({
  children,
  className = "",
  as = "h1",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "div";
}) {
  const Comp = as === "h1" ? motion.h1 : as === "h2" ? motion.h2 : motion.div;

  return (
    <MotionConfig reducedMotion="user">
      <Comp
        className={`pt-[0.16em] pb-[0.18em] ${className}`}
        initial={{
          clipPath: "inset(0% 0% 100% 0%)",
          y: 12,
          opacity: 0.01,
        }}
        animate={{
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          opacity: 1,
        }}
        transition={{
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </Comp>
    </MotionConfig>
  );
}

/* ============================================================================
   7. SCROLL-SCRUBBED SENTENCE HIGHLIGHT (`/reflection` Narrative Essays)
   - Splits prose into sentences and illuminates each sentence smoothly along
     the reader's eye-line as they scroll down; supports Editorial Drop Cap
   ============================================================================ */
export function ScrollSentenceHighlight({
  text,
  dropCap = false,
  className = "",
}: {
  text: string;
  dropCap?: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLParagraphElement>(null);
  const sentences = useMemo(() => {
    // Split cleanly by sentence boundaries (preserving Vietnamese punctuation)
    const parts = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
    return parts ? parts.map((s) => s.trim()).filter(Boolean) : [text];
  }, [text]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion()) return;

    const spans = el.querySelectorAll<HTMLSpanElement>(".scroll-sentence-unit");
    if (!spans.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { opacity: 0.3 },
        {
          opacity: 1,
          stagger: 0.18,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            end: "bottom 54%",
            scrub: 0.35,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [sentences]);

  return (
    <p
      ref={wrapRef}
      className={`ocean-body ${dropCap ? "editorial-drop-cap" : ""} ${className}`}
    >
      {sentences.map((sentence, idx) => (
        <span
          key={idx}
          className="scroll-sentence-unit transition-opacity duration-200"
        >
          {sentence}
          {idx < sentences.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

/* ============================================================================
   8. INTERACTIVE POINTER LIGHT SWEEP QUOTE (`/reflection` Closing Quote)
   - Full-width centered Cormorant Garamond Italic with giant faint hairline
     quotation marks & live pointer radial glow sweeping across the letters
   ============================================================================ */
export function InteractiveQuoteSweep({
  quote,
  attribution,
}: {
  quote: string;
  attribution: string;
}) {
  const boxRef = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion() || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      ref={boxRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="relative mt-28 overflow-visible py-12 text-center"
    >
      {/* Oversized translucent hairline decorative quotation mark behind quote */}
      <span
        aria-hidden="true"
        className="font-editorial pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 select-none text-[10rem] leading-none text-white/[0.05] sm:-top-10 sm:text-[14rem]"
      >
        “
      </span>

      {/* Interactive pointer light sweep softly illuminating the quote */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 inset-y-0 rounded-full transition-opacity duration-500"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(255, 224, 166, 0.20) 0%, rgba(126, 214, 227, 0.09) 42%, transparent 72%)`,
        }}
      />

      <blockquote
        className="font-editorial relative z-10 mx-auto max-w-4xl px-2 py-[0.14em] text-[clamp(2.1rem,4.4vw,3.8rem)] italic font-normal leading-[1.22] text-[#f7fbfe]"
        style={
          spot.active
            ? {
                textShadow: "0 0 28px rgba(255, 226, 174, 0.24)",
              }
            : undefined
        }
      >
        <span className="caustic-sheen-text-dark">“{quote}”</span>
      </blockquote>

      <p className="ocean-telemetry relative z-10 mt-6 text-[#b8d4e3]">
        {attribution}
      </p>
    </section>
  );
}

/* ============================================================================
   9. MAGNETIC WAVE WRAPPER (3px–4px gentle cursor pull + 1px SVG wave draw)
   - Used across site links & navigation items; disabled under reduced motion
   ============================================================================ */
export function MagneticWrap({
  children,
  maxPull = 3.5,
  className = "",
}: {
  children: React.ReactNode;
  maxPull?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 22, mass: 0.2 });
  const sy = useSpring(my, { stiffness: 260, damping: 22, mass: 0.2 });

  const handleMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    mx.set(Math.max(-maxPull, Math.min(maxPull, nx * maxPull)));
    my.set(Math.max(-maxPull, Math.min(maxPull, ny * maxPull)));
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ x: sx, y: sy }}
        className={`inline-flex items-center ${className}`}
      >
        {children}
      </motion.span>
    </MotionConfig>
  );
}

/** 1px SVG sine-wave underline that draws smoothly left-to-right on hover */
export function HoverWaveUnderline({
  className = "",
  stroke = "var(--biome-accent)",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`ocean-wave-svg pointer-events-none absolute -bottom-1 left-0 h-[5px] w-full overflow-visible ${className}`}
      fill="none"
    >
      <path
        d="M0 3 Q 12.5 0.5, 25 3 T 50 3 T 75 3 T 100 3"
        stroke={stroke}
        strokeWidth="1"
        strokeLinecap="round"
        className="ocean-wave-path"
      />
    </svg>
  );
}

/* ============================================================================
   10. OCEAN BUOYANCY REVEAL (once: true, GPU-composited entrance choreography)
   - Smooth underwater rise (`translateY(24px -> 0)`, `scale(0.985 -> 1)`, `opacity 0 -> 1`)
   - Fires strictly ONCE via IntersectionObserver; instant under prefers-reduced-motion
   ============================================================================ */
export function OceanReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setRevealed(true);
      return;
    }

    // If already in viewport on mount, reveal immediately without waiting
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setRevealed(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`will-change-[transform,opacity] transition-[transform,opacity] duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
      style={{
        transitionDelay: `${delayMs}ms`,
        opacity: revealed ? 1 : 0,
        transform: revealed
          ? "translate3d(0, 0, 0) scale(1)"
          : "translate3d(0, 24px, 0) scale(0.988)",
      }}
    >
      {children}
    </div>
  );
}
