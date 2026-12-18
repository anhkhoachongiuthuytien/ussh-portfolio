"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STUDENT_PROFILE } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { BlurRevealText } from "@/components/motion/OceanPrimitives";
import { OceanDiveProfile } from "@/components/home/OceanDiveProfile";
import { LiquidRippleOverlay } from "@/components/ocean/LiquidRippleCard";
import { OceanLink } from "@/components/ocean/OceanLink";
import {
  BuoyancyLineReveal,
  HoverWaveUnderline,
  MagneticWrap,
  OceanReveal,
  ScrollReadingParagraph,
  TabularRollingCounter,
  TelemetryDecode,
} from "@/components/typography/KineticTypography";
import { assetPath } from "@/lib/assets";

gsap.registerPlugin(ScrollTrigger);

const PROFILE_CHAPTERS = [
  {
    id: "study-goals",
    depth: "-14m",
    italicLead: "Mục tiêu",
    restTitle: "học tập",
    fullTitle: "Mục tiêu học tập",
    body: STUDENT_PROFILE.studyGoals,
  },
  {
    id: "personal-direction",
    depth: "-26m",
    italicLead: "Định hướng",
    restTitle: "phát triển cá nhân",
    fullTitle: "Định hướng phát triển cá nhân",
    body: STUDENT_PROFILE.personalDirection,
  },
  {
    id: "hobbies",
    depth: "-36m",
    italicLead: "Sở thích",
    restTitle: "cá nhân",
    fullTitle: "Sở thích cá nhân",
    body: STUDENT_PROFILE.hobbies,
  },
  {
    id: "portfolio-purpose",
    depth: "-46m",
    italicLead: "Mục tiêu",
    restTitle: "Portfolio",
    fullTitle: "Mục tiêu Portfolio",
    body: STUDENT_PROFILE.portfolioPurpose,
  },
];

function WaveDivider() {
  return (
    <svg
      viewBox="0 0 600 12"
      className="my-12 h-3 w-full text-ocean-border-strong"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        data-home-wave-draw="true"
        pathLength={1}
        d="M0 6 Q 37.5 1, 75 6 T 150 6 T 225 6 T 300 6 T 375 6 T 450 6 T 525 6 T 600 6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeDasharray="1"
        strokeDashoffset="0"
      />
    </svg>
  );
}

