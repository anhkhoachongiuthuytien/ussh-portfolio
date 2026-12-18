"use client";

import React, { useCallback, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useOcean } from "@/context/OceanContext";
import { DEPTH_RAIL_STOPS, STUDENT_PROFILE } from "@/data/portfolio";
import { OceanLink } from "./OceanLink";
import {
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
 * Editorial Exhibition Chrome:
 * - Floating frosted-glass top navigation bridge (Swiss-editorial proportions, sliding pill,
 *   centered quiet depth coordinate & hairline scroll progress)
 * - Right edge: ultra-thin draggable Depth & Hydrostatic Pressure rail (0m -> -3800m, atm)
 */
export function OceanNavigation() {
  const pathname = usePathname();
  const {
    activeVisualBiome,
    liveDepthMeters,
    navigateWithTransition,
    scrollProgress,
  } = useOcean();
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hoverStopIdx, setHoverStopIdx] = useState<number | null>(null);

  const isProjectDetail =
    pathname.startsWith("/projects/") && pathname !== "/projects";
  const cleanPath = pathname.replace(/\/$/, "") || "/";
  const isLightSurface = cleanPath === "/";
  const p = Math.min(1, Math.max(0, scrollProgress));

  // Smooth scroll-interpolated floating glass surface (light sea-glass on `/`, deep dark ocean on all other pages)
  const pillStyle: React.CSSProperties = isLightSurface
    ? {
        backgroundColor: "rgba(246, 250, 249, 0.78)",
        borderColor: "rgba(19, 78, 111, 0.14)",
        boxShadow:
          "0 14px 36px -22px rgba(10, 31, 46, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.75)",
      }
    : cleanPath === "/reflection"
      ? {
          backgroundColor: `rgba(${Math.round(8 + p * 8)}, ${Math.round(
            23 + p * 25
          )}, ${Math.round(41 + p * 32)}, 0.76)`,
          borderColor: "rgba(232, 244, 250, 0.14)",
          boxShadow:
            "0 18px 44px -22px rgba(2, 8, 16, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        }
      : {
          backgroundColor:
            cleanPath === "/projects"
              ? `rgba(${Math.round(11 - p * 5)}, ${Math.round(
                  31 - p * 14
                )}, ${Math.round(52 - p * 20)}, 0.78)`
              : "rgba(8, 25, 38, 0.78)",
          borderColor: "rgba(232, 244, 250, 0.14)",
          boxShadow:
            "0 18px 44px -22px rgba(2, 8, 16, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        };

  const safeDepth = Math.max(0, liveDepthMeters);
  const pressureAtm = (1 + safeDepth / 10).toFixed(1);
  const depthRatio = Math.min(1, Math.max(0, safeDepth / 3800));

  const scrubToClientY = useCallback(
    (clientY: number, commitNavigate: boolean) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientY - rect.top) / rect.height)
      );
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
      const ratio = Math.min(
        1,
        Math.max(0, (e.clientY - rect.top) / rect.height)
      );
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
      {/* Floating Editorial Frosted-Glass Navigation Bridge */}
      <header className="no-print pointer-events-none fixed left-0 right-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          style={pillStyle}
          className="pointer-events-auto relative mx-auto flex max-w-5xl items-center justify-between gap-2 overflow-hidden rounded-full border px-3 py-2 text-ocean-ink backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-700 sm:px-5 sm:py-2.5"
        >
          {/* Left Wing: Official USSH Seal + Editorial Signature (or ← Hải trình on detail pages) */}
          <div className="flex shrink-0 items-center gap-2.5">
            {isProjectDetail ? (
              <>
                <OceanLink
                  href="/"
                  transitionStyle="tide"
                  aria-label="Trang chủ Portfolio USSH"
                  className="inline-flex shrink-0 items-center rounded-full ring-1 ring-ocean-border-strong/70 transition-transform duration-300 hover:scale-105"
                >
                  <img
                    src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                    alt="Logo USSH – ĐHQGHN"
                    className="h-6 w-6 rounded-full bg-white/95 object-contain p-[1px] sm:h-7 sm:w-7"
                  />
                </OceanLink>
                <span
                  aria-hidden="true"
                  className="h-3.5 w-px bg-ocean-border-strong/70"
                />
                <MagneticWrap maxPull={2.5}>
                  <OceanLink
                    href="/projects"
                    transitionStyle="submersion"
                    direction="backward"
                    className="group inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium tracking-[0.04em] text-ocean-ink-muted transition-colors hover:text-ocean-ink sm:text-[13px]"
                  >
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:-translate-x-1"
                    >
                      ←
                    </span>
                    <span>Hải trình</span>
                  </OceanLink>
                </MagneticWrap>
              </>
            ) : (
              <OceanLink
                href="/"
                transitionStyle="tide"
                className="group inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span className="inline-flex shrink-0 items-center rounded-full ring-1 ring-ocean-border-strong/70 transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                    alt="Logo USSH – ĐHQGHN"
                    className="h-6 w-6 rounded-full bg-white/95 object-contain p-[1px] sm:h-7 sm:w-7"
                  />
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="font-editorial hidden text-[17px] italic leading-none text-ocean-ink md:inline">
                    {STUDENT_PROFILE.fullName}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-ocean-ink-muted transition-colors group-hover:text-ocean-ink sm:text-[10.5px]">
                    <span className="hidden sm:inline">25031116 · </span>USSH
                  </span>
                </span>
              </OceanLink>
            )}
          </div>

          {/* Center Quiet Depth Coordinate (Desktop lg+, fills center void cleanly without neon) */}
          <div
            aria-hidden="true"
            className="hidden items-center gap-2.5 font-mono text-[10px] tracking-[0.15em] text-ocean-ink-muted lg:flex"
          >
            <span className="tabular-nums text-ocean-accent">
              <SmoothRollingNumber
                value={safeDepth}
                prefix="-"
                suffix="m"
                zeroText="0m"
              />
            </span>
            <span className="opacity-35">/</span>
            <span className="max-w-[175px] truncate uppercase">
              {activeVisualBiome.zoneTitle}
            </span>
          </div>

          {/* Right Wing: 3-Item Segmented Editorial Navigation with Sliding Frosted Pill */}
          <nav
            aria-label="Điều hướng hải trình"
            className="flex shrink-0 items-center gap-0.5 sm:gap-1"
          >
            {EXHIBITION_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <MagneticWrap key={item.href} maxPull={2.5}>
                  <OceanLink
                    href={item.href}
                    className={`relative whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium tracking-[0.03em] transition-colors duration-300 sm:px-3.5 sm:py-1.5 sm:text-[12.5px] ${
                      active
                        ? "text-ocean-ink"
                        : "text-ocean-ink-muted hover:text-ocean-ink"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ocean-nav-pill"
                        aria-hidden="true"
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 30,
                        }}
                        className={`absolute inset-0 rounded-full border ${
                          isLightSurface
                            ? "border-[#134e6f]/18 bg-[#134e6f]/[0.08]"
                            : "border-white/16 bg-white/[0.10]"
                        }`}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </OceanLink>
                </MagneticWrap>
              );
            })}
          </nav>

          {/* Subtle 1px Bottom Scroll Progress Hairline integrated into capsule rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-6 right-6 h-[1.5px] overflow-hidden"
          >
            <div
              className="h-full origin-left transition-transform duration-150 ease-out"
              style={{
                transform: `scaleX(${Math.max(0.02, p)})`,
                backgroundColor: "var(--biome-accent)",
                opacity: isLightSurface ? 0.55 : 0.72,
              }}
            />
          </div>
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
                      {stop.label} ·{" "}
                      {stop.depthMeters === 0 ? "0m" : `-${stop.depthMeters}m`}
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
