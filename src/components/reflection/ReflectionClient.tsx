"use client";

import React, { useState } from "react";
import {
  BIOMES,
  PROJECTS,
  REFLECTION_SECTIONS,
  STUDENT_PROFILE,
} from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import {
  HoverWaveUnderline,
  InteractiveQuoteSweep,
  MagneticWrap,
  ScrollSentenceHighlight,
  WaterlineReveal,
} from "@/components/typography/KineticTypography";

/**
 * Page 10 (`/reflection`): Hành Trình Trồi Lên Mặt Biển (-3800m -> 0m)
 * - Strictly unified deep-ocean dark palette (WCAG >= 7:1 light ink at EVERY scroll position)
 * - Editorial Drop Cap on opening essay + Scroll-Scrubbed Sentence Highlighting
 * - Centered Serif Italic Quote with oversized hairline quotation mark & Interactive Pointer Light Sweep
 * - 7-Depth Index with Kinetic Hover Shift (+8px glide, accent numeral illumination, sibling dimming)
 */
const REFLECTION_MARGINALIA = [
  { tag: "BÀI 1 → BÀI 7", meta: "A/P/M/C/T · 25 ĐIỂM" },
  { tag: "NHÂN HỌC · K70-NH", meta: "SA PA · QUẢNG NGÃI" },
  { tag: "LIÊM CHÍNH SỐ", meta: "7 NGUYÊN TẮC AI" },
  { tag: "HƯỚNG TỚI 0M", meta: "MSV 25031116 · USSH" },
] as const;

