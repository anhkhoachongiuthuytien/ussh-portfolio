"use client";

import React, { useState } from "react";
import { BIOMES, PROJECTS } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";

const STATION_COORDS = [
  { x: 95, y: 56 },
  { x: 225, y: 78 },
  { x: 370, y: 112 },
  { x: 520, y: 146 },
  { x: 670, y: 184 },
  { x: 815, y: 222 },
  { x: 935, y: 252 },
] as const;

/**
 * Interactive Bathymetric Ocean Dive Cross-Section (0m -> -3800m) for Home (`/`)
 * Replaces the redundant static surface photo with a museum-grade oceanographic profile
 * connecting the student's profile directly to all 7 depth-based portfolio lessons.
 */
export function OceanDiveProfile() {
  const { navigateWithTransition } = useOcean();
  const [activeIdx, setActiveIdx] = useState(0);

  const activeProject = PROJECTS[activeIdx] ?? PROJECTS[0];
  const activeBiome = BIOMES[activeProject.biomeId];
  const activePt = STATION_COORDS[activeIdx] ?? STATION_COORDS[0];
  const pressureAtm = (1 + activeProject.depthMeters / 10).toFixed(1);

  const handleSvgMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 1000;
    let nearest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < STATION_COORDS.length; i++) {
      const d = Math.abs(STATION_COORDS[i].x - viewX);
      if (d < bestDist) {
        bestDist = d;
        nearest = i;
      }
    }
    setActiveIdx(nearest);
  };

  return (
    <div className="relative overflow-hidden rounded-sm border border-ocean-border-strong/70 bg-white/55 p-5 shadow-[0_28px_68px_-40px_rgba(10,31,46,0.34)] backdrop-blur-md sm:p-8">
      {/* Subtle sunlit water-depth gradient wash inside glass chart */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(216, 236, 235, 0.34) 0%, rgba(182, 220, 224, 0.24) 42%, rgba(19, 78, 111, 0.14) 100%)",
        }}
      />

      {/* Top Oceanographic Instrument Readout */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-3 border-b border-ocean-border pb-4">
        <div>
          <p className="ocean-telemetry text-[10px] text-ocean-accent">
            MẶT CẮT HẢI ĐỒ ĐỘ SÂU · 0M → -3800M (RÊ CHUỘT HOẶC CHẠM ĐỂ LẶN THẲNG)
          </p>
          <p className="font-editorial mt-1.5 text-2xl font-normal leading-[1.2] text-ocean-ink sm:text-[2rem]">
            <span className="italic">0{activeProject.order}.</span>{" "}
            <span className="font-medium">{activeProject.title}</span>
          </p>
        </div>

        <div className="text-left font-mono sm:text-right">
          <p
            className="text-sm font-semibold tabular-nums"
            style={{ color: "#134e6f" }}
          >
            {activeProject.depthLabel} · {pressureAtm} atm
          </p>
          <p className="mt-0.5 text-[10.5px] tracking-[0.12em] text-ocean-ink-muted">
            {activeProject.zoneName} · {activeProject.species}
          </p>
        </div>
      </div>

      {/* Interactive SVG Bathymetric Cross-Section */}
      <div className="relative z-10 mt-5">
        <svg
          viewBox="0 0 1000 285"
          onPointerMove={handleSvgMove}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Mặt cắt hải đồ độ sâu 7 bài tập từ -80m đến -3800m"
        >
          <defs>
            <linearGradient id="homeShelfFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#134e6f" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#0f3b57" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#0a2438" stopOpacity="0.42" />
            </linearGradient>
            <linearGradient id="homeCurveStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c86446" />
              <stop offset="45%" stopColor="#134e6f" />
              <stop offset="100%" stopColor="#0a2438" />
            </linearGradient>
          </defs>

          {/* Horizontal bathymetric depth strata reference lines */}
          {[
            { y: 26, label: "0m · MẶT BIỂN" },
            { y: 112, label: "-450m · CHẠNG VẠNG" },
            { y: 184, label: "-1200m · VƯỜN SỨA" },
            { y: 252, label: "-3800m · ĐÁY RÃNH" },
          ].map((band) => (
            <g key={band.label}>
              <line
                x1="0"
                y1={band.y}
                x2="1000"
                y2={band.y}
                stroke="rgba(19, 78, 111, 0.14)"
                strokeDasharray="3 6"
                strokeWidth="1"
              />
              <text
                x="6"
                y={band.y - 6}
                className="fill-[#134e6f]/65 font-mono text-[9.5px] tracking-[0.14em]"
              >
                {band.label}
              </text>
            </g>
          ))}

          {/* Sloping ocean seabed terrain fill */}
          <path
            d="M 0 38 C 65 44, 150 64, 225 78 C 300 94, 440 128, 520 146 C 600 165, 745 204, 815 222 C 875 238, 920 248, 1000 260 L 1000 285 L 0 285 Z"
            fill="url(#homeShelfFill)"
          />

          {/* Main descent trajectory line through all 7 stations */}
          <path
            d="M 0 38 C 65 44, 150 64, 225 78 C 300 94, 440 128, 520 146 C 600 165, 745 204, 815 222 C 875 238, 920 248, 1000 260"
            fill="none"
            stroke="url(#homeCurveStroke)"
            strokeWidth="1.8"
          />

          {/* Active vertical sonar scan hairline */}
          <line
            x1={activePt.x}
            y1="14"
            x2={activePt.x}
            y2="278"
            stroke={activeBiome.threeColors.accent}
            strokeWidth="1.25"
            strokeDasharray="3 4"
            className="transition-all duration-300"
          />

          {/* 7 Interactive Depth Station Nodes */}
          {PROJECTS.map((proj, idx) => {
            const pt = STATION_COORDS[idx];
            const isActive = idx === activeIdx;
            const accent = BIOMES[proj.biomeId].threeColors.accent;

            return (
              <g
                key={proj.slug}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() =>
                  navigateWithTransition(proj.route, { style: "submersion" })
                }
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 18 : 11}
                  fill={isActive ? `${accent}2e` : "transparent"}
                  className="transition-all duration-300"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.8}
                  fill={isActive ? accent : "#134e6f"}
                  stroke="#f2f7f6"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text
                  x={pt.x}
                  y={pt.y - 14}
                  textAnchor="middle"
                  className={`font-mono text-[10.5px] tabular-nums transition-all ${
                    isActive
                      ? "fill-[#0a2234] font-semibold"
                      : "fill-[#134e6f]/75"
                  }`}
                >
                  {proj.depthLabel}
                </text>
                <text
                  x={pt.x}
                  y={pt.y + 20}
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] tracking-[0.1em] ${
                    isActive ? "fill-[#c86446] font-semibold" : "fill-[#134e6f]/65"
                  }`}
                >
                  BÀI {proj.order}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Live Preview Caption */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ocean-border pt-3.5 text-xs text-ocean-ink-muted">
        <p className="max-w-2xl leading-relaxed">{activeProject.subtitle}</p>
        <button
          type="button"
          onClick={() =>
            navigateWithTransition(activeProject.route, { style: "submersion" })
          }
          className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ocean-accent transition-colors hover:text-ocean-ink"
        >
          Lặn vào Bài {activeProject.order} →
        </button>
      </div>
    </div>
  );
}
