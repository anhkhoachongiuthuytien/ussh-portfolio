"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BIOMES, PROJECTS, ProjectItem } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import {
  BuoyancyLineReveal,
  HoverWaveUnderline,
  InteractiveGhostDepth,
  MagneticWrap,
} from "@/components/typography/KineticTypography";

gsap.registerPlugin(ScrollTrigger);

/** Compact signature academic detail line per lesson (keeps specimen airy & borderless) */
function SpecimenMicroDetail({
  project,
  isRight,
  accentHex,
}: {
  project: ProjectItem;
  isRight: boolean;
  accentHex: string;
}) {
  const align = isRight ? "sm:justify-end" : "sm:justify-start";

  if (project.slug === "bai-2") {
    return (
      <div
        className={`mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums ${align}`}
      >
        <span style={{ color: accentHex }} className="font-semibold">
          23/25
        </span>
        <span className="text-white/35">·</span>
        <span style={{ color: accentHex }} className="font-semibold">
          21/25
        </span>
        <span className="text-white/35">·</span>
        <span style={{ color: accentHex }} className="font-semibold">
          20/25
        </span>
        <span className="text-[10px] tracking-[0.12em] text-ocean-ink-muted/80">
          (A/P/M/C/T · 6 HARVARD)
        </span>
      </div>
    );
  }

  if (project.slug === "bai-4") {
    return (
      <div
        className={`mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] tracking-[0.12em] text-[#bfe2ed] ${align}`}
      >
        {["Sheets", "Docs", "Drive", "Zalo"].map((tool, i) => (
          <span key={tool} className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: i % 2 === 0 ? accentHex : "#e07a5f",
              }}
            />
            {tool}
          </span>
        ))}
      </div>
    );
  }

  if (project.slug === "bai-6") {
    return (
      <div className={`mt-3.5 flex items-center gap-1.5 ${align}`}>
        {["01", "02", "03", "04", "05", "06", "07"].map((n) => (
          <span
            key={n}
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#e2b979]/35 font-mono text-[8.5px] text-[#e8c78a] transition-colors group-hover:border-[#e2b979]/80"
          >
            {n}
          </span>
        ))}
      </div>
    );
  }

  if (project.slug === "bai-7") {
    return (
      <div
        className={`mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] tracking-[0.12em] ${align}`}
      >
        <span className="text-[#f0aa78]">● Tuổi Trẻ Online</span>
        <span className="text-white/35">vs.</span>
        <span className="text-[#7ed6e3]">● Báo Nhân Dân</span>
      </div>
    );
  }

  return (
    <p className="ocean-telemetry mt-3.5 text-[10.5px] text-ocean-ink-muted/85">
      {project.code} · {project.species}
    </p>
  );
}

/**
 * Page 2 (`/projects`): Trạm Lặn Hải Lưu (-80m -> -3800m)
 * - Compact, airy 2-sided alternating specimen layout along the sweeping curved dashed ocean current axis
 * - Preserves generous open dark-ocean breathing room for the 3D Manta Ray, Tuna & Boids shoal
 * - Features all 7 ocean+academic fusion artworks, Interactive Ghost Depth Numerals, italic+upright Display titles,
 *   and exact center-of-viewport right-rail depth tracking (-80m -> -3800m).
 */