export function ReflectionClient() {
  const { scrollProgress, liveDepthMeters } = useOcean();
  const [haloHovered, setHaloHovered] = useState(false);
  const [hoveredMilestone, setHoveredMilestone] = useState<string | null>(null);

  const p = Math.min(1, Math.max(0, scrollProgress));
  const sunRayOpacity = 0.05 + p * 0.37;
  const deepWaterShift = p * 0.55;

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Subtle deep-abyss -> deep-cerulean underwater tone shift (always dark, never white/cream) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(16, 62, 92, 0.72) 0%, rgba(10, 38, 62, 0.52) 48%, rgba(7, 24, 42, 0.35) 100%)",
          opacity: deepWaterShift,
        }}
      />

      {/* Overhead Volumetric Sunbeams & Snell Halo shining softly from top edge onto dark water */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[2] h-[72vh]"
        style={{
          background:
            "radial-gradient(ellipse 68% 46% at 50% -8%, rgba(255, 224, 162, 0.48) 0%, rgba(114, 212, 226, 0.22) 34%, rgba(20, 74, 108, 0.08) 62%, transparent 100%)",
          opacity: sunRayOpacity,
          mixBlendMode: "screen",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[2] h-[68vh]"
        style={{
          background:
            "repeating-conic-gradient(from 156deg at 50% -18%, rgba(255, 232, 184, 0.22) 0deg 4deg, transparent 4deg 11deg, rgba(126, 214, 227, 0.16) 11deg 15deg, transparent 15deg 23deg)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.38) 54%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.38) 54%, transparent 100%)",
          opacity: 0.06 + p * 0.44,
          mixBlendMode: "screen",
        }}
      />

      <div className="relative z-20 mx-auto max-w-5xl px-6 pb-24 pt-28 text-[#eef6fa] sm:px-10 sm:pt-36">
        {/* Opening Depth Ascension Header */}
        <header>
          <p className="ocean-telemetry text-[#e5ba78]">
            {liveDepthMeters === 0 ? "0M" : `-${liveDepthMeters}M`} · HÀNH TRÌNH TRỒI LÊN MẶT BIỂN (-3800M → 0M)
          </p>

          <WaterlineReveal
            as="h1"
            className="font-editorial mt-4 text-[clamp(2.5rem,5.8vw,4.35rem)] font-normal leading-[1.2] text-[#f5fafc]"
          >
            <span className="italic">Tổng kết</span> &amp; Tự đánh giá Hành trình Học tập
          </WaterlineReveal>

          <p className="ocean-body mt-5 text-[#c6dce8]">
            Càng cuộn xuống phía dưới, bạn càng rời rãnh sâu -3800m để tiến về
            cửa sổ ánh nắng mặt biển 0m — nơi tư duy Nhân học hòa quyện cùng
            năng lực công nghệ số và trí tuệ nhân tạo có trách nhiệm.
          </p>
        </header>

        {/* Continuous Borderless Editorial Essay (JetBrains Mono Marginalia + Drop Cap + Scroll-Scrubbed Highlight) */}
        <div className="mt-20 space-y-20">
          {REFLECTION_SECTIONS.map((sec, idx) => {
            const words = sec.title.split(" ");
            const lead = words.slice(0, 3).join(" ");
            const rest = words.slice(3).join(" ");
            const margin = REFLECTION_MARGINALIA[idx];

            return (
              <article key={sec.id} className="space-y-4">
                <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                  {/* Left JetBrains Mono Marginalia Column */}
                  <aside
                    aria-label={`Chú thích rìa mục 0${idx + 1}`}
                    className="space-y-1.5 border-l border-white/18 pl-3.5 lg:col-span-3 lg:border-l-0 lg:border-t lg:border-white/15 lg:pl-0 lg:pt-3"
                  >
                    <p className="ocean-telemetry text-[#7ed6e3]">
                      0{idx + 1} / 04 · {sec.depthTag}
                    </p>
                    {margin && (
                      <>
                        <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#e5ba78]">
                          {margin.tag}
                        </p>
                        <p className="font-mono text-[10px] tracking-[0.14em] text-[#9ec7d8]/80">
                          {margin.meta}
                        </p>
                      </>
                    )}
                  </aside>

                  {/* Right Primary Reading Corridor (58ch-64ch) */}
                  <div className="space-y-4 lg:col-span-9">
                    <h2 className="font-editorial text-3xl font-normal leading-[1.22] text-[#f4f9fc] sm:text-[2.5rem]">
                      <span className="italic">{lead}</span>
                      {rest ? (
                        <>
                          {" "}
                          <span className="font-medium">{rest}</span>
                        </>
                      ) : null}
                    </h2>

                    <ScrollSentenceHighlight
                      text={sec.body}
                      dropCap={idx === 0}
                      className="text-[#d8eaf4]"
                    />
                  </div>
                </div>

                {idx === 1 && (
                  <div className="py-10 sm:-mx-4 lg:-mx-12">
                    <CurtainsWaveImage
                      src={BIOMES.ascent.imagePath}
                      alt="Ánh bình minh xuyên mặt biển từ dưới nước nhìn lên"
                      topHex="#ffe8c2"
                      bottomHex="#174c63"
                      accentHex="#e0a96d"
                      className="aspect-[16/9] w-full rounded-sm shadow-[0_32px_80px_-40px_rgba(2,10,18,0.88)] sm:aspect-[21/10]"
                    />
                    <p className="ocean-telemetry mt-3 px-1 text-[10.5px] text-[#9ec7d8]">
                      CỬA SỔ SNELL · ÁNH NẮNG MẶT BIỂN NHÌN TỪ DƯỚI ĐỘ SÂU
                    </p>
                  </div>
                )}

                {idx < REFLECTION_SECTIONS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="mt-12 h-px w-full bg-white/15"
                  />
                )}
              </article>
            );
          })}
        </div>

        {/* 7-Depth Synthesis Index with Biome-Specific Accent Illumination & Kinetic Hover Shift */}
        <section className="mt-24 border-t border-white/20 pt-12">
          <p className="ocean-telemetry text-[#e5ba78]">
            BẢY DẤU MỐC ĐỘ SÂU ĐÃ ĐI QUA
          </p>
          <div className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {PROJECTS.map((project) => {
              const isActive = hoveredMilestone === project.slug;
              const isDimmed = hoveredMilestone !== null && !isActive;
              const biomeAccent = BIOMES[project.biomeId].threeColors.accent;

              return (
                <OceanLink
                  key={project.slug}
                  href={project.route}
                  transitionStyle="current"
                  onMouseEnter={() => setHoveredMilestone(project.slug)}
                  onMouseLeave={() => setHoveredMilestone(null)}
                  onFocus={() => setHoveredMilestone(project.slug)}
                  onBlur={() => setHoveredMilestone(null)}
                  className={`group flex items-baseline justify-between gap-4 border-b py-3.5 text-[15px] transition-all duration-300 ease-out ${
                    isActive
                      ? "translate-x-2 text-white"
                      : isDimmed
                        ? "border-white/12 text-[#d8eaf4] opacity-45"
                        : "border-white/15 text-[#e8f4fa]"
                  }`}
                  style={
                    isActive
                      ? {
                          borderBottomColor: biomeAccent,
                          background: `linear-gradient(90deg, ${biomeAccent}18 0%, transparent 85%)`,
                        }
                      : undefined
                  }
                >
                  <span className="flex items-baseline gap-2.5 font-medium leading-snug">
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: biomeAccent,
                        boxShadow: isActive ? `0 0 10px ${biomeAccent}` : "none",
                        opacity: isActive ? 1 : 0.55,
                      }}
                    />
                    <span className="font-mono text-[11px] tabular-nums text-[#8ab4c8]">
                      0{project.order}
                    </span>
                    <span>{project.shortTitle}</span>
                  </span>
                  <span
                    className="font-mono shrink-0 text-xs tabular-nums transition-colors duration-300"
                    style={{
                      color: isActive ? biomeAccent : "#9ec7d8",
                      fontWeight: isActive ? 600 : 400,
                    }}
                  >
                    {project.depthLabel}
                  </span>
                </OceanLink>
              );
            })}
          </div>
        </section>

        {/* Closing Full-Width Centered Serif Italic Quote + Interactive Pointer Light Sweep */}
        <InteractiveQuoteSweep
          quote={STUDENT_PROFILE.motto}
          attribution={`${STUDENT_PROFILE.fullName} · ${STUDENT_PROFILE.major} (${STUDENT_PROFILE.className}) · ${STUDENT_PROFILE.universityShort}`}
        />

        {/* Single Gesture Finale Touchpoint (Magnetic + 1px SVG Wave -> Home) */}
        <div className="mt-16 flex flex-col items-center justify-center py-10 text-center">
          <div className="relative inline-flex items-center justify-center">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-12 rounded-full transition-all duration-700 ${
                haloHovered ? "scale-110 opacity-100" : "scale-75 opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(circle, rgba(235,186,118,0.34) 0%, rgba(107,195,207,0.18) 45%, transparent 72%)",
              }}
            />

            <MagneticWrap maxPull={4}>
              <OceanLink
                href="/"
                transitionStyle="tide"
                onMouseEnter={() => setHaloHovered(true)}
                onMouseLeave={() => setHaloHovered(false)}
                className="group relative z-10 inline-flex items-baseline gap-3 pb-2 tracking-wide text-[#f7fbfe] transition-transform duration-500"
              >
                <span className="font-editorial text-3xl italic leading-[1.2] sm:text-5xl">
                  Trồi lên mặt biển
                </span>
                <span className="font-mono text-xl font-medium tabular-nums tracking-wider text-[#e5ba78] sm:text-2xl">
                  · 0m
                </span>
                <HoverWaveUnderline stroke="#e5ba78" />
              </OceanLink>
            </MagneticWrap>
          </div>
        </div>
      </div>
    </div>
  );
}