export function HomeClient({ hasAvatar = false }: { hasAvatar?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sunRaysRef = useRef<HTMLDivElement>(null);
  const sunHaloRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(!hasAvatar);
  const { liveDepthMeters } = useOcean();

  useEffect(() => {
    if (!rootRef.current) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      PROFILE_CHAPTERS.forEach((chap, idx) => {
        const el = document.getElementById(chap.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveChapterIdx(idx),
          onEnterBack: () => setActiveChapterIdx(idx),
        });
      });

      if (reduced) return;

      // 1. Surface Buoyancy Hero Submersion Scrub (distinct signature for `/`)
      const heroEl = rootRef.current?.querySelector<HTMLElement>(
        "[data-home-hero]"
      );
      if (heroEl) {
        gsap.to("[data-home-hero-copy]", {
          y: -54,
          scale: 0.965,
          opacity: 0.22,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom 28%",
            scrub: 0.65,
          },
        });

        gsap.to("[data-home-hero-motto]", {
          y: -86,
          opacity: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom 35%",
            scrub: 0.75,
          },
        });

        gsap.to("[data-home-wave-thread]", {
          scaleY: 1.65,
          y: 18,
          opacity: 0.1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "45% top",
            scrub: 0.5,
          },
        });
      }

      // 2. Two-Layer Portrait Depth-of-Field Parallax inside sticky PLATE 01
      const upperBand = rootRef.current?.querySelector<HTMLElement>(
        "[data-home-upper-band]"
      );
      if (upperBand) {
        gsap.fromTo(
          "[data-home-plate-bg]",
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 7,
            scale: 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: upperBand,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );

        gsap.fromTo(
          "[data-home-plate-fg]",
          { yPercent: 3.5 },
          {
            yPercent: -3.5,
            ease: "none",
            scrollTrigger: {
              trigger: upperBand,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }

      // 3. Oversized Metrics Band — Hairline Rule Draw + Staggered Buoyancy Lift
      const metricsBand = rootRef.current?.querySelector<HTMLElement>(
        "[data-home-metrics]"
      );
      if (metricsBand) {
        gsap.fromTo(
          "[data-home-metric-rule]",
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: metricsBand,
              start: "top 86%",
              end: "top 44%",
              scrub: 0.65,
            },
          }
        );

        const metricCols = metricsBand.querySelectorAll<HTMLElement>(
          "[data-home-metric-col]"
        );
        metricCols.forEach((col, i) => {
          gsap.fromTo(
            col,
            { y: 24 + i * 14, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: metricsBand,
                start: "top 88%",
                end: "top 48%",
                scrub: 0.7,
              },
            }
          );
        });
      }

      // 4. Lower Asymmetric Chapters — Counter-Buoyancy Editorial Parallax
      const lowerBand = rootRef.current?.querySelector<HTMLElement>(
        "[data-home-lower-band]"
      );
      if (lowerBand && window.innerWidth >= 1024) {
        gsap.fromTo(
          "[data-home-chap-3]",
          { y: 28 },
          {
            y: -16,
            ease: "none",
            scrollTrigger: {
              trigger: lowerBand,
              start: "top 85%",
              end: "bottom 25%",
              scrub: 0.85,
            },
          }
        );

        gsap.fromTo(
          "[data-home-chap-4]",
          { y: 58 },
          {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: lowerBand,
              start: "top 85%",
              end: "bottom 25%",
              scrub: 0.85,
            },
          }
        );
      }

      // 5. Scroll-Drawn Sine Wave Divider
      const wavePath = rootRef.current?.querySelector<SVGPathElement>(
        "[data-home-wave-draw]"
      );
      if (wavePath) {
        gsap.fromTo(
          wavePath,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: wavePath,
              start: "top 88%",
              end: "top 42%",
              scrub: 0.6,
            },
          }
        );
      }

      // 6. -50m Submersion CTA Gentle Buoyancy Rise
      const diveCta = rootRef.current?.querySelector<HTMLElement>(
        "[data-home-dive-cta]"
      );
      if (diveCta) {
        gsap.fromTo(
          diveCta,
          { y: 34, scale: 0.95, opacity: 0.45 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: diveCta,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.7,
            },
          }
        );
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const angle = nx * 9.5;
    const shiftX = nx * 36;
    if (sunRaysRef.current) {
      sunRaysRef.current.style.transform = `translate3d(calc(-50% + ${shiftX.toFixed(
        1
      )}px), 0, 0) rotate(${angle.toFixed(2)}deg)`;
    }
    if (sunHaloRef.current) {
      sunHaloRef.current.style.transform = `translate3d(${(shiftX * 0.5).toFixed(
        1
      )}px, 0, 0)`;
    }
  };

  const handleHeroPointerLeave = () => {
    if (sunRaysRef.current) {
      sunRaysRef.current.style.transform = "translate3d(-50%, 0, 0) rotate(0deg)";
    }
    if (sunHaloRef.current) {
      sunHaloRef.current.style.transform = "translate3d(0px, 0, 0)";
    }
  };

  const handlePlatePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !plateRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    plateRef.current.style.transform = `perspective(900px) rotateX(${(
      -ny * 5
    ).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
  };

  const handlePlatePointerLeave = () => {
    if (plateRef.current) {
      plateRef.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* ====================================================================
          100VH OPENING — INTERACTIVE POINTER-TILTED SUNBEAMS + BUOYANCY TITLE
          ==================================================================== */}
      <section
        data-home-hero="true"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 pb-10 pt-28 sm:px-10"
      >
        {/* Interactive Surface Sunbeams tilting softly toward cursor (direct DOM ref, 0 React re-renders) */}
        <div
          ref={sunRaysRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 z-[1] h-[95vh] w-[140vw] origin-top transition-transform duration-700 ease-out will-change-transform"
          style={{
            transform: "translate3d(-50%, 0, 0) rotate(0deg)",
            background:
              "repeating-conic-gradient(from 162deg at 50% 0%, rgba(255, 240, 206, 0.34) 0deg 3.5deg, transparent 3.5deg 10.5deg, rgba(164, 224, 226, 0.22) 10.5deg 14.5deg, transparent 14.5deg 22deg)",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.86) 0%, rgba(0,0,0,0.42) 55%, transparent 94%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.86) 0%, rgba(0,0,0,0.42) 55%, transparent 94%)",
          }}
        />
        <div
          ref={sunHaloRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[44vh] transition-transform duration-700 ease-out will-change-transform"
          style={{
            transform: "translate3d(0px, 0, 0)",
            background:
              "radial-gradient(ellipse 68% 58% at 50% -10%, rgba(255, 236, 198, 0.55) 0%, rgba(182, 230, 228, 0.22) 48%, transparent 100%)",
          }}
        />

        {/* Subtle interactive liquid-ripple over the sunlit surface */}
        <LiquidRippleOverlay
          topHex="#dff2f0"
          bottomHex="#f2f7f6"
          accentHex="#134e6f"
        />

        <div className="relative z-20 mx-auto my-auto w-full max-w-6xl py-12">
          {/* Soft sunlit reading mist behind Hero copy so drifting marine creatures never clutter typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 68% 60% at 32% 52%, rgba(242, 247, 246, 0.72) 0%, rgba(242, 247, 246, 0.32) 55%, transparent 82%)",
            }}
          />

          <div data-home-hero-copy="true" className="will-change-transform">
            {/* Oceanographic Telemetry Character Decode Eyebrow */}
            <TelemetryDecode
              text="25031116 · K70-NH · NHÂN HỌC · USSH"
              className="text-ocean-accent"
            />

            {/* Hero Staggered 2-Line Display: Italic Editorial Lead + Unbroken Full Vietnamese Name */}
            <BuoyancyLineReveal
              causticSheen="light"
              className="mt-4 font-normal text-ocean-ink"
              lines={[
                {
                  text: "Hồ sơ học tập",
                  italic: true,
                  className:
                    "text-[clamp(1.65rem,3vw,2.55rem)] opacity-85",
                },
                {
                  text: STUDENT_PROFILE.fullName,
                  italic: false,
                  className:
                    "mt-1 text-[clamp(3rem,6.6vw,6.35rem)] sm:pl-10 lg:pl-16",
                },
              ]}
            />

            <div className="mt-6 flex max-w-2xl items-center gap-3 text-[15px] leading-relaxed tracking-[0.02em] text-ocean-ink-muted sm:text-base">
              <img
                src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                alt="Logo Trường ĐH Khoa học Xã hội và Nhân văn – ĐHQGHN"
                className="h-7 w-7 shrink-0 rounded-full object-contain shadow-sm sm:h-8 sm:w-8"
              />
              <p>
                {STUDENT_PROFILE.major} · {STUDENT_PROFILE.className} ·{" "}
                {STUDENT_PROFILE.university}
              </p>
            </div>

            <p className="ocean-telemetry mt-2 text-ocean-ink-muted/85">
              0M MẶT BIỂN · {STUDENT_PROFILE.courseName} ({STUDENT_PROFILE.courseClass})
            </p>
          </div>

          <blockquote
            data-home-hero-motto="true"
            className="font-editorial mt-10 max-w-3xl text-2xl italic leading-[1.32] text-ocean-ink will-change-transform sm:text-[2.15rem]"
          >
            <BlurRevealText
              text={`“${STUDENT_PROFILE.motto}”`}
              delayMs={55}
            />
          </blockquote>
        </div>

        {/* Hairline vertical wave thread signaling scroll to dive */}
        <div
          data-home-wave-thread="true"
          className="relative z-20 mx-auto flex flex-col items-center gap-3 text-center will-change-transform"
        >
          <span className="ocean-telemetry text-[10px] text-ocean-ink-muted">
            CUỘN XUỐNG ĐỂ LẶN · 0M → -50M
          </span>
          <svg
            viewBox="0 0 12 48"
            className="animate-wave-thread h-12 w-3 text-ocean-accent"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 0 Q 2 10, 6 20 T 6 40 L 6 47"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      {/* ====================================================================
          UPPER PROFILE BAND: GLASS TELEMETRY DOSSIER (LEFT) + CHAPTERS 01-02
          INTERWOVEN WITH OVERSIZED JOURNEY METRICS (RIGHT)
          ==================================================================== */}
      <section
        data-home-upper-band="true"
        className="relative z-20 mx-auto max-w-6xl px-6 pt-12 pb-16 sm:px-10 lg:pt-18 lg:pb-20"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Column: Frosted Glass Student Telemetry Card + Portrait Cutout */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-sm border border-ocean-border-strong/70 bg-white/55 p-5 shadow-[0_24px_55px_-34px_rgba(10,31,46,0.34)] backdrop-blur-md">
                {/* Compact Telemetry Header */}
                <div className="flex items-center justify-between gap-3 border-b border-ocean-border pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                      alt="Logo USSH – ĐHQGHN"
                      className="h-7 w-7 rounded-full bg-white object-contain p-[1px] shadow-sm"
                    />
                    <div>
                      <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-ocean-accent">
                        25031116 · K70-NH
                      </p>
                      <p className="text-xs font-medium text-ocean-ink">
                        Nhân học · USSH
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-ocean-ink-muted">
                    -{liveDepthMeters}m
                  </span>
                </div>

                {/* Seamless Editorial Portrait Plate with 3D Hover Tilt (0 React re-renders) */}
                <div
                  ref={plateRef}
                  onPointerMove={handlePlatePointerMove}
                  onPointerLeave={handlePlatePointerLeave}
                  className="mt-4 transition-transform duration-500 ease-out will-change-transform"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-ocean-border/60 shadow-[0_18px_40px_-24px_rgba(10,31,46,0.32)]">
                    <img
                      data-home-plate-bg="true"
                      src={assetPath("/images/biomes/home-plate-01.jpg")}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full scale-105 object-cover object-center opacity-75 will-change-transform"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(235, 246, 245, 0.34) 0%, rgba(215, 238, 238, 0.14) 55%, rgba(12, 44, 64, 0.72) 100%)",
                      }}
                    />

                    {!avatarFailed && (
                      <img
                        data-home-plate-fg="true"
                        src={assetPath(STUDENT_PROFILE.avatarPath)}
                        alt={`Chân dung ${STUDENT_PROFILE.fullName}`}
                        onError={() => setAvatarFailed(true)}
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top drop-shadow-[0_10px_22px_rgba(8,30,44,0.28)] will-change-transform"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10, 31, 46, 0) 0%, rgba(10, 31, 46, 0.8) 100%)",
                      }}
                    />

                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3.5 text-white">
                      <span className="ocean-telemetry w-fit rounded-sm bg-[#0a1f2e]/45 px-1.5 py-0.5 text-[9px] text-white/95 backdrop-blur-[2px]">
                        PLATE 01 · 0M
                      </span>
                      <div className="drop-shadow-[0_2px_8px_rgba(4,16,28,0.85)]">
                        <p className="font-editorial text-xl leading-[1.2]">
                          {STUDENT_PROFILE.fullName}
                        </p>
                        <p className="ocean-telemetry mt-0.5 text-[9.5px] opacity-90">
                          {STUDENT_PROFILE.courseClass} · {STUDENT_PROFILE.universityShort}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Explicit Labeled Personal Information Dossier matching official student profile */}
                <div className="mt-4 border-t border-ocean-border pt-3.5">
                  <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-ocean-accent">
                    THÔNG TIN CÁ NHÂN
                  </p>
                  <dl className="mt-2.5 space-y-2 text-xs leading-snug">
                    <div className="flex items-baseline justify-between gap-2 border-b border-ocean-border/60 pb-1.5">
                      <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ocean-ink-muted">
                        Họ tên
                      </dt>
                      <dd className="text-right font-medium text-ocean-ink">
                        {STUDENT_PROFILE.fullName}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-ocean-border/60 pb-1.5">
                      <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ocean-ink-muted">
                        Mã sinh viên
                      </dt>
                      <dd className="text-right font-mono font-medium tabular-nums text-ocean-ink">
                        {STUDENT_PROFILE.studentId}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-ocean-border/60 pb-1.5">
                      <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ocean-ink-muted">
                        Trường
                      </dt>
                      <dd className="text-right font-medium text-ocean-ink">
                        Trường Đại học Khoa học Xã hội và Nhân văn
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-ocean-border/60 pb-1.5">
                      <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ocean-ink-muted">
                        Ngành học
                      </dt>
                      <dd className="text-right font-medium text-ocean-ink">
                        {STUDENT_PROFILE.major}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ocean-ink-muted">
                        Lớp học
                      </dt>
                      <dd className="text-right font-mono font-medium text-ocean-ink">
                        {STUDENT_PROFILE.className}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Minimal chapter anchor ticks */}
                <div className="mt-4 hidden space-y-1.5 border-t border-ocean-border pt-3.5 lg:block">
                  {PROFILE_CHAPTERS.map((chap, idx) => (
                    <a
                      key={chap.id}
                      href={`#${chap.id}`}
                      className={`flex items-baseline justify-between text-[12.5px] transition-colors ${
                        idx === activeChapterIdx
                          ? "font-medium text-ocean-ink"
                          : "text-ocean-ink-muted/75 hover:text-ocean-ink"
                      }`}
                    >
                      <span>{chap.fullTitle}</span>
                      <span className="font-mono text-[10px] tabular-nums text-ocean-accent">
                        {chap.depth}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Column: Chapter 01 + Oversized Journey Metrics + Chapter 02 */}
          <div className="relative lg:col-span-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-sm bg-[#f2f7f6]/58 backdrop-blur-[2px]"
            />
            {/* Chapter 01: Mục tiêu học tập */}
            <div id={PROFILE_CHAPTERS[0].id} className="scroll-mt-28">
              <ScrollReadingParagraph>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="ocean-telemetry text-ocean-accent">
                    {PROFILE_CHAPTERS[0].depth}
                  </span>
                  <span className="ocean-telemetry text-[11px] text-ocean-ink-muted">
                    01 / 04
                  </span>
                </div>
                <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-[2.7rem]">
                  <span className="italic">{PROFILE_CHAPTERS[0].italicLead}</span>{" "}
                  <span className="font-medium">{PROFILE_CHAPTERS[0].restTitle}</span>
                </h2>
                <p className="ocean-body mt-5 text-ocean-ink-muted">
                  {PROFILE_CHAPTERS[0].body}
                </p>
              </ScrollReadingParagraph>
            </div>

            {/* Oversized Journey Metrics Band interwoven inside right editorial flow */}
            <div
              data-home-metrics="true"
              aria-label="Chỉ số hành trình đại dương"
              className="relative my-14 py-9"
            >
              <div
                data-home-metric-rule="true"
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-ocean-border-strong/80"
              />
              <div
                data-home-metric-rule="true"
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px bg-ocean-border-strong/80"
              />
              <div className="grid grid-cols-3 gap-4 sm:gap-8">
                <div data-home-metric-col="true" className="will-change-transform">
                  <TabularRollingCounter
                    target={7}
                    padZero={2}
                    className="font-editorial text-[clamp(2.4rem,5.2vw,4.35rem)] font-normal leading-none text-ocean-ink"
                  />
                  <p className="ocean-telemetry mt-2 text-[10px] text-ocean-ink-muted sm:text-[11px]">
                    BÀI TẬP
                  </p>
                </div>
                <div
                  data-home-metric-col="true"
                  className="border-l border-ocean-border pl-4 will-change-transform sm:pl-8"
                >
                  <TabularRollingCounter
                    target={10}
                    padZero={2}
                    className="font-editorial text-[clamp(2.4rem,5.2vw,4.35rem)] font-normal leading-none text-ocean-ink"
                  />
                  <p className="ocean-telemetry mt-2 text-[10px] text-ocean-ink-muted sm:text-[11px]">
                    TẦNG BIỂN
                  </p>
                </div>
                <div
                  data-home-metric-col="true"
                  className="border-l border-ocean-border pl-4 will-change-transform sm:pl-8"
                >
                  <TabularRollingCounter
                    target={3800}
                    prefix="-"
                    suffix="m"
                    className="font-editorial text-[clamp(2.1rem,4.8vw,4.15rem)] font-normal leading-none text-ocean-accent"
                  />
                  <p className="ocean-telemetry mt-2 text-[10px] text-ocean-ink-muted sm:text-[11px]">
                    RÃNH VỰC SÂU
                  </p>
                </div>
              </div>
            </div>

            {/* Chapter 02: Định hướng phát triển cá nhân */}
            <div id={PROFILE_CHAPTERS[1].id} className="scroll-mt-28">
              <ScrollReadingParagraph>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="ocean-telemetry text-ocean-accent">
                    {PROFILE_CHAPTERS[1].depth}
                  </span>
                  <span className="ocean-telemetry text-[11px] text-ocean-ink-muted">
                    02 / 04
                  </span>
                </div>
                <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-[2.7rem]">
                  <span className="italic">{PROFILE_CHAPTERS[1].italicLead}</span>{" "}
                  <span className="font-medium">{PROFILE_CHAPTERS[1].restTitle}</span>
                </h2>
                <p className="ocean-body mt-5 text-ocean-ink-muted">
                  {PROFILE_CHAPTERS[1].body}
                </p>
              </ScrollReadingParagraph>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          INTERACTIVE BATHYMETRIC DIVE PROFILE (0m -> -3800m, replaces static photo)
          ==================================================================== */}
      <section
        aria-label="Mặt cắt hải đồ độ sâu 7 bài tập"
        className="relative z-20 mx-auto max-w-6xl px-6 py-6 sm:px-10"
      >
        <OceanReveal>
          <OceanDiveProfile />
        </OceanReveal>
      </section>

      {/* ====================================================================
          LOWER ASYMMETRIC EDITORIAL BAND (Chapters 03 & 04 — No 2-Col Clone)
          ==================================================================== */}
      <section
        data-home-lower-band="true"
        className="relative z-20 mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:py-22"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Chapter 03: Compact left editorial note */}
          <div
            id={PROFILE_CHAPTERS[2].id}
            data-home-chap-3="true"
            className="scroll-mt-28 will-change-transform lg:col-span-5"
          >
            <ScrollReadingParagraph>
              <div className="flex items-baseline justify-between gap-4">
                <span className="ocean-telemetry text-ocean-accent">
                  {PROFILE_CHAPTERS[2].depth}
                </span>
                <span className="ocean-telemetry text-[11px] text-ocean-ink-muted">
                  03 / 04
                </span>
              </div>
              <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-[2.45rem]">
                <span className="italic">{PROFILE_CHAPTERS[2].italicLead}</span>{" "}
                <span className="font-medium">{PROFILE_CHAPTERS[2].restTitle}</span>
              </h2>
              <p className="ocean-body mt-5 text-ocean-ink-muted">
                {PROFILE_CHAPTERS[2].body}
              </p>
            </ScrollReadingParagraph>
          </div>

          {/* Chapter 04: Offset deeper right exhibition statement */}
          <div
            id={PROFILE_CHAPTERS[3].id}
            data-home-chap-4="true"
            className="scroll-mt-28 border-t border-ocean-border pt-10 will-change-transform lg:col-span-7 lg:mt-10 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
          >
            <ScrollReadingParagraph>
              <div className="flex items-baseline justify-between gap-4">
                <span className="ocean-telemetry text-ocean-accent">
                  {PROFILE_CHAPTERS[3].depth}
                </span>
                <span className="ocean-telemetry text-[11px] text-ocean-ink-muted">
                  04 / 04
                </span>
              </div>
              <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-[2.65rem]">
                <span className="italic">{PROFILE_CHAPTERS[3].italicLead}</span>{" "}
                <span className="font-medium">{PROFILE_CHAPTERS[3].restTitle}</span>
              </h2>
              <p className="ocean-body mt-5 text-ocean-ink-muted">
                {PROFILE_CHAPTERS[3].body}
              </p>
            </ScrollReadingParagraph>
          </div>
        </div>
        <WaveDivider />
      </section>

      {/* ====================================================================
          -50M SUBMERSION THRESHOLD (Explicit Magnetic Wave Link -> /projects)
          ==================================================================== */}
      <div
        data-home-dive-cta="true"
        className="relative z-20 mx-auto flex min-h-[34vh] max-w-4xl flex-col items-center justify-center px-6 pb-20 pt-4 text-center will-change-transform"
      >
        <p className="ocean-telemetry text-ocean-accent">
          CHẠM MỐC -50M · SUBMERSION DIVE
        </p>
        <div className="mt-4">
          <MagneticWrap maxPull={4}>
            <OceanLink
              href="/projects"
              transitionStyle="submersion"
              className="group relative inline-flex items-baseline gap-3 pb-2 font-editorial text-3xl leading-[1.22] text-ocean-ink transition-colors hover:text-ocean-accent sm:text-5xl"
            >
              <span>
                <em className="italic">Lặn xuống</em> Hải trình 7 tầng độ sâu
              </span>
              <span
                aria-hidden="true"
                className="text-ocean-accent transition-transform duration-300 group-hover:translate-y-1"
              >
                ↓
              </span>
              <HoverWaveUnderline />
            </OceanLink>
          </MagneticWrap>
        </div>
        <p className="mt-4 text-sm text-ocean-ink-muted">
          Chạm vào dòng chữ trên để tiến vào Trạm Lặn Hải Lưu (-80m → -3800m).
        </p>
      </div>
    </div>
  );
}
