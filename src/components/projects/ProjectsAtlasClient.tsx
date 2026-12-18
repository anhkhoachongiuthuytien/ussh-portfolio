"use client";

import React, { useState } from "react";
import { BIOMES, PROJECTS } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";

/**
 * Page 2 (`/projects`): Trạm Lặn Hải Lưu (-50m -> -200m)
 * - ZERO 3-column grid, ZERO filter buttons, ZERO "Xem chi tiết" buttons
 * - 7 specimen portals staggered organically along a sweeping curved ocean stream (-80m -> -3800m)
 * - Hovering any specimen morphs the ENTIRE page's ambient OKLCH color to that biome
 *   and gently dims the remaining 6 specimens for exhibition depth
 * - Clicking directly on any specimen triggers Portal Liquid Expansion into `/projects/bai-X`
 */
export function ProjectsAtlasClient() {
  const { setAmbientBiomeId } = useOcean();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const handleSpecimenEnter = (slug: string, biomeId: typeof PROJECTS[number]["biomeId"]) => {
    setHoveredSlug(slug);
    setAmbientBiomeId(biomeId);
  };

  const handleSpecimenLeave = () => {
    setHoveredSlug(null);
    setAmbientBiomeId(null);
  };

  return (
    <div className="relative z-20 mx-auto max-w-6xl px-6 pb-24 pt-32 sm:px-10 sm:pt-36">
      {/* Editorial Opening Header (No box, no filter bar) */}
      <header className="max-w-3xl">
        <p className="font-mono text-xs tracking-[0.24em] text-ocean-accent">
          -50M → -200M · TRẠM LẶN HẢI LƯU
        </p>
        <h1 className="font-editorial mt-4 text-5xl font-normal leading-[1.06] text-ocean-ink sm:text-6xl lg:text-7xl">
          Hải trình 7 tầng độ sâu
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-ocean-ink-muted sm:text-base">
          Bảy bài tập học phần sắp dọc theo đường cong hải lưu từ rạn san hô
          nông (-80m) xuống miệng phun thủy nhiệt (-3800m). Rê chuột để cảm nhận
          sắc nước từng tầng biển; chạm thẳng vào mẫu vật để mở nguyên bản tài
          liệu.
        </p>
      </header>

      {/* Curved Oceanic Stream Map with 7 Staggered Borderless Specimens */}
      <div className="relative mt-20">
        {/* Sweeping Curved Current Axis SVG running behind the 7 specimens (Desktop) */}
        <svg
          viewBox="0 0 1000 2600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden h-full w-full max-w-5xl -translate-x-1/2 opacity-30 lg:block"
          fill="none"
        >
          <path
            d="M 500 20 C 760 220, 220 520, 520 760 C 800 1000, 200 1320, 500 1580 C 790 1840, 240 2140, 500 2560"
            stroke="var(--biome-accent)"
            strokeWidth="1.2"
            strokeDasharray="4 8"
          />
        </svg>

        <ol className="relative space-y-24 sm:space-y-32">
          {PROJECTS.map((project, idx) => {
            const isRight = idx % 2 === 1;
            const pBiome = BIOMES[project.biomeId];
            const isFocused = hoveredSlug === project.slug;
            const isDimmed = hoveredSlug !== null && !isFocused;

            return (
              <li
                key={project.slug}
                className={`relative flex flex-col transition-opacity duration-500 ${
                  isRight ? "lg:items-end" : "lg:items-start"
                } ${isDimmed ? "opacity-60" : "opacity-100"}`}
              >
                <OceanLink
                  href={project.route}
                  transitionStyle="portal"
                  capturePortal
                  portalImagePath={project.imagePath}
                  onMouseEnter={() =>
                    handleSpecimenEnter(project.slug, project.biomeId)
                  }
                  onMouseLeave={handleSpecimenLeave}
                  onFocus={() =>
                    handleSpecimenEnter(project.slug, project.biomeId)
                  }
                  onBlur={handleSpecimenLeave}
                  className="group relative block w-full max-w-3xl cursor-pointer"
                >
                  {/* Subtle Watermark Depth Typography cleanly anchored behind image corner (never collides with eyebrow text) */}
                  <span
                    aria-hidden="true"
                    className={`font-editorial pointer-events-none absolute -top-10 z-0 select-none text-[4.4rem] leading-none text-ocean-ink/[0.06] transition-all duration-700 group-hover:text-ocean-accent/20 sm:-top-14 sm:text-[6.2rem] ${
                      isRight ? "right-2" : "left-2"
                    }`}
                  >
                    {project.depthLabel}
                  </span>

                  <div className="relative z-10 grid gap-6 sm:grid-cols-12 sm:items-center sm:gap-8">
                    {/* Borderless Wave-Distorted Biome Photograph (Curtains.js + liquid-ripple) */}
                    <div
                      className={`sm:col-span-7 ${
                        isRight ? "sm:order-2" : "sm:order-1"
                      }`}
                    >
                      <CurtainsWaveImage
                        src={project.imagePath}
                        alt={`${project.zoneName} — ${project.title}`}
                        topHex={pBiome.threeColors.fog}
                        bottomHex={pBiome.threeColors.bg}
                        accentHex={pBiome.threeColors.accent}
                        className="aspect-[16/10] w-full"
                      />
                    </div>

                    {/* Minimal Typographic Specimen Caption (NO button, NO box) */}
                    <div
                      className={`sm:col-span-5 ${
                        isRight
                          ? "sm:order-1 sm:text-right"
                          : "sm:order-2 sm:text-left"
                      }`}
                    >
                      <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
                        {project.depthLabel} · {project.zoneName}
                        {project.isExtension ? " · BONUS" : ""}
                      </p>

                      <h2 className="font-editorial mt-2.5 text-3xl font-medium leading-tight text-ocean-ink transition-colors duration-300 group-hover:text-ocean-accent sm:text-4xl">
                        {project.title}
                      </h2>

                      <p className="mt-3 text-sm leading-relaxed text-ocean-ink-muted">
                        {project.subtitle}
                      </p>

                      <p className="font-mono mt-4 text-[10px] tracking-[0.14em] text-ocean-ink-muted/80">
                        {project.code} · {project.species}
                      </p>

                      <span
                        className={`mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-ocean-accent transition-all duration-300 ${
                          isFocused
                            ? "translate-x-0 opacity-100"
                            : "opacity-65 group-hover:opacity-100"
                        }`}
                      >
                        <span>Mở hồ sơ gốc →</span>
                      </span>
                    </div>
                  </div>
                </OceanLink>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Organic Transition Touchpoint to Reflection (Flat text, zero button frame) */}
      <div className="mt-28 flex flex-col items-center border-t border-ocean-border pt-16 text-center">
        <p className="font-mono text-xs tracking-[0.24em] text-ocean-ink-muted">
          TỪ ĐÁY RÃNH -3800M TRỒI LÊN ÁNH NẮNG
        </p>
        <OceanLink
          href="/reflection"
          transitionStyle="ascension"
          className="font-editorial mt-3 text-3xl italic text-ocean-ink transition-colors hover:text-ocean-accent sm:text-5xl"
        >
          Tiếp tục hành trình Trồi lên mặt biển →
        </OceanLink>
      </div>
    </div>
  );
}
