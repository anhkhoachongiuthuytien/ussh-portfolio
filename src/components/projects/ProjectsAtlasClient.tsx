"use client";

import React, { useEffect, useRef, useState } from "react";
import { BIOMES, PROJECTS } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import {
  HoverWaveUnderline,
  InteractiveGhostDepth,
  MagneticWrap,
} from "@/components/typography/KineticTypography";

/**
 * Page 2 (`/projects`): Trạm Lặn Hải Lưu (-80m -> -3800m)
 * - Staggered 2-line Editorial Header (*Hải trình* / 7 tầng độ sâu)
 * - Interactive Ghost Depth Numerals (`-webkit-text-stroke: 1px`, parallax + hover illumination & cursor shift)
 * - Unified dark deep-ocean palette (never flashes light)
 */
export function ProjectsAtlasClient() {
  const { setAmbientBiomeId, setAtlasLiveDepth, scrollProgress } = useOcean();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [pointerShift, setPointerShift] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const listRef = useRef<HTMLOListElement>(null);

  // Continuously interpolate live depth rail directly from the specimen currently centered in viewport (-80m -> -3800m)
  useEffect(() => {
    const computeCenteredDepth = () => {
      const list = listRef.current;
      if (!list) return;
      const items = Array.from(
        list.querySelectorAll<HTMLLIElement>("[data-specimen-depth]")
      );
      if (!items.length) return;

      const midY = window.innerHeight * 0.5;
      const centers = items.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          y: r.top + r.height * 0.5,
          depth: Number(el.dataset.specimenDepth || 80),
        };
      });

      if (midY <= centers[0].y) {
        setAtlasLiveDepth(centers[0].depth);
        return;
      }
      const last = centers[centers.length - 1];
      if (midY >= last.y) {
        setAtlasLiveDepth(last.depth);
        return;
      }
      for (let i = 0; i < centers.length - 1; i++) {
        const a = centers[i];
        const b = centers[i + 1];
        if (midY >= a.y && midY <= b.y) {
          const span = Math.max(1, b.y - a.y);
          const t = (midY - a.y) / span;
          setAtlasLiveDepth(Math.round(a.depth + (b.depth - a.depth) * t));
          return;
        }
      }
    };

    computeCenteredDepth();

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeCenteredDepth();
      });
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [scrollProgress, setAtlasLiveDepth]);

  const handleSpecimenEnter = (
    slug: string,
    biomeId: (typeof PROJECTS)[number]["biomeId"]
  ) => {
    setHoveredSlug(slug);
    setAmbientBiomeId(biomeId);
  };

  const handleSpecimenLeave = () => {
    setHoveredSlug(null);
    setAmbientBiomeId(null);
    setPointerShift({ x: 0, y: 0 });
  };

  const handleSpecimenMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setPointerShift({ x: nx * 18, y: ny * 12 });
  };

  return (
    <div className="relative z-20 mx-auto max-w-6xl px-6 pb-24 pt-32 sm:px-10 sm:pt-36">
      {/* Staggered 2-Line Editorial Display Opening */}
      <header className="max-w-4xl">
        <p className="ocean-telemetry text-ocean-accent">
          -80M → -3800M · TRẠM LẶN HẢI LƯU
        </p>

        <h1 className="font-editorial mt-4 text-[clamp(3rem,7vw,6.2rem)] font-normal leading-[1.18] text-ocean-ink">
          <span className="block italic text-ocean-ink/95">Hải trình</span>
          <span className="mt-1 block pl-6 font-medium sm:pl-16 lg:pl-28">
            7 tầng độ sâu
          </span>
        </h1>

        <p className="ocean-body mt-6 text-ocean-ink-muted sm:pl-16 lg:pl-28">
          Bảy bài tập học phần sắp dọc theo đường cong hải lưu từ rạn san hô
          nông (-80m) xuống miệng phun thủy nhiệt (-3800m). Rê chuột để cảm nhận
          sắc nước từng tầng biển; chạm thẳng vào mẫu vật để mở nguyên bản tài
          liệu.
        </p>
      </header>

      {/* Curved Oceanic Stream Map with 7 Staggered Borderless Specimens */}
      <div className="relative mt-24">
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

        <ol ref={listRef} className="relative space-y-28 sm:space-y-36">
          {PROJECTS.map((project, idx) => {
            const isRight = idx % 2 === 1;
            const pBiome = BIOMES[project.biomeId];
            const isFocused = hoveredSlug === project.slug;
            const isDimmed = hoveredSlug !== null && !isFocused;

            return (
              <li
                key={project.slug}
                data-specimen-depth={project.depthMeters}
                className={`relative flex flex-col transition-opacity duration-500 ${
                  isRight ? "lg:items-end" : "lg:items-start"
                } ${isDimmed ? "opacity-55" : "opacity-100"}`}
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
                  onPointerMove={handleSpecimenMove}
                  onFocus={() =>
                    handleSpecimenEnter(project.slug, project.biomeId)
                  }
                  onBlur={handleSpecimenLeave}
                  className="group relative block w-full max-w-3xl cursor-pointer"
                >
                  {/* Interactive Ghost Depth Numeral (1px hairline outline, parallax + hover accent glow & drift) */}
                  <InteractiveGhostDepth
                    label={project.depthLabel}
                    isFocused={isFocused}
                    alignRight={isRight}
                    pointerOffset={isFocused ? pointerShift : { x: 0, y: 0 }}
                  />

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

                    {/* Minimal Typographic Specimen Caption */}
                    <div
                      className={`sm:col-span-5 ${
                        isRight
                          ? "sm:order-1 sm:text-right"
                          : "sm:order-2 sm:text-left"
                      }`}
                    >
                      <p className="ocean-telemetry text-ocean-accent">
                        0{project.order} / 07 · {project.depthLabel} · {project.zoneName}
                        {project.isExtension ? " · BONUS" : ""}
                      </p>

                      <h2 className="font-editorial mt-2.5 text-3xl font-medium leading-[1.2] text-ocean-ink/90 transition-colors duration-300 group-hover:text-white sm:text-[2.35rem]">
                        {project.title}
                      </h2>

                      <p className="mt-3 text-[15px] leading-[1.7] text-ocean-ink-muted sm:text-base">
                        {project.subtitle}
                      </p>

                      <p className="ocean-telemetry mt-4 text-[10.5px] text-ocean-ink-muted/85">
                        {project.code} · {project.species}
                      </p>

                      <span className="mt-4 inline-block">
                        <span className="relative inline-flex items-center gap-1.5 pb-1 font-mono text-[11px] tracking-[0.14em] text-ocean-accent transition-colors duration-300 group-hover:text-white">
                          <span>Mở hồ sơ gốc →</span>
                          <HoverWaveUnderline />
                        </span>
                      </span>
                    </div>
                  </div>
                </OceanLink>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Organic Transition Touchpoint to Reflection (Magnetic + 1px SVG Wave) */}
      <div className="mt-28 flex flex-col items-center border-t border-ocean-border pt-16 text-center">
        <p className="ocean-telemetry text-ocean-ink-muted">
          TỪ ĐÁY RÃNH -3800M TRỒI LÊN ÁNH NẮNG
        </p>
        <div className="mt-4">
          <MagneticWrap maxPull={4}>
            <OceanLink
              href="/reflection"
              transitionStyle="ascension"
              className="group relative inline-block pb-2 font-editorial text-3xl leading-[1.22] text-ocean-ink transition-colors hover:text-ocean-accent sm:text-5xl"
            >
              <span>
                <em className="italic">Tiếp tục hành trình</em> Trồi lên mặt biển →
              </span>
              <HoverWaveUnderline />
            </OceanLink>
          </MagneticWrap>
        </div>
      </div>
    </div>
  );
}