export function ProjectsAtlasClient() {
  const { setAmbientBiomeId, setAtlasLiveDepth, scrollProgress } = useOcean();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [activeScrollSlug, setActiveScrollSlug] = useState<string | null>(
    PROJECTS[0]?.slug ?? null
  );
  const [pointerShift, setPointerShift] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [reducedMotion, setReducedMotion] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const currentPathRef = useRef<SVGPathElement>(null);
  const buoyRef = useRef<SVGGElement>(null);
  const shiftRafRef = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      if (shiftRafRef.current) window.cancelAnimationFrame(shiftRafRef.current);
    };
  }, []);

  // Distinct `/projects` Scroll Choreography:
  // 1) Water-parting header split scrub
  // 2) Per-specimen oceanic aperture unveil + alternating lateral current entry + 3-layer counter-parallax
  // 3) Bottom ascension buoyancy reveal
  useEffect(() => {
    if (!rootRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      const headerEl = rootRef.current?.querySelector<HTMLElement>(
        "[data-atlas-header]"
      );
      if (headerEl) {
        gsap.to("[data-atlas-head-wrap]", {
          y: -38,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: headerEl,
            start: "top 15%",
            end: "bottom -20%",
            scrub: 0.7,
          },
        });
      }

      const cards = rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-specimen-card]"
      );
      cards?.forEach((card, idx) => {
        const isRight = idx % 2 === 1;
        const media = card.querySelector<HTMLElement>("[data-specimen-media]");
        const copy = card.querySelector<HTMLElement>("[data-specimen-copy]");

        if (media) {
          gsap.fromTo(
            media,
            {
              x: isRight ? 34 : -34,
              rotateZ: isRight ? 1.15 : -1.15,
              scale: 0.955,
              clipPath: "inset(8% 0% 8% 0% round 2px)",
            },
            {
              x: 0,
              rotateZ: 0,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0% round 2px)",
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top 92%",
                end: "center 58%",
                scrub: 0.65,
              },
            }
          );
        }

        if (copy) {
          gsap.fromTo(
            copy,
            { y: 38, opacity: 0.4 },
            {
              y: -18,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top 92%",
                end: "bottom 22%",
                scrub: 0.8,
              },
            }
          );
        }
      });

      const bottomCta = rootRef.current?.querySelector<HTMLElement>(
        "[data-atlas-ascend-cta]"
      );
      if (bottomCta) {
        gsap.fromTo(
          bottomCta,
          { y: 34, scale: 0.95, opacity: 0.4 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: bottomCta,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.7,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Move live oceanographic buoy marker cleanly along the exact S-curve SVG current path on scroll
  useEffect(() => {
    const path = currentPathRef.current;
    const buoy = buoyRef.current;
    if (!path || !buoy) return;
    try {
      const len = path.getTotalLength();
      const t = Math.min(1, Math.max(0, scrollProgress * 1.04 + 0.02));
      const pt = path.getPointAtLength(t * len);
      buoy.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    } catch {
      // Ignore if SVG is hidden on mobile
    }
  }, [scrollProgress]);

  // Continuously interpolate live depth rail AND auto-spotlight the centered specimen + its biome tint
  useEffect(() => {
    const computeCenteredDepth = () => {
      const list = listRef.current;
      if (!list) return;
      const items = Array.from(
        list.querySelectorAll<HTMLElement>("[data-specimen-depth]")
      );
      if (!items.length) return;

      const midY = window.innerHeight * 0.5;
      let closestSlug = PROJECTS[0].slug;
      let closestDist = Infinity;

      const centers = items
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cy = r.top + r.height * 0.5;
          const dist = Math.abs(cy - midY);
          const slug = el.dataset.specimenSlug || PROJECTS[0].slug;
          if (dist < closestDist) {
            closestDist = dist;
            closestSlug = slug;
          }
          return {
            y: cy,
            depth: Number(el.dataset.specimenDepth || 80),
          };
        })
        .sort((a, b) => a.depth - b.depth);

      setActiveScrollSlug((prev) => (prev === closestSlug ? prev : closestSlug));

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

  // Automatically sync subtle ocean ambient biome color to the currently centered specimen on scroll
  useEffect(() => {
    const activeSlug = hoveredSlug ?? activeScrollSlug;
    if (!activeSlug) {
      setAmbientBiomeId(null);
      return;
    }
    const found = PROJECTS.find((p) => p.slug === activeSlug);
    if (found) setAmbientBiomeId(found.biomeId);
    return () => {
      setAmbientBiomeId(null);
    };
  }, [hoveredSlug, activeScrollSlug, setAmbientBiomeId]);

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

  const handleSpecimenMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    if (shiftRafRef.current) return;
    shiftRafRef.current = window.requestAnimationFrame(() => {
      shiftRafRef.current = 0;
      setPointerShift({ x: nx * 16, y: ny * 10 });
    });
  };

  const effectiveActiveSlug = hoveredSlug ?? activeScrollSlug;

  return (
    <div
      ref={rootRef}
      className="relative z-20 mx-auto max-w-6xl overflow-x-clip px-6 pb-24 pt-32 sm:px-10 sm:pt-36"
    >
      {/* Staggered 2-Line Editorial Display Opening */}
      <header data-atlas-header="true" className="max-w-4xl">
        <div data-atlas-head-wrap="true" className="will-change-transform">
          <p className="ocean-telemetry text-ocean-accent">
            -80M → -3800M · TRẠM LẶN HẢI LƯU
          </p>

          <BuoyancyLineReveal
            className="mt-4 text-[clamp(3rem,6.8vw,6.4rem)] font-normal text-ocean-ink"
            lines={[
              { text: "Hải trình", italic: true, className: "text-ocean-ink/95" },
              {
                text: "7 tầng độ sâu",
                italic: false,
                className: "mt-1 pl-6 sm:pl-16 lg:pl-28",
              },
            ]}
          />

          <p className="ocean-body mt-6 text-ocean-ink-muted sm:pl-16 lg:pl-28">
            Bảy bài tập học phần sắp dọc theo đường cong hải lưu từ rạn san hô
            nông (-80m) xuống miệng phun thủy nhiệt (-3800m). Cuộn xuống để lặn
            qua từng sắc nước và chạm thẳng vào mẫu vật để mở nguyên bản tài
            liệu.
          </p>
        </div>
      </header>

      {/* Curved Oceanic Stream Map with 7 Compact Alternating Specimens */}
      <div className="relative mt-24">
        {/* Sweeping Curved Current Axis SVG + Live Buoy Riding the Current on Scroll */}
        <svg
          viewBox="0 0 1000 2600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden h-full w-full max-w-5xl -translate-x-1/2 lg:block"
          fill="none"
        >
          <path
            d="M 500 20 C 760 220, 220 520, 520 760 C 800 1000, 200 1320, 500 1580 C 790 1840, 240 2140, 500 2560"
            stroke="var(--biome-accent)"
            strokeWidth="1.25"
            strokeDasharray="4 8"
            opacity="0.34"
          />
          <path
            ref={currentPathRef}
            d="M 500 20 C 760 220, 220 520, 520 760 C 800 1000, 200 1320, 500 1580 C 790 1840, 240 2140, 500 2560"
            stroke="var(--biome-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={Math.max(
              0,
              1 - Math.min(1, scrollProgress * 1.04 + 0.02)
            )}
            opacity="0.6"
            style={{
              filter: "drop-shadow(0 0 6px var(--biome-accent))",
              transition: "stroke-dashoffset 140ms linear",
            }}
          />
          {/* Minimalist Oceanographic Depth Buoy riding the curved current automatically with scroll */}
          <g ref={buoyRef} transform="translate(500, 40)">
            <circle
              r="11"
              stroke="var(--biome-accent)"
              strokeWidth="1.2"
              fill="none"
              opacity="0.45"
            />
            <circle r="4.5" fill="var(--biome-accent)" />
          </g>
        </svg>

        <ol ref={listRef} className="relative space-y-24 sm:space-y-32">
          {PROJECTS.map((project, idx) => {
            const isRight = idx % 2 === 1;
            const pBiome = BIOMES[project.biomeId];
            const isFocused = effectiveActiveSlug === project.slug;
            const isHovered = hoveredSlug === project.slug;
            const isDimmed = hoveredSlug !== null && !isHovered;

            const words = project.title.split(" ");
            const italicLead = words.slice(0, 2).join(" ");
            const titleRest = words.slice(2).join(" ");

            return (
              <li
                key={project.slug}
                data-specimen-card="true"
                data-specimen-slug={project.slug}
                data-specimen-depth={project.depthMeters}
                className={`relative flex flex-col transition-opacity duration-500 ${
                  isRight ? "lg:items-end" : "lg:items-start"
                } ${isDimmed ? "opacity-55" : isFocused ? "opacity-100" : "opacity-85"}`}
              >
                <div className="w-full max-w-3xl">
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
                    className="group relative block w-full cursor-pointer"
                  >
                    {/* Interactive Ghost Depth Numeral (illuminates automatically on scroll + glides with pointer on hover) */}
                    <InteractiveGhostDepth
                      label={project.depthLabel}
                      isFocused={isFocused}
                      alignRight={isRight}
                      pointerOffset={isHovered ? pointerShift : { x: 0, y: 0 }}
                    />

                    <div className="relative z-10 grid gap-6 sm:grid-cols-12 sm:items-center sm:gap-8">
                      {/* Compact Borderless Ocean-Fused Artwork (scroll aperture unveil + lateral current glide) */}
                      <div
                        data-specimen-media="true"
                        className={`relative will-change-transform sm:col-span-7 ${
                          isRight ? "sm:order-2" : "sm:order-1"
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-3 rounded-sm transition-opacity duration-700"
                          style={{
                            opacity: isFocused ? 0.5 : 0,
                            background: `radial-gradient(ellipse at center, ${pBiome.threeColors.accent}42 0%, transparent 72%)`,
                            filter: "blur(16px)",
                          }}
                        />
                        <CurtainsWaveImage
                          src={project.imagePath}
                          alt={`${project.zoneName} — ${project.title}`}
                          topHex={pBiome.threeColors.fog}
                          bottomHex={pBiome.threeColors.bg}
                          accentHex={pBiome.threeColors.accent}
                          className="aspect-[16/10] w-full rounded-sm border border-white/12 shadow-[0_24px_60px_-34px_rgba(2,10,18,0.85)]"
                        />
                      </div>

                      {/* Minimal Editorial Specimen Caption (independent counter-parallax layer) */}
                      <div
                        data-specimen-copy="true"
                        className={`will-change-transform sm:col-span-5 ${
                          isRight
                            ? "sm:order-1 sm:text-right"
                            : "sm:order-2 sm:text-left"
                        }`}
                      >
                        <p
                          className="ocean-telemetry"
                          style={{ color: pBiome.threeColors.accent }}
                        >
                          0{project.order} / 07 · {project.depthLabel} ·{" "}
                          {project.zoneName}
                          {project.isExtension ? " · BONUS" : ""}
                        </p>

                        <h2 className="font-editorial mt-2.5 text-3xl font-normal leading-[1.2] text-ocean-ink/95 transition-colors duration-300 group-hover:text-white sm:text-[2.25rem]">
                          <span className="italic">{italicLead}</span>
                          {titleRest ? (
                            <>
                              {" "}
                              <span className="font-medium">{titleRest}</span>
                            </>
                          ) : null}
                        </h2>

                        <p className="mt-3 text-[15px] leading-[1.7] text-ocean-ink-muted">
                          {project.subtitle}
                        </p>

                        <SpecimenMicroDetail
                          project={project}
                          isRight={isRight}
                          accentHex={pBiome.threeColors.accent}
                        />

                        <span className="mt-4 inline-block">
                          <span
                            className="relative inline-flex items-center gap-1.5 pb-1 font-mono text-[11px] tracking-[0.14em] transition-colors duration-300 group-hover:text-white"
                            style={{ color: pBiome.threeColors.accent }}
                          >
                            <span>Mở hồ sơ gốc →</span>
                            <HoverWaveUnderline
                              stroke={pBiome.threeColors.accent}
                            />
                          </span>
                        </span>
                      </div>
                    </div>
                  </OceanLink>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Organic Transition Touchpoint to Reflection (Magnetic + 1px SVG Wave) */}
      <div
        data-atlas-ascend-cta="true"
        className="mt-28 flex flex-col items-center border-t border-ocean-border pt-16 text-center will-change-transform"
      >
        <p className="ocean-telemetry text-ocean-ink-muted">
          TỪ ĐÁY RÃNH -3800M TRỒI LÊN ÁNH NẮNG
        </p>
        <div className="mt-4">
          <MagneticWrap maxPull={4}>
            <OceanLink
              href="/reflection"
              transitionStyle="ascension"
              className="group relative inline-flex items-baseline gap-3 pb-2 font-editorial text-3xl italic leading-[1.22] text-ocean-ink transition-colors hover:text-ocean-accent sm:text-5xl"
            >
              <span>Tiếp tục hành trình Trồi lên mặt biển</span>
              <span
                aria-hidden="true"
                className="not-italic transition-transform duration-300 group-hover:translate-x-1.5"
              >
                →
              </span>
              <HoverWaveUnderline />
            </OceanLink>
          </MagneticWrap>
        </div>
      </div>
    </div>
  );
}
