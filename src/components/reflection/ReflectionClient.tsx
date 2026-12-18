"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BIOMES,
  PROJECTS,
  REFLECTION_SECTIONS,
  STUDENT_PROFILE,
} from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CompetenceAscensionMap } from "@/components/reflection/CompetenceAscensionMap";
import {
  BuoyancyLineReveal,
  HoverWaveUnderline,
  InteractiveQuoteSweep,
  MagneticWrap,
  OceanReveal,
  ScrollSentenceHighlight,
  TabularRollingCounter,
} from "@/components/typography/KineticTypography";
import { assetPath } from "@/lib/assets";

const SYNTHESIS_PILLARS = [
  { target: 7, padZero: 2, label: "BÀI TẬP NGUYÊN BẢN", sub: "-80m → -3800m" },
  { target: 12, padZero: 2, label: "NGUỒN THẨM ĐỊNH", sub: "A/P/M/C/T · 25 điểm" },
  { target: 3, padZero: 2, label: "VÒNG TIẾN HÓA PROMPT", sub: "Gemini & ChatGPT" },
  { target: 7, padZero: 2, label: "NGUYÊN TẮC AI", sub: "USSH · UEH · HMU" },
] as const;

const ANTHROPOLOGY_LENSES = [
  {
    place: "SA PA · LÀO CAI",
    title: "Biến đổi văn hóa người H'Mông",
    detail: "12 nguồn học thuật chấm thang 25 điểm A/P/M/C/T & 6 tài liệu chuẩn Harvard.",
    accent: "#4bb89a",
  },
  {
    place: "QUẢNG NGÃI · 27–28/11/2026",
    title: "Diễn ngôn báo chí mưa lũ",
    detail: "Đối chiếu giọng điệu Tuổi Trẻ Online vs. Báo Nhân Dân (21 xã/phường, 1.691 hộ dân).",
    accent: "#d9824b",
  },
] as const;

/**
 * Page 10 (`/reflection`): Hành Trình Trồi Lên Mặt Biển (-3800m -> 0m)
 * - Strictly unified deep-ocean dark palette + overhead volumetric sunbeams (WCAG >= 7:1 everywhere)
 * - Staggered 2-line Buoyancy Hero + 4-pillar rolling academic synthesis strip + live ascent meter
 * - Varied narrative cadence: Drop Cap + Marginalia (01) -> Anthropology Dual-Lens (02) -> Panoramic Snell Sunrise -> Asymmetric Horizon Spread (03 & 04)
 * - 7-Depth Interactive Index with biome-specific accent glow (+8px shift, 0.45 sibling dim, live zone preview)
 * - Caustic-sheen closing quote & magnetic `Trồi lên mặt biển · 0m` touchpoint
 */
