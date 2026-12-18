"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BIOMES, STUDENT_PROFILE } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { BlurRevealText } from "@/components/motion/OceanPrimitives";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import { LiquidRippleOverlay } from "@/components/ocean/LiquidRippleCard";
import { OceanLink } from "@/components/ocean/OceanLink";
import {
  BuoyancyHeadline,
  HoverWaveUnderline,
  MagneticWrap,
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
      className="my-14 h-3 w-full text-ocean-border-strong"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 6 Q 37.5 1, 75 6 T 150 6 T 225 6 T 300 6 T 375 6 T 450 6 T 525 6 T 600 6"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function HomeClient({ hasAvatar = false }: { hasAvatar?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(!hasAvatar);
  const { liveDepthMeters } = useOcean();

  useEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      PROFILE_CHAPTERS.forEach((chap, idx) => {
        const el = document.getElementById(chap.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveChapterIdx(idx),
          onEnterBack: () => setActiveChapterIdx(idx),
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const activeChapter = PROFILE_CHAPTERS[activeChapterIdx] ?? PROFILE_CHAPTERS[0];

  return (
    <div ref={rootRef} className="relative">
      {/* ====================================================================
          100VH OPENING — BUOYANCY HEADLINE + CAUSTIC SHEEN + TELEMETRY DECODE
          ==================================================================== */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 pb-10 pt-28 sm:px-10">
        {/* Subtle interactive liquid-ripple over the sunlit surface */}
        <LiquidRippleOverlay
          topHex="#dff2f0"
          bottomHex="#f2f7f6"
          accentHex="#134e6f"
        />

        <div className="relative z-20 mx-auto my-auto w-full max-w-6xl py-12">
          {/* Oceanographic Telemetry Character Decode Eyebrow */}
          <TelemetryDecode
            text="25031116 · K70-NH · NHÂN HỌC · USSH"
            className="text-ocean-accent"
          />

          {/* Buoyancy Word-by-Word Reveal + Caustic Light Sheen (Diacritic-Safe line-height 1.18) */}
          <BuoyancyHeadline
            text={STUDENT_PROFILE.fullName}
            className="mt-4 text-[clamp(3.15rem,7.2vw,6.75rem)] font-normal text-ocean-ink"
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

          <blockquote className="font-editorial mt-10 max-w-3xl text-2xl italic leading-[1.32] text-ocean-ink sm:text-[2.15rem]">
            <BlurRevealText
              text={`“${STUDENT_PROFILE.motto}”`}
              delayMs={55}
            />
          </blockquote>
        </div>

        {/* Hairline vertical wave thread signaling scroll to dive (NO big button!) */}
        <div className="relative z-20 mx-auto flex flex-col items-center gap-3 text-center">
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
          JOURNEY TELEMETRY ROLLING COUNTER STRIP (07 bài tập · 10 tầng biển · -3800m)
          ==================================================================== */}
      <section
        aria-label="Chỉ số hành trình đại dương"
        className="relative z-20 mx-auto max-w-6xl px-6 py-8 sm:px-10"
      >
        <div className="grid grid-cols-3 gap-4 border-y border-ocean-border py-7 sm:gap-8">
          <div>
            <TabularRollingCounter
              target={7}
              padZero={2}
              className="text-2xl font-medium text-ocean-ink sm:text-4xl"
            />
            <p className="ocean-telemetry mt-1.5 text-[10px] text-ocean-ink-muted sm:text-[11px]">
              BÀI TẬP HỌC PHẦN
            </p>
          </div>
          <div className="border-l border-ocean-border pl-4 sm:pl-8">
            <TabularRollingCounter
              target={10}
              padZero={2}
              className="text-2xl font-medium text-ocean-ink sm:text-4xl"
            />
            <p className="ocean-telemetry mt-1.5 text-[10px] text-ocean-ink-muted sm:text-[11px]">
              TẦNG SINH THÁI BIỂN
            </p>
          </div>
          <div className="border-l border-ocean-border pl-4 sm:pl-8">
            <TabularRollingCounter
              target={3800}
              prefix="-"
              suffix="m"
              className="text-2xl font-medium text-ocean-accent sm:text-4xl"
            />
            <p className="ocean-telemetry mt-1.5 text-[10px] text-ocean-ink-muted sm:text-[11px]">
              ĐỘ SÂU RÃNH VỰC
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          ASYMMETRIC 2-COLUMN EDITORIAL MAGAZINE PROFILE (SCROLL-SCRUBBED LIGHT)
          ==================================================================== */}
      <section className="relative z-20 mx-auto max-w-6xl px-6 py-14 sm:px-10 lg:py-22">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column: Live Depth + Active Section + Cutout Portrait Plate */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="ocean-telemetry text-ocean-accent">
                ĐỘ SÂU HIỆN TẠI · -{liveDepthMeters}M
              </p>
              <p className="font-editorial mt-2 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-4xl">
                <span className="italic">{activeChapter.italicLead}</span>{" "}
                <span>{activeChapter.restTitle}</span>
              </p>
              <p className="ocean-telemetry mt-1.5 text-[11px] text-ocean-ink-muted">
                {activeChapter.depth} · HỒ SƠ CÁ NHÂN
              </p>

              {/* Seamless Editorial Portrait Plate: Transparent cutout integrated naturally over sunlit surface */}
              <div className="mt-8 w-56 sm:w-64">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-ocean-border/60 shadow-[0_18px_45px_-26px_rgba(10,31,46,0.35)]">
                  {/* Soft sunlit ocean surface backdrop */}
                  <img
                    src={assetPath("/images/biomes/home-plate-01.jpg")}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full scale-105 object-cover object-center opacity-75"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(235, 246, 245, 0.36) 0%, rgba(215, 238, 238, 0.14) 55%, rgba(12, 44, 64, 0.72) 100%)",
                    }}
                  />

                  {/* Transparent cutout portrait flush to frame top & bottom so sunlit ocean glows cleanly on both sides */}
                  {!avatarFailed && (
                    <img
                      src={assetPath(STUDENT_PROFILE.avatarPath)}
                      alt={`Chân dung ${STUDENT_PROFILE.fullName}`}
                      onError={() => setAvatarFailed(true)}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top drop-shadow-[0_10px_22px_rgba(8,30,44,0.28)]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10, 31, 46, 0) 0%, rgba(10, 31, 46, 0.78) 100%)",
                    }}
                  />

                  {/* Minimal top/bottom archival plate labels */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 text-white">
                    <div className="flex items-center justify-between">
                      <span className="ocean-telemetry rounded-sm bg-[#0a1f2e]/45 px-1.5 py-0.5 text-[9px] text-white/95 backdrop-blur-[2px]">
                        PLATE 01 · 0M
                      </span>
                      <img
                        src={assetPath(STUDENT_PROFILE.usshLogoPath)}
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5 rounded-full bg-white/90 object-contain p-[1px] shadow-sm"
                      />
                    </div>
                    <div className="drop-shadow-[0_2px_8px_rgba(4,16,28,0.85)]">
                      <p className="font-editorial text-xl leading-[1.2]">
                        {STUDENT_PROFILE.fullName}
                      </p>
                      <p className="ocean-telemetry mt-0.5 text-[9.5px] opacity-90">
                        {STUDENT_PROFILE.major} · {STUDENT_PROFILE.className} · {STUDENT_PROFILE.universityShort}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Minimal index ticks (non-button subtle text anchors) */}
              <div className="mt-8 hidden space-y-2.5 border-l border-ocean-border pl-4 lg:block">
                {PROFILE_CHAPTERS.map((chap, idx) => (
                  <a
                    key={chap.id}
                    href={`#${chap.id}`}
                    className={`block text-[13px] transition-colors ${
                      idx === activeChapterIdx
                        ? "font-medium text-ocean-ink"
                        : "text-ocean-ink-muted/75 hover:text-ocean-ink"
                    }`}
                  >
                    <span className="font-mono mr-2 text-[10px] tabular-nums text-ocean-accent">
                      {chap.depth}
                    </span>
                    {chap.fullTitle}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Column: Scroll-Scrubbed Reading Light + 17px-18px Body (58ch-64ch) */}
          <div className="lg:col-span-8">
            {PROFILE_CHAPTERS.map((chap, idx) => (
              <div key={chap.id} id={chap.id} className="scroll-mt-28">
                <ScrollReadingParagraph>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="ocean-telemetry text-ocean-accent">
                      {chap.depth}
                    </span>
                    <span className="ocean-telemetry text-[11px] text-ocean-ink-muted">
                      0{idx + 1} / 04
                    </span>
                  </div>

                  <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-ocean-ink sm:text-[2.6rem]">
                    <span className="italic">{chap.italicLead}</span>{" "}
                    <span className="font-medium">{chap.restTitle}</span>
                  </h2>

                  <p className="ocean-body mt-5 text-ocean-ink-muted">
                    {chap.body}
                  </p>
                </ScrollReadingParagraph>

                {/* Scroll-distorted Curtains.js editorial ocean visual between chapter 2 & 3 */}
                {idx === 1 && (
                  <div className="my-12">
                    <CurtainsWaveImage
                      src={BIOMES.surface.imagePath}
                      alt="Ánh nắng sớm xuyên qua mặt biển tầng 0m đến -50m"
                      topHex="#d8eceb"
                      bottomHex="#134e6f"
                      accentHex="#c86446"
                      className="aspect-[16/9] w-full"
                    />
                    <p className="ocean-telemetry mt-3 text-[11px] text-ocean-ink-muted">
                      TẦNG ÁNH SÁNG (-26M) · NƠI RÙA BIỂN XANH VÀ ĐÀN CÁ LƯỚT QUA
                    </p>
                  </div>
                )}

                {idx < PROFILE_CHAPTERS.length - 1 && <WaveDivider />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          -50M SUBMERSION THRESHOLD (Explicit Magnetic Wave Link -> /projects)
          ==================================================================== */}
      <div className="relative z-20 mx-auto flex min-h-[38vh] max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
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
