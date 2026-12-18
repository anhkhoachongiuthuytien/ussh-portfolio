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
import { BlurRevealText } from "@/components/motion/OceanPrimitives";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";

/**
 * Page 10 (`/reflection`): Hành Trình Trồi Lên Mặt Biển (-3800m -> 0m)
 * - Strictly unified deep-ocean dark palette (WCAG >= 7:1 light ink at EVERY scroll position)
 * - ZERO white/cream background flips!
 * - Conveys "surfacing toward sunlight" via smooth overhead volumetric god-rays &
 *   warm golden-cerulean halo shining downward into deep marine blue water.
 */
export function ReflectionClient() {
  const { scrollProgress, liveDepthMeters } = useOcean();
  const [haloHovered, setHaloHovered] = useState(false);

  const p = Math.min(1, Math.max(0, scrollProgress));
  // Smooth volumetric overhead sunbeam intensity (0.04 at -3800m -> 0.42 near 0m, never washing text out)
  const sunRayOpacity = 0.05 + p * 0.37;
  // Subtle deep-water hue shift from abyssal indigo to luminous deep cerulean (always dark!)
  const deepWaterShift = p * 0.55;

  return (
    <div className="relative min-h-screen">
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
            "radial-gradient(ellipse 72% 48% at 50% -6%, rgba(255, 224, 162, 0.52) 0%, rgba(114, 212, 226, 0.24) 36%, rgba(20, 74, 108, 0.08) 64%, transparent 100%)",
          opacity: sunRayOpacity,
          mixBlendMode: "screen",
        }}
      />

      <div className="relative z-20 mx-auto max-w-4xl px-6 pb-24 pt-28 text-[#eef6fa] sm:px-10 sm:pt-36">
        {/* Opening Depth Ascension Header */}
        <header>
          <p className="font-mono text-xs tracking-[0.24em] text-[#e5ba78]">
            {liveDepthMeters === 0 ? "0M" : `-${liveDepthMeters}M`} · HÀNH TRÌNH TRỒI LÊN MẶT BIỂN (-3800M → 0M)
          </p>

          <h1 className="font-editorial mt-4 text-4xl font-normal leading-[1.08] text-[#f5fafc] sm:text-6xl lg:text-[4.25rem]">
            Tổng kết &amp; Tự đánh giá Hành trình Học tập
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#c6dce8] sm:text-base">
            Càng cuộn xuống phía dưới, bạn càng rời rãnh sâu -3800m để tiến về
            cửa sổ ánh nắng mặt biển 0m — nơi tư duy Nhân học hòa quyện cùng
            năng lực công nghệ số và trí tuệ nhân tạo có trách nhiệm.
          </p>
        </header>

        {/* Continuous Borderless Editorial Essay (ZERO cards) */}
        <div className="mt-20 space-y-20">
          {REFLECTION_SECTIONS.map((sec, idx) => (
            <article key={sec.id} className="space-y-4">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#7ed6e3]">
                0{idx + 1} · {sec.depthTag}
              </p>

              <h2 className="font-editorial text-3xl font-medium leading-snug text-[#f4f9fc] sm:text-4xl">
                {sec.title}
              </h2>

              <p className="max-w-[66ch] text-base leading-[1.92] text-[#d6e7f1] sm:text-[17px]">
                {sec.body}
              </p>

              {idx === 1 && (
                <div className="py-8">
                  <CurtainsWaveImage
                    src={BIOMES.ascent.imagePath}
                    alt="Ánh bình minh xuyên mặt biển từ dưới nước nhìn lên"
                    topHex="#ffe8c2"
                    bottomHex="#174c63"
                    accentHex="#e0a96d"
                    className="aspect-[16/9] w-full"
                  />
                </div>
              )}

              {idx < REFLECTION_SECTIONS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="mt-12 h-px w-full bg-white/15"
                />
              )}
            </article>
          ))}
        </div>

        {/* Quiet 7-Depth Synthesis Index (flat links, crisp high contrast) */}
        <section className="mt-24 border-t border-white/20 pt-12">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#e5ba78]">
            BẢY DẤU MỐC ĐỘ SÂU ĐÃ ĐI QUA
          </p>
          <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {PROJECTS.map((project) => (
              <OceanLink
                key={project.slug}
                href={project.route}
                transitionStyle="current"
                className="group flex items-baseline justify-between gap-4 border-b border-white/15 pb-2.5 text-sm text-[#e8f4fa] transition-colors hover:border-[#7ed6e3]/50 hover:text-white"
              >
                <span className="font-medium">{project.shortTitle}</span>
                <span className="font-mono text-xs text-[#9ec7d8]">
                  {project.depthLabel}
                </span>
              </OceanLink>
            ))}
          </div>
        </section>

        {/* Closing Large-Scale Editorial Motto */}
        <section className="mt-28 text-center">
          <blockquote className="font-editorial mx-auto max-w-3xl text-3xl italic font-normal leading-snug text-[#f7fbfe] sm:text-5xl">
            <BlurRevealText
              text={`“${STUDENT_PROFILE.motto}”`}
              delayMs={55}
              className="justify-center"
            />
          </blockquote>
          <p className="font-mono mt-4 text-xs text-[#b7d3e2]">
            {STUDENT_PROFILE.fullName} · {STUDENT_PROFILE.major} ({STUDENT_PROFILE.className}) ·{" "}
            {STUDENT_PROFILE.universityShort}
          </p>
        </section>

        {/* Single Gesture Finale Touchpoint (Flat borderless text + sunlit ripple halo -> Home) */}
        <div className="mt-24 flex flex-col items-center justify-center py-10 text-center">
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

            <OceanLink
              href="/"
              transitionStyle="tide"
              onMouseEnter={() => setHaloHovered(true)}
              onMouseLeave={() => setHaloHovered(false)}
              className="relative z-10 inline-flex items-baseline gap-3 tracking-wide text-[#f7fbfe] transition-transform duration-500 hover:scale-[1.03]"
            >
              <span className="font-editorial text-3xl italic sm:text-5xl">
                Trồi lên mặt biển
              </span>
              <span className="font-mono text-xl font-medium tracking-wider text-[#e5ba78] sm:text-2xl">
                · 0m
              </span>
            </OceanLink>
          </div>
        </div>
      </div>
    </div>
  );
}