export function ReflectionClient() {
  const { scrollProgress, liveDepthMeters } = useOcean();
  const [haloHovered, setHaloHovered] = useState(false);
  const [hoveredMilestone, setHoveredMilestone] = useState<string | null>(null);
  const [scrollMilestone, setScrollMilestone] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const milestoneSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // 1. Auto-sweep the 7-depth milestone logbook on scroll
      const msEl = milestoneSectionRef.current;
      if (msEl) {
        ScrollTrigger.create({
          trigger: msEl,
          start: "top 75%",
          end: "bottom 35%",
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(
              PROJECTS.length - 1,
              Math.max(0, Math.floor(self.progress * PROJECTS.length))
            );
            setScrollMilestone(PROJECTS[idx]?.slug ?? null);
          },
          onLeave: () => setScrollMilestone(null),
          onLeaveBack: () => setScrollMilestone(null),
        });
      }

      // 2. Opening Hero Ascension Drift
      const heroEl = root.querySelector<HTMLElement>("[data-ref-hero]");
      if (heroEl) {
        gsap.to("[data-ref-hero-copy]", {
          y: -44,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top 16%",
            end: "bottom 10%",
            scrub: 0.7,
          },
        });
      }

      // 3. Anthropology Dual-Lens Counter-Glide (Sa Pa vs. Quảng Ngãi)
      const lensBand = root.querySelector<HTMLElement>("[data-ref-lenses]");
      if (lensBand && window.innerWidth >= 640) {
        gsap.fromTo(
          "[data-ref-lens-0]",
          { y: 34 },
          {
            y: -12,
            ease: "none",
            scrollTrigger: {
              trigger: lensBand,
              start: "top 90%",
              end: "bottom 25%",
              scrub: 0.75,
            },
          }
        );
        gsap.fromTo(
          "[data-ref-lens-1]",
          { y: 64 },
          {
            y: -22,
            ease: "none",
            scrollTrigger: {
              trigger: lensBand,
              start: "top 90%",
              end: "bottom 25%",
              scrub: 0.85,
            },
          }
        );
      }

      // 4. Asymmetric Horizon Spread (Chapters 03 & 04 Rising Buoyancy)
      const horizonBand = root.querySelector<HTMLElement>("[data-ref-horizon]");
      if (horizonBand && window.innerWidth >= 1024) {
        gsap.fromTo(
          "[data-ref-chap-3]",
          { y: 36 },
          {
            y: -16,
            ease: "none",
            scrollTrigger: {
              trigger: horizonBand,
              start: "top 88%",
              end: "bottom 24%",
              scrub: 0.8,
            },
          }
        );
        gsap.fromTo(
          "[data-ref-chap-4]",
          { y: 68 },
          {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: horizonBand,
              start: "top 88%",
              end: "bottom 24%",
              scrub: 0.85,
            },
          }
        );
      }

      // 5. Closing Quote Sunburst Immersion & 0m Ascent Finale
      const quoteWrap = root.querySelector<HTMLElement>("[data-ref-quote]");
      if (quoteWrap) {
        gsap.fromTo(
          quoteWrap,
          { y: 48, scale: 0.94, opacity: 0.38 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: quoteWrap,
              start: "top 92%",
              end: "center 56%",
              scrub: 0.7,
            },
          }
        );
      }

      const finaleEl = root.querySelector<HTMLElement>("[data-ref-finale]");
      if (finaleEl) {
        gsap.fromTo(
          finaleEl,
          { y: 30, scale: 0.94, opacity: 0.45 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: finaleEl,
              start: "top 94%",
              end: "top 64%",
              scrub: 0.65,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const p = Math.min(1, Math.max(0, scrollProgress));
  const sunRayOpacity = 0.06 + p * 0.38;
  const deepWaterShift = p * 0.55;

  const activeMilestoneSlug = hoveredMilestone ?? scrollMilestone;
  const activeMilestoneObj = activeMilestoneSlug
    ? PROJECTS.find((item) => item.slug === activeMilestoneSlug) ?? null
    : null;

  const [sec1, sec2, sec3, sec4] = REFLECTION_SECTIONS;

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-x-clip">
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
        className="pointer-events-none fixed inset-x-0 top-0 z-[2] h-[68vh] origin-top will-change-transform"
        style={{
          background:
            "repeating-conic-gradient(from 156deg at 50% -18%, rgba(255, 232, 184, 0.24) 0deg 4deg, transparent 4deg 11deg, rgba(126, 214, 227, 0.18) 11deg 15deg, transparent 15deg 23deg)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.38) 54%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.38) 54%, transparent 100%)",
          opacity: 0.08 + p * 0.46,
          transform: `scale(${(0.92 + p * 0.24).toFixed(3)}) rotate(${(
            -3.5 +
            p * 7
          ).toFixed(2)}deg)`,
          mixBlendMode: "screen",
        }}
      />

      <div className="relative z-20 mx-auto max-w-5xl px-6 pb-24 pt-28 text-[#eef6fa] sm:px-10 sm:pt-36">
        {/* ==================================================================
            OPENING DEPTH ASCENSION HERO + 4-PILLAR SYNTHESIS STRIP
           ================================================================== */}
        <header data-ref-hero="true">
          <div data-ref-hero-copy="true" className="will-change-transform">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="ocean-telemetry text-[#e5ba78]">
                {liveDepthMeters === 0 ? "0M" : `-${liveDepthMeters}M`} · HÀNH TRÌNH TRỒI LÊN MẶT BIỂN (-3800M → 0M)
              </p>
              <div className="inline-flex items-center gap-2">
                <img
                  src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                  alt="Logo USSH – ĐHQGHN"
                  className="h-5 w-5 rounded-full bg-white/90 object-contain p-[1px]"
                />
                <span className="ocean-telemetry text-[10.5px] text-[#a7cadb]">
                  {STUDENT_PROFILE.studentId} · {STUDENT_PROFILE.className} · USSH
                </span>
              </div>
            </div>

            <BuoyancyLineReveal
              className="mt-5 font-normal text-[#f5fafc]"
              lines={[
                {
                  text: "Tổng kết & Tự đánh giá",
                  italic: true,
                  className: "text-[clamp(2.3rem,5.2vw,4.15rem)] text-[#f5fafc]/95",
                },
                {
                  text: "Hành trình Học tập",
                  italic: false,
                  className:
                    "mt-1 text-[clamp(2.6rem,5.8vw,4.65rem)] sm:pl-12 lg:pl-20",
                },
              ]}
            />

            <p className="ocean-body mt-6 text-[#c6dce8] sm:pl-12 lg:pl-20">
              Càng cuộn xuống phía dưới, bạn càng rời rãnh sâu -3800m để tiến về
              cửa sổ ánh nắng mặt biển 0m — nơi tư duy Nhân học hòa quyện cùng
              năng lực công nghệ số và trí tuệ nhân tạo có trách nhiệm.
            </p>
          </div>

          {/* Subtle Live Ascent Progress Hairline (-3800m -> 0m) */}
          <div className="mt-10 space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#9ec7d8]">
              <span>-3800M · RÃNH ĐÁY</span>
              <span className="text-[#e5ba78]">
                ĐANG TRỒI · {Math.round(p * 100)}%
              </span>
              <span>0M · ÁNH NẮNG</span>
            </div>
            <div className="relative h-px w-full bg-white/15">
              <div
                className="absolute left-0 top-0 h-[2px] -translate-y-[0.5px] transition-[width] duration-150"
                style={{
                  width: `${Math.max(4, p * 100)}%`,
                  background:
                    "linear-gradient(90deg, #48bcc7 0%, #e5ba78 100%)",
                  boxShadow: "0 0 10px rgba(229, 186, 120, 0.55)",
                }}
              />
            </div>
          </div>

          {/* 4-Pillar Concrete Academic Synthesis Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-y border-white/15 py-6 sm:grid-cols-4 sm:gap-6">
            {SYNTHESIS_PILLARS.map((item, idx) => (
              <div
                key={item.label}
                className={idx > 0 ? "sm:border-l sm:border-white/12 sm:pl-6" : ""}
              >
                <TabularRollingCounter
                  target={item.target}
                  padZero={item.padZero}
                  className="font-editorial text-3xl font-normal text-[#f6fbfe] sm:text-4xl"
                />
                <p className="ocean-telemetry mt-1.5 text-[9.5px] text-[#7ed6e3]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs text-[#a9c8d8]">{item.sub}</p>
              </div>
            ))}
          </div>
        </header>

        {/* ==================================================================
            CHAPTER 01 (-3800m -> -1200m): EDITORIAL DROP CAP + MONO MARGINALIA
           ================================================================== */}
        <article className="mt-20">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            <aside
              aria-label="Chú thích rìa mục 01"
              className="space-y-1.5 border-l border-[#7ed6e3]/40 pl-3.5 lg:col-span-3 lg:border-l-0 lg:border-t lg:border-white/15 lg:pl-0 lg:pt-3"
            >
              <p className="ocean-telemetry text-[#7ed6e3]">
                01 / 04 · {sec1.depthTag}
              </p>
              <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#e5ba78]">
                BÀI 1 → BÀI 7
              </p>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#9ec7d8]/80">
                A/P/M/C/T · 25 ĐIỂM
              </p>
            </aside>

            <div className="space-y-4 lg:col-span-9">
              <h2 className="font-editorial text-3xl font-normal leading-[1.22] text-[#f4f9fc] sm:text-[2.55rem]">
                <span className="italic">Từ thao tác</span>{" "}
                <span className="font-medium">
                  nền tảng đến tư duy công nghệ số có hệ thống
                </span>
              </h2>

              <ScrollSentenceHighlight
                text={sec1.body}
                dropCap
                className="text-[#d8eaf4]"
              />
            </div>
          </div>
        </article>

        <div aria-hidden="true" className="my-16 h-px w-full bg-white/12" />

        {/* ==================================================================
            CHAPTER 02 (-1200m -> -450m): ANTHROPOLOGY + DUAL FIELDWORK LENSES
           ================================================================== */}
        <article className="space-y-10">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            <aside
              aria-label="Chú thích rìa mục 02"
              className="space-y-1.5 border-l border-[#4bb89a]/45 pl-3.5 lg:col-span-3 lg:border-l-0 lg:border-t lg:border-white/15 lg:pl-0 lg:pt-3"
            >
              <p className="ocean-telemetry text-[#7ed6e3]">
                02 / 04 · {sec2.depthTag}
              </p>
              <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#e5ba78]">
                NHÂN HỌC · K70-NH
              </p>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#9ec7d8]/80">
                SA PA · QUẢNG NGÃI
              </p>
            </aside>

            <div className="space-y-4 lg:col-span-9">
              <h2 className="font-editorial text-3xl font-normal leading-[1.22] text-[#f4f9fc] sm:text-[2.55rem]">
                <span className="italic">Khi Nhân học</span>{" "}
                <span className="font-medium">
                  song hành cùng Công nghệ số và AI
                </span>
              </h2>

              <ScrollSentenceHighlight
                text={sec2.body}
                className="text-[#d8eaf4]"
              />

              {/* Dual-Lens Fieldwork Synthesis Cards with Opposing Ascension Glide */}
              <div data-ref-lenses="true" className="grid gap-4 pt-4 sm:grid-cols-2">
                {ANTHROPOLOGY_LENSES.map((lens, lensIdx) => (
                  <div
                    key={lens.place}
                    data-ref-lens-0={lensIdx === 0 ? "true" : undefined}
                    data-ref-lens-1={lensIdx === 1 ? "true" : undefined}
                    className="rounded-sm border border-white/12 bg-[#082032]/65 p-5 backdrop-blur-sm transition-transform duration-500 will-change-transform hover:-translate-y-1"
                    style={{
                      borderTopColor: `${lens.accent}88`,
                      borderTopWidth: "2px",
                    }}
                  >
                    <p
                      className="font-mono text-[10px] tracking-[0.15em]"
                      style={{ color: lens.accent }}
                    >
                      {lens.place}
                    </p>
                    <h3 className="font-editorial mt-2 text-2xl italic leading-[1.2] text-white">
                      {lens.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#c6dce8]">
                      {lens.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive 4-Pillar Digital Competence Constellation & Snell Horizon (replaces static photo) */}
          <OceanReveal className="pt-4">
            <CompetenceAscensionMap />
          </OceanReveal>
        </article>

        {/* ==================================================================
            CHAPTERS 03 & 04 (-450m -> 0m): ASYMMETRIC HORIZON SPREAD
           ================================================================== */}
        <section
          data-ref-horizon="true"
          className="mt-20 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
        >
          {/* Chapter 03: Frosted Integrity Focus Panel */}
          <article
            data-ref-chap-3="true"
            className="rounded-sm border border-white/14 bg-[#071c2c]/72 p-7 backdrop-blur-md will-change-transform sm:p-9 lg:col-span-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-3.5">
              <p className="ocean-telemetry text-[#e5ba78]">
                03 / 04 · {sec3.depthTag}
              </p>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#9ec7d8]">
                7 NGUYÊN TẮC AI
              </span>
            </div>

            <h2 className="font-editorial mt-5 text-3xl font-normal leading-[1.22] text-[#f4f9fc] sm:text-[2.25rem]">
              <span className="italic">Bản lĩnh liêm chính</span>{" "}
              <span className="font-medium">và dấu ấn sáng tạo cá nhân</span>
            </h2>

            <ScrollSentenceHighlight
              text={sec3.body}
              className="mt-4 text-[#d8eaf4]"
            />
          </article>

          {/* Chapter 04: Offset Deeper Horizon Outlook Column */}
          <article
            data-ref-chap-4="true"
            className="border-t border-white/15 pt-7 will-change-transform lg:col-span-6 lg:mt-12 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-2"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="ocean-telemetry text-[#7ed6e3]">
                04 / 04 · {sec4.depthTag}
              </p>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#e5ba78]">
                MSV 25031116
              </span>
            </div>

            <h2 className="font-editorial mt-4 text-3xl font-normal leading-[1.22] text-[#f4f9fc] sm:text-[2.35rem]">
              <span className="italic">Trồi lên mặt nước</span>{" "}
              <span className="font-medium">
                cho những chặng nghiên cứu phía trước
              </span>
            </h2>

            <ScrollSentenceHighlight
              text={sec4.body}
              className="mt-4 text-[#d8eaf4]"
            />
          </article>
        </section>

        {/* ==================================================================
            7-DEPTH SCROLL-DRIVEN SYNTHESIS LOGBOOK (AUTO-SWEEPS ON SCROLL)
           ================================================================== */}
        <section
          ref={milestoneSectionRef}
          className="mt-24 border-t border-white/20 pt-12"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <p className="ocean-telemetry text-[#e5ba78]">
              BẢY DẤU MỐC ĐỘ SÂU ĐÃ ĐI QUA
            </p>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#9ec7d8] transition-all duration-300">
              {activeMilestoneObj
                ? `${activeMilestoneObj.zoneName} · ${activeMilestoneObj.tools.slice(0, 3).join(" · ")}`
                : "Tầng biển & công cụ chính theo nhịp cuộn"}
            </p>
          </div>

          <div className="mt-6 grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
            {PROJECTS.map((project) => {
              const isActive = activeMilestoneSlug === project.slug;
              const isDimmed = activeMilestoneSlug !== null && !isActive;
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

        {/* Closing Full-Width Centered Serif Italic Quote + Sunburst Ascension Bloom */}
        <div data-ref-quote="true" className="will-change-transform">
          <InteractiveQuoteSweep
            quote={STUDENT_PROFILE.motto}
            attribution={`${STUDENT_PROFILE.fullName} · ${STUDENT_PROFILE.major} (${STUDENT_PROFILE.className}) · ${STUDENT_PROFILE.universityShort}`}
          />
        </div>

        {/* Single Gesture Finale Touchpoint (Magnetic + 1px SVG Wave -> Home) */}
        <div
          data-ref-finale="true"
          className="mt-12 flex flex-col items-center justify-center py-10 text-center will-change-transform"
        >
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
