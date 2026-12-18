"use client";

import React, { useCallback, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useOcean } from "@/context/OceanContext";
import { DEPTH_RAIL_STOPS, STUDENT_PROFILE } from "@/data/portfolio";
import { OceanLink } from "./OceanLink";
import {
  HoverWaveUnderline,
  MagneticWrap,
  SmoothRollingNumber,
} from "@/components/typography/KineticTypography";
import { assetPath } from "@/lib/assets";

const EXHIBITION_NAV = [
  { href: "/", label: "Khởi hành" },
  { href: "/projects", label: "Hải trình" },
  { href: "/reflection", label: "Tổng kết" },
];

/**
 * Zero-Button-Clutter Organic Exhibition Chrome:
 * - Adaptive frosted header veil matches the active biome cleanly (zero black-white flash,
 *   zero stuck orange focus boxes on navigation links)
 * - Right edge: ultra-thin draggable Depth & Hydrostatic Pressure rail (0m -> -3800m, atm)
 */
export function OceanNavigation() {
  const pathname = usePathname();
  const { liveDepthMeters, navigateWithTransition, scrollProgress } = useOcean();
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hoverStopIdx, setHoverStopIdx] = useState<number | null>(null);

  const isProjectDetail =
    pathname.startsWith("/projects/") && pathname !== "/projects";
  const cleanPath = pathname.replace(/\/$/, "") || "/";
  const p = Math.min(1, Math.max(0, scrollProgress));

  // Smooth scroll-interpolated deep-ocean header tint on /projects & /reflection (never flashes light)
  const headerScrollStyle: React.CSSProperties | undefined =
    cleanPath === "/reflection"
      ? {
          backgroundColor: `rgba(${Math.round(8 + p * 8)}, ${Math.round(
            23 + p * 27
          )}, ${Math.round(41 + p * 35)}, 0.84)`,
        }
      : cleanPath === "/projects"
      ? {
          backgroundColor: `rgba(${Math.round(14 - p * 7)}, ${Math.round(
            38 - p * 18
          )}, ${Math.round(62 - p * 26)}, 0.84)`,
        }
      : undefined;

  const safeDepth = Math.max(0, liveDepthMeters);
  const pressureAtm = (1 + safeDepth / 10).toFixed(1);
  const depthRatio = Math.min(1, Math.max(0, safeDepth / 3800));

  const scrubToClientY = useCallback(
    (clientY: number, commitNavigate: boolean) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      const stopIdx = Math.min(
        DEPTH_RAIL_STOPS.length - 1,
        Math.round(ratio * (DEPTH_RAIL_STOPS.length - 1))
      );
      setHoverStopIdx(stopIdx);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 120 && !commitNavigate) {
        window.dispatchEvent(
          new CustomEvent("ocean-scroll-to", { detail: ratio * maxScroll })
        );
      }

      if (commitNavigate) {
        const stop = DEPTH_RAIL_STOPS[stopIdx];
        if (stop && stop.route !== pathname) {
          navigateWithTransition(stop.route);
        }
      }
    },
    [navigateWithTransition, pathname]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    scrubToClientY(e.clientY, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (track) {
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const idx = Math.min(
        DEPTH_RAIL_STOPS.length - 1,
        Math.round(ratio * (DEPTH_RAIL_STOPS.length - 1))
      );
      setHoverStopIdx(idx);
    }
    if (dragging) {
      scrubToClientY(e.clientY, false);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    scrubToClientY(e.clientY, true);
  };

  return (
    <>
      {/* Adaptive Frosted Minimal Top Header — smooth scroll-interpolated dark sync on deep pages */}
      <header
        style={headerScrollStyle}
        className="no-print fixed left-0 right-0 top-0 z-40 border-b border-ocean-border/60 bg-ocean-bg/85 px-3 py-3.5 text-ocean-ink backdrop-blur-md transition-colors duration-700 sm:px-10 sm:py-4"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
          {/* Left slot: Official USSH emblem + flat ← Hải trình on project detail pages, or monogram on main routes */}
          <div className="shrink-0">
            {isProjectDetail ? (
              <div className="flex items-center gap-3">
                <OceanLink
                  href="/"
                  transitionStyle="tide"
                  aria-label="Trang chủ Portfolio USSH"
                  className="inline-flex shrink-0 items-center outline-none focus:outline-none focus-visible:outline-none"
                >
                  <img
                    src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                    alt="Logo USSH – ĐHQGHN"
                    className="h-6 w-6 rounded-full bg-white/90 object-contain p-[1px] shadow-sm transition-transform hover:scale-105"
                  />
                </OceanLink>
                <span aria-hidden="true" className="h-3.5 w-px bg-ocean-border-strong" />
                <MagneticWrap maxPull={3.5}>
                  <OceanLink
                    href="/projects"
                    transitionStyle="submersion"
                    direction="backward"
                    className="group relative inline-flex items-center gap-1.5 whitespace-nowrap pb-1 text-xs tracking-[0.12em] text-ocean-ink-muted outline-none transition-colors hover:text-ocean-ink focus:outline-none focus-visible:outline-none"
                  >
                    <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">
                      ←
                    </span>
                    <span>Hải trình</span>
                    <HoverWaveUnderline />
                  </OceanLink>
                </MagneticWrap>
              </div>
            ) : (
              <OceanLink
                href="/"
                transitionStyle="tide"
                className="group inline-flex items-center gap-2 whitespace-nowrap outline-none focus:outline-none focus-visible:outline-none sm:gap-2.5"
              >
                <img
                  src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                  alt="Logo USSH – ĐHQGHN"
                  className="h-6 w-6 rounded-full bg-white/90 object-contain p-[1px] shadow-sm transition-transform group-hover:scale-105 sm:h-7 sm:w-7"
                />
                <span className="font-mono text-[10px] tracking-[0.14em] text-ocean-ink-muted transition-colors group-hover:text-ocean-ink sm:text-[11px] sm:tracking-[0.2em]">
                  <span className="hidden sm:inline">25031116 · </span>USSH
                </span>
              </OceanLink>
            )}
          </div>

          {/* Right 3-word flat navigation with 1px animated wavy underline (zero orange focus box) */}
          <nav
            aria-label="Điều hướng hải trình"
            className="flex shrink-0 items-center gap-3 sm:gap-9"
          >
            {EXHIBITION_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <MagneticWrap key={item.href} maxPull={3.5}>
                  <OceanLink
                    href={item.href}
                    className={`group relative whitespace-nowrap pb-1 text-xs font-medium tracking-[0.04em] outline-none transition-colors focus:outline-none focus-visible:outline-none sm:text-[13px] sm:tracking-[0.06em] ${
                      active
                        ? "text-ocean-ink"
                        : "text-ocean-ink-muted hover:text-ocean-ink"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <motion.svg
                        layoutId="ocean-nav-wave"
                        viewBox="0 0 64 5"
                        className="absolute -bottom-0.5 left-0 h-[4px] w-full overflow-visible"
                        fill="none"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 260, damping: 28 }}
                      >
                        <path
                          d="M0 2.5 Q 8 0.5, 16 2.5 T 32 2.5 T 48 2.5 T 64 2.5"
                          stroke="var(--biome-accent)"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </motion.svg>
                    ) : (
                      <HoverWaveUnderline />
                    )}
                  </OceanLink>
                </MagneticWrap>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Ultra-Thin Draggable Depth & Pressure Rail (Fixed cleanly on xl+ outer margin) */}
      <aside
        data-depth-hud="true"
        aria-label="Thước đo độ sâu và áp suất kéo trực tiếp"
        className="no-print fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 select-none flex-col items-end gap-2.5 xl:flex"
      >
        <div className="text-right font-mono leading-tight">
          <p className="text-[11px] font-medium tabular-nums text-ocean-ink">
            <SmoothRollingNumber
              value={safeDepth}
              prefix="-"
              suffix="m"
              zeroText="0m"
            />
          </p>
          <p className="text-[9px] tabular-nums text-ocean-ink-muted">
            <SmoothRollingNumber
              value={Number(pressureAtm)}
              decimals={1}
              suffix=" atm"
            />
          </p>
        </div>

        <div
          ref={trackRef}
          role="slider"
          aria-label="Kéo thước đo độ sâu"
          aria-valuemin={0}
          aria-valuemax={3800}
          aria-valuenow={safeDepth}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            if (!dragging) setHoverStopIdx(null);
          }}
          className="relative flex h-52 w-8 cursor-ns-resize items-center justify-end pr-1.5"
        >
          <div className="relative h-full w-px bg-ocean-border-strong">
            <div
              className="absolute left-0 top-0 w-px bg-ocean-accent transition-[height] duration-150"
              style={{ height: `${depthRatio * 100}%` }}
            />
            <span
              className="absolute -left-[3px] h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-ocean-accent shadow-[0_0_8px_var(--biome-accent)] transition-[top] duration-150"
              style={{ top: `${depthRatio * 100}%` }}
            />
            {DEPTH_RAIL_STOPS.map((stop, idx) => {
              const pct = (idx / (DEPTH_RAIL_STOPS.length - 1)) * 100;
              const isHovered = hoverStopIdx === idx;
              return (
                <div
                  key={stop.id}
                  className="pointer-events-none absolute right-0 flex -translate-y-1/2 items-center gap-2"
                  style={{ top: `${pct}%` }}
                >
                  {isHovered && (
                    <span className="whitespace-nowrap rounded bg-ocean-bg/90 px-1.5 py-0.5 font-mono text-[10px] text-ocean-ink backdrop-blur-sm">
                      {stop.label} · {stop.depthMeters === 0 ? "0m" : `-${stop.depthMeters}m`}
                    </span>
                  )}
                  <span
                    className={`block h-px transition-all ${
                      isHovered
                        ? "w-3 bg-ocean-accent"
                        : "w-1.5 bg-ocean-ink-muted/45"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <span className="font-mono text-[9px] tracking-widest text-ocean-ink-muted">
          -3800m
        </span>
      </aside>
    </>
  );
}
