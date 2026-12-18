"use client";

import React, { useEffect, useRef, useState } from "react";
import { BIOMES, PROJECTS } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { OceanLink } from "@/components/ocean/OceanLink";
import { CurtainsWaveImage } from "@/components/ocean/CurtainsWaveImage";
import {
  BuoyancyLineReveal,
  HoverWaveUnderline,
  InteractiveGhostDepth,
  MagneticWrap,
  OceanReveal,
} from "@/components/typography/KineticTypography";

const BAI2_TOP_SCORES = [
  { score: "23/25", label: "Ó Briain (2018)" },
  { score: "21/25", label: "Michaud & Turner" },
  { score: "20/25", label: "Anekjumnongporn" },
] as const;

const BAI4_STREAM_NODES = [
  { name: "Sheets", role: "Theo dõi 5 cột" },
  { name: "Docs", role: "Thảo luận trực tuyến" },
  { name: "Drive", role: "Kho 4 thư mục" },
  { name: "Zalo", role: "Điều phối nhanh" },
] as const;

const BAI6_SEVEN_POINTS = [
  { n: "01", x: 14, y: 74 },
  { n: "02", x: 24, y: 42 },
  { n: "03", x: 37, y: 20 },
  { n: "04", x: 50, y: 12 },
  { n: "05", x: 63, y: 20 },
  { n: "06", x: 76, y: 42 },
  { n: "07", x: 86, y: 74 },
] as const;

function DepthConnector({
  fromLabel,
  toLabel,
  zoneLabel,
  accentHex,
}: {
  fromLabel: string;
  toLabel: string;
  zoneLabel: string;
  accentHex: string;
}) {
  return (
    <li aria-hidden="true" className="list-none py-8 sm:py-12">
      <div className="flex flex-col items-center justify-center gap-2.5 text-center">
        <span
          className="h-1.5 w-1.5 rounded-full opacity-75"
          style={{
            backgroundColor: accentHex,
            boxShadow: `0 0 8px ${accentHex}`,
          }}
        />
        <span
          className="block h-10 w-px sm:h-12"
          style={{
            backgroundImage: `linear-gradient(180deg, ${accentHex}99 0%, ${accentHex}28 100%)`,
          }}
        />
        <p className="font-mono text-[10px] tracking-[0.16em] text-ocean-ink-muted/85">
          <span>{fromLabel}</span>
          <span className="mx-2" style={{ color: accentHex }}>
            ↓
          </span>
          <span style={{ color: accentHex }}>{toLabel}</span>
          <span className="hidden sm:inline"> · {zoneLabel}</span>
        </p>
        <span
          className="block h-10 w-px sm:h-12"
          style={{
            backgroundImage: `linear-gradient(180deg, ${accentHex}28 0%, ${accentHex}aa 100%)`,
          }}
        />
        <span
          className="h-2 w-2 rounded-full"
          style={{
            backgroundColor: accentHex,
            boxShadow: `0 0 12px ${accentHex}`,
          }}
        />
      </div>
    </li>
  );
}

/**
 * Page 2 (`/projects`): Trạm Lặn Hải Lưu (-80m -> -3800m)
 * 7 Lessons = 7 Distinct Museum-Editorial Compositions (ZERO repetitive 2-column blocks):
 *  - Bài 1 (-80m): Full-width cinematic banner with bottom-left typography & illuminated branching perimeter strokes
 *  - Bài 2 (-180m) & Bài 3 (-450m): Asymmetric staggered dual-proportion pair (Tall vertical poster w/ 23/25·21/25·20/25 + Right-offset widescreen with differential scroll drift)
 *  - Bài 4 (-750m): Full-width horizontal current band with 4 connected luminous nodes (Sheets · Docs · Drive · Zalo)
 *  - Bài 5 (-1200m): Large centered gallery with overlapping display headline & cursor-tracking bioluminescent halo
 *  - Bài 6 (-2400m): Symmetrical minimalist abyssal sanctum with interactive cursor spotlight & 7 orbital integrity points
 *  - Bài 7 (-3800m): Dual-tone hydrothermal contrast split (Warm Amber Tuổi Trẻ Online vs. Cold Cyan Báo Nhân Dân)
 */
export function ProjectsAtlasClient() {
  const { setAmbientBiomeId, setAtlasLiveDepth, scrollProgress } = useOcean();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [pointerShift, setPointerShift] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [bai7Side, setBai7Side] = useState<"left" | "right" | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const listRef = useRef<HTMLOListElement>(null);
  const bai5GlowRef = useRef<HTMLDivElement>(null);
  const bai6SpotRef = useRef<HTMLDivElement>(null);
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

  // Continuously interpolate live depth rail directly from the specimen centered in viewport (-80m -> -3800m)
  useEffect(() => {
    const computeCenteredDepth = () => {
      const list = listRef.current;
      if (!list) return;
      const items = Array.from(
        list.querySelectorAll<HTMLElement>("[data-specimen-depth]")
      );
      if (!items.length) return;

      const midY = window.innerHeight * 0.5;
      const centers = items
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            y: r.top + r.height * 0.5,
            depth: Number(el.dataset.specimenDepth || 80),
          };
        })
        .sort((a, b) => a.depth - b.depth);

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

  const [p1, p2, p3, p4, p5, p6, p7] = PROJECTS;
  const b1 = BIOMES[p1.biomeId];
  const b2 = BIOMES[p2.biomeId];
  const b3 = BIOMES[p3.biomeId];
  const b4 = BIOMES[p4.biomeId];
  const b5 = BIOMES[p5.biomeId];
  const b6 = BIOMES[p6.biomeId];
  const b7 = BIOMES[p7.biomeId];

  // Subtle differential parallax offset for Bài 3 relative to Bài 2 on desktop
  const bai3ScrollOffset = reducedMotion
    ? 0
    : Math.max(-28, Math.min(28, (0.28 - scrollProgress) * 90));

  return (
    <div className="relative z-20 mx-auto max-w-6xl overflow-x-clip px-6 pb-24 pt-32 sm:px-10 sm:pt-36">
      {/* Staggered 2-Line Editorial Display Opening */}
      <header className="max-w-4xl">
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
          Bảy bài tập học phần trình bày theo bảy nhịp kiến trúc đại dương khác
          biệt — từ rạn san hô nông (-80m) xuống miệng phun thủy nhiệt (-3800m).
          Rê chuột để cảm nhận ánh sáng từng tầng biển; chạm thẳng để mở hồ sơ
          nguyên bản.
        </p>
      </header>

      {/* ====================================================================
          7 DISTINCT MUSEUM-EDITORIAL COMPOSITIONS WITH CLEAN DEPTH TETHERS
          ==================================================================== */}
      <div className="relative mt-20">
        <ol ref={listRef} className="relative z-10">
        {/* ------------------------------------------------------------------
            BÀI 1 (-80m): FULL-WIDTH CINEMATIC BANNER + ILLUMINATED BRANCH LINES
           ------------------------------------------------------------------ */}
        <li data-specimen-depth={p1.depthMeters} className="relative">
          <InteractiveGhostDepth
            label={p1.depthLabel}
            isFocused={hoveredSlug === p1.slug}
            alignRight
            pointerOffset={pointerShift}
          />

          <OceanLink
            href={p1.route}
            transitionStyle="portal"
            portalImagePath={p1.imagePath}
            onMouseEnter={() => handleSpecimenEnter(p1.slug, p1.biomeId)}
            onMouseLeave={handleSpecimenLeave}
            onPointerMove={handleSpecimenMove}
            className="group relative block overflow-hidden rounded-sm border border-white/15 bg-[#071926] shadow-[0_32px_80px_-42px_rgba(2,10,18,0.85)]"
          >
            <div className="relative min-h-[420px] w-full sm:aspect-[21/9] sm:min-h-[450px]">
              <CurtainsWaveImage
                src={p1.imagePath}
                alt={`${p1.title} — ${p1.zoneName}`}
                topHex={b1.threeColors.bg}
                bottomHex={b1.threeColors.fog}
                accentHex={b1.threeColors.accent}
                className="absolute inset-0 h-full w-full"
              />

              {/* Deep legibility scrim anchored at bottom-left */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    "linear-gradient(15deg, rgba(4, 15, 25, 0.94) 0%, rgba(6, 22, 34, 0.72) 44%, rgba(6, 22, 34, 0.22) 78%, rgba(4, 15, 25, 0.35) 100%)",
                }}
              />

              {/* Delicate perimeter coral/directory branching hairline SVG illuminated on hover */}
              <svg
                viewBox="0 0 1200 520"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                fill="none"
              >
                {/* Top-right file-tree / coral branch strokes */}
                <path
                  d="M 1184 20 L 1184 185 M 1184 72 L 1095 72 L 1068 98 M 1184 128 L 1126 128 L 1106 148 M 960 20 L 1184 20"
                  stroke={b1.threeColors.accent}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  style={{
                    opacity: hoveredSlug === p1.slug ? 0.92 : 0.28,
                    filter:
                      hoveredSlug === p1.slug
                        ? `drop-shadow(0 0 8px ${b1.threeColors.accent})`
                        : "none",
                  }}
                />
                {/* Left vertical branch rail */}
                <path
                  d="M 20 28 L 20 492 M 20 220 L 58 220 M 20 320 L 42 320"
                  stroke={b1.threeColors.accent}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  style={{
                    opacity: hoveredSlug === p1.slug ? 0.85 : 0.22,
                    filter:
                      hoveredSlug === p1.slug
                        ? `drop-shadow(0 0 6px ${b1.threeColors.accent})`
                        : "none",
                  }}
                />
                <circle
                  cx="1068"
                  cy="98"
                  r="3"
                  fill={b1.threeColors.accent}
                  className="transition-opacity duration-500"
                  style={{ opacity: hoveredSlug === p1.slug ? 1 : 0.35 }}
                />
                <circle
                  cx="1106"
                  cy="148"
                  r="2.5"
                  fill={b1.threeColors.secondary}
                  className="transition-opacity duration-500"
                  style={{ opacity: hoveredSlug === p1.slug ? 1 : 0.3 }}
                />
              </svg>

              {/* Top-right subtle archival coordinate */}
              <div className="pointer-events-none absolute right-6 top-6 z-20 hidden text-right sm:block">
                <p className="ocean-telemetry text-[10px] text-[#9be0ec]">
                  D:\ThucHanh_NguyenAnhHong\
                </p>
                <p className="ocean-telemetry mt-1 text-[9.5px] text-white/65">
                  12 BƯỚC · WINDOWS FILE EXPLORER
                </p>
              </div>

              {/* Bottom-left delicate exhibition typography */}
              <div className="relative z-20 flex h-full min-h-[420px] flex-col justify-end p-6 sm:min-h-[450px] sm:p-11">
                <div className="max-w-xl">
                  <p className="ocean-telemetry text-[#7adbe5]">
                    01 / 07 · {p1.depthLabel} · {p1.zoneName}
                  </p>

                  <h2 className="font-editorial mt-3 text-[clamp(2.15rem,4.4vw,3.6rem)] font-normal leading-[1.18] text-white transition-colors duration-300 group-hover:text-[#ecfbfe]">
                    <span className="italic">Máy tính</span>{" "}
                    <span className="font-medium">và các thiết bị ngoại vi</span>
                  </h2>

                  <p className="mt-3 text-[15.5px] leading-[1.7] text-[#d3e6ef]">
                    {p1.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="ocean-telemetry text-[10.5px] text-white/65">
                      {p1.code} · {p1.species}
                    </span>
                    <span className="relative inline-flex items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7adbe5]">
                      <span>Mở hồ sơ gốc</span>
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1.5"
                      >
                        →
                      </span>
                      <HoverWaveUnderline />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </OceanLink>
        </li>

        <DepthConnector
          fromLabel="-80m"
          toLabel="-180m / -450m"
          zoneLabel="RỪNG TẢO BẸ & VÙNG CHẠNG VẠNG"
          accentHex={b2.threeColors.accent}
        />

        {/* ------------------------------------------------------------------
            BÀI 2 (-180m) & BÀI 3 (-450m): ASYMMETRIC STAGGERED DUAL-PROPORTION
            Bài 2: Tall Vertical Museum Poster w/ 23/25 · 21/25 · 20/25
            Bài 3: Right-Offset Horizontal Frame w/ Differential Scroll Speed
           ------------------------------------------------------------------ */}
        <li className="list-none">
          <div className="grid gap-20 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* BÀI 2 (-180m): Tall Vertical Museum Poster */}
            <div
              data-specimen-depth={p2.depthMeters}
              className="relative lg:col-span-5"
            >
              <InteractiveGhostDepth
                label={p2.depthLabel}
                isFocused={hoveredSlug === p2.slug}
                pointerOffset={pointerShift}
              />

              <OceanLink
                href={p2.route}
                transitionStyle="portal"
                portalImagePath={p2.imagePath}
                onMouseEnter={() => handleSpecimenEnter(p2.slug, p2.biomeId)}
                onMouseLeave={handleSpecimenLeave}
                onPointerMove={handleSpecimenMove}
                className="group relative block"
              >
                <div className="relative overflow-hidden rounded-sm border border-white/15 bg-[#081d1a] shadow-[0_28px_70px_-38px_rgba(2,12,10,0.85)]">
                  <CurtainsWaveImage
                    src={p2.imagePath}
                    alt={`${p2.title} — ${p2.zoneName}`}
                    topHex={b2.threeColors.bg}
                    bottomHex={b2.threeColors.fog}
                    accentHex={b2.threeColors.accent}
                    className="aspect-[3/4] w-full"
                  />
                  {/* Soft bottom gradient for the 3 score milestones */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, rgba(5, 22, 19, 0.92) 72%, rgba(4, 18, 16, 0.98) 100%)",
                    }}
                  />

                  {/* Top museum poster tag */}
                  <div className="pointer-events-none absolute left-4 top-4 z-20">
                    <span className="ocean-telemetry rounded-sm bg-[#061a17]/75 px-2.5 py-1 text-[10px] text-[#7de0c2] backdrop-blur-sm">
                      02 / 07 · {p2.depthLabel} · {p2.zoneName}
                    </span>
                  </div>

                  {/* 3 Highlighted Academic Score Milestones inside poster foot */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-5">
                    <p className="ocean-telemetry text-[9.5px] text-[#dfba72]">
                      THANG 25 ĐIỂM · 3 NGUỒN DẪN ĐẦU
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/15 pt-3">
                      {BAI2_TOP_SCORES.map((item) => (
                        <div key={item.score}>
                          <p className="font-mono text-base font-semibold tabular-nums text-[#7de0c2] sm:text-lg">
                            {item.score}
                          </p>
                          <p className="mt-0.5 truncate text-[10.5px] text-white/75">
                            {item.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Editorial museum caption below vertical poster */}
                <div className="mt-6 pr-2">
                  <h2 className="font-editorial text-3xl font-normal leading-[1.2] text-white transition-colors duration-300 group-hover:text-[#d9f7ee] sm:text-[2.35rem]">
                    <span className="italic">Khai thác</span>{" "}
                    <span className="font-medium">dữ liệu và thông tin</span>
                  </h2>
                  <p className="mt-3 text-[15.5px] leading-[1.7] text-[#c7ddd8]">
                    {p2.subtitle}
                  </p>
                  <span className="relative mt-4 inline-flex items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7de0c2]">
                    <span>Mở hồ sơ gốc</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1.5"
                    >
                      →
                    </span>
                    <HoverWaveUnderline />
                  </span>
                </div>
              </OceanLink>
            </div>

            {/* BÀI 3 (-450m): Right-Offset Horizontal Frame with Differential Scroll Drift */}
            <div
              data-specimen-depth={p3.depthMeters}
              className="relative lg:col-span-7 lg:mt-40"
              style={{
                transform: `translate3d(0, ${bai3ScrollOffset.toFixed(1)}px, 0)`,
                transition: "transform 160ms linear",
              }}
            >
              <InteractiveGhostDepth
                label={p3.depthLabel}
                isFocused={hoveredSlug === p3.slug}
                alignRight
                pointerOffset={pointerShift}
              />

              <OceanLink
                href={p3.route}
                transitionStyle="portal"
                portalImagePath={p3.imagePath}
                onMouseEnter={() => handleSpecimenEnter(p3.slug, p3.biomeId)}
                onMouseLeave={handleSpecimenLeave}
                onPointerMove={handleSpecimenMove}
                className="group relative block"
              >
                <div className="overflow-hidden rounded-sm border border-white/15 bg-[#091b2e] shadow-[0_30px_75px_-40px_rgba(2,10,20,0.9)]">
                  <CurtainsWaveImage
                    src={p3.imagePath}
                    alt={`${p3.title} — ${p3.zoneName}`}
                    topHex={b3.threeColors.bg}
                    bottomHex={b3.threeColors.fog}
                    accentHex={b3.threeColors.accent}
                    className="aspect-[16/10] w-full"
                  />
                </div>

                {/* Right-aligned twilight editorial block */}
                <div className="mt-6 lg:pl-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="ocean-telemetry text-[#78d2e4]">
                      03 / 07 · {p3.depthLabel} · {p3.zoneName}
                    </p>
                    <p className="ocean-telemetry text-[10px] text-[#e8a85a]">
                      CƠ BẢN → CẢI TIẾN → NÂNG CAO
                    </p>
                  </div>

                  <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-white transition-colors duration-300 group-hover:text-[#e4f7fc] sm:text-[2.65rem]">
                    <span className="italic">Tổng quan</span>{" "}
                    <span className="font-medium">về trí tuệ nhân tạo</span>
                  </h2>

                  <p className="mt-3 max-w-xl text-[15.5px] leading-[1.7] text-[#cbe0ec]">
                    {p3.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="ocean-telemetry text-[10.5px] text-white/60">
                      {p3.code} · Google Gemini · 5 kỹ thuật
                    </span>
                    <span className="relative inline-flex items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#78d2e4]">
                      <span>Mở hồ sơ gốc</span>
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1.5"
                      >
                        →
                      </span>
                      <HoverWaveUnderline />
                    </span>
                  </div>
                </div>
              </OceanLink>
            </div>
          </div>
        </li>

        <DepthConnector
          fromLabel="-450m"
          toLabel="-750m"
          zoneLabel="DÒNG HẢI LƯU HỢP LƯU"
          accentHex={b4.threeColors.accent}
        />

        {/* ------------------------------------------------------------------
            BÀI 4 (-750m): FULL-WIDTH HORIZONTAL CURRENT BAND + 4 LUMINOUS NODES
           ------------------------------------------------------------------ */}
        <li data-specimen-depth={p4.depthMeters} className="relative">
          <OceanReveal>
          <InteractiveGhostDepth
            label={p4.depthLabel}
            isFocused={hoveredSlug === p4.slug}
            pointerOffset={pointerShift}
          />

          <OceanLink
            href={p4.route}
            transitionStyle="portal"
            portalImagePath={p4.imagePath}
            onMouseEnter={() => handleSpecimenEnter(p4.slug, p4.biomeId)}
            onMouseLeave={handleSpecimenLeave}
            onPointerMove={handleSpecimenMove}
            className="group relative block overflow-hidden rounded-sm border border-white/15 bg-[#08192b] shadow-[0_32px_80px_-42px_rgba(2,10,20,0.9)]"
          >
            {/* Full-width deep-current photo backdrop */}
            <CurtainsWaveImage
              src={p4.imagePath}
              alt={`${p4.title} — ${p4.zoneName}`}
              topHex={b4.threeColors.bg}
              bottomHex={b4.threeColors.fog}
              accentHex={b4.threeColors.accent}
              className="absolute inset-0 h-full w-full"
              imgClassName="opacity-55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  "linear-gradient(95deg, rgba(6, 20, 35, 0.94) 0%, rgba(8, 25, 42, 0.78) 52%, rgba(6, 20, 35, 0.92) 100%)",
              }}
            />

            <div className="relative z-20 flex flex-col justify-between gap-10 p-6 sm:p-11">
              {/* Top editorial row */}
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="ocean-telemetry text-[#6ec4d2]">
                    04 / 07 · {p4.depthLabel} · {p4.zoneName}
                  </p>
                  <h2 className="font-editorial mt-3 text-3xl font-normal leading-[1.2] text-white sm:text-[2.85rem]">
                    <span className="italic">Giao tiếp</span>{" "}
                    <span className="font-medium">và hợp tác trong môi trường số</span>
                  </h2>
                  <p className="mt-3 text-[15.5px] leading-[1.7] text-[#cfe2ee]">
                    {p4.subtitle}
                  </p>
                </div>

                <span className="relative inline-flex w-fit shrink-0 items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6ec4d2]">
                  <span>Mở hồ sơ gốc</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                  <HoverWaveUnderline />
                </span>
              </div>

              {/* 4 Connected Current Nodes (Sheets · Docs · Drive · Zalo) */}
              <div className="relative pt-4">
                {/* Sweeping connecting current SVG behind the 4 nodes */}
                <svg
                  viewBox="0 0 1000 60"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-[26px] hidden h-10 w-full sm:block"
                  fill="none"
                >
                  <path
                    d="M 50 30 C 210 6, 330 54, 500 30 C 670 6, 790 54, 950 30"
                    stroke="rgba(142, 207, 217, 0.25)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M 50 30 C 210 6, 330 54, 500 30 C 670 6, 790 54, 950 30"
                    stroke={b4.threeColors.accent}
                    strokeWidth="2"
                    strokeLinecap="round"
                    className={
                      hoveredSlug === p4.slug && !reducedMotion
                        ? "ocean-current-dash transition-opacity duration-500"
                        : "transition-opacity duration-500"
                    }
                    style={{
                      opacity: hoveredSlug === p4.slug ? 0.95 : 0.28,
                      filter:
                        hoveredSlug === p4.slug
                          ? `drop-shadow(0 0 8px ${b4.threeColors.accent})`
                          : "none",
                    }}
                  />
                </svg>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
                  {BAI4_STREAM_NODES.map((node, idx) => (
                    <div
                      key={node.name}
                      className="relative flex flex-col items-start rounded-sm border border-white/12 bg-[#071828]/75 px-4 py-3.5 backdrop-blur-sm transition-all duration-500 group-hover:border-[#6ec4d2]/55"
                      style={{
                        transitionDelay: `${idx * 45}ms`,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full transition-all duration-500"
                          style={{
                            backgroundColor:
                              idx % 2 === 0
                                ? b4.threeColors.accent
                                : b4.threeColors.secondary,
                            boxShadow:
                              hoveredSlug === p4.slug
                                ? `0 0 12px ${
                                    idx % 2 === 0
                                      ? b4.threeColors.accent
                                      : b4.threeColors.secondary
                                  }`
                                : "none",
                          }}
                        />
                        <span className="font-mono text-xs font-semibold tracking-[0.14em] text-white">
                          {node.name}
                        </span>
                      </div>
                      <span className="mt-1.5 text-xs text-[#b5d2e0]">
                        {node.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </OceanLink>
          </OceanReveal>
        </li>

        <DepthConnector
          fromLabel="-750m"
          toLabel="-1200m"
          zoneLabel="VƯỜN SỨA PHÁT QUANG"
          accentHex={b5.threeColors.accent}
        />

        {/* ------------------------------------------------------------------
            BÀI 5 (-1200m): LARGE CENTERED GALLERY + OVERLAPPING HEADLINE
            + POINTER-TRACKING BIOLUMINESCENT HALO
           ------------------------------------------------------------------ */}
        <li data-specimen-depth={p5.depthMeters} className="relative">
          <OceanReveal>
          <InteractiveGhostDepth
            label={p5.depthLabel}
            isFocused={hoveredSlug === p5.slug}
            pointerOffset={pointerShift}
          />

          <OceanLink
            href={p5.route}
            transitionStyle="portal"
            portalImagePath={p5.imagePath}
            onMouseEnter={() => {
              handleSpecimenEnter(p5.slug, p5.biomeId);
              if (bai5GlowRef.current) bai5GlowRef.current.style.opacity = "0.9";
            }}
            onMouseLeave={() => {
              handleSpecimenLeave();
              if (bai5GlowRef.current) bai5GlowRef.current.style.opacity = "0.35";
            }}
            onPointerMove={(e) => {
              handleSpecimenMove(e);
              if (e.pointerType === "touch" || !bai5GlowRef.current) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const gx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
              const gy = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
              bai5GlowRef.current.style.background = `radial-gradient(circle 340px at ${gx.toFixed(
                1
              )}% ${gy.toFixed(
                1
              )}%, rgba(93, 196, 212, 0.34) 0%, rgba(229, 185, 111, 0.16) 42%, transparent 74%)`;
            }}
            className="group relative mx-auto block max-w-4xl py-4"
          >
            {/* Dynamic cursor-tracking bioluminescent Aurelia aura behind the gallery (0 React re-renders) */}
            <div
              ref={bai5GlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full transition-opacity duration-500 sm:-inset-10"
              style={{
                opacity: 0.35,
                background:
                  "radial-gradient(circle 340px at 50% 50%, rgba(93, 196, 212, 0.34) 0%, rgba(229, 185, 111, 0.16) 42%, transparent 74%)",
                filter: "blur(24px)",
              }}
            />

            {/* Top centered telemetry eyebrow */}
            <div className="relative z-20 mb-4 flex items-center justify-between gap-4 px-1">
              <p className="ocean-telemetry text-[#7adbe8]">
                05 / 07 · {p5.depthLabel} · {p5.zoneName}
              </p>
              <p className="ocean-telemetry hidden text-[10px] text-[#e5b96f] sm:block">
                CHATGPT · MICROSOFT DESIGNER · CANVA
              </p>
            </div>

            {/* Centered large gallery artwork */}
            <div className="relative z-10 overflow-hidden rounded-sm border border-white/15 bg-[#061820] shadow-[0_36px_90px_-42px_rgba(2,12,18,0.92)]">
              <CurtainsWaveImage
                src={p5.imagePath}
                alt={`${p5.title} — ${p5.zoneName}`}
                topHex={b5.threeColors.bg}
                bottomHex={b5.threeColors.fog}
                accentHex={b5.threeColors.accent}
                className="aspect-[16/10] w-full"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 0%, rgba(6, 22, 30, 0.88) 100%)",
                }}
              />
            </div>

            {/* Monumental Display Headline overlapping across the bottom frame edge */}
            <div className="relative z-20 mx-auto -mt-10 max-w-3xl px-4 text-center sm:-mt-14 sm:px-6">
              <h2 className="font-editorial text-[clamp(2.35rem,5vw,4rem)] font-normal leading-[1.14] text-white drop-shadow-[0_10px_28px_rgba(3,12,18,0.95)] transition-colors duration-300 group-hover:text-[#e7fbfe]">
                <span className="italic">Sáng tạo</span> nội dung số
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-[15.5px] leading-[1.7] text-[#cbe3ec]">
                {p5.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <span className="ocean-telemetry text-[10.5px] text-white/60">
                  {p5.code} · {p5.species}
                </span>
                <span className="relative inline-flex items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7adbe8]">
                  <span>Mở hồ sơ gốc</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                  <HoverWaveUnderline />
                </span>
              </div>
            </div>
          </OceanLink>
          </OceanReveal>
        </li>

        <DepthConnector
          fromLabel="-1200m"
          toLabel="-2400m"
          zoneLabel="RÃNH VỰC LIÊM CHÍNH"
          accentHex={b6.threeColors.accent}
        />

        {/* ------------------------------------------------------------------
            BÀI 6 (-2400m): SYMMETRICAL MINIMALIST ABYSSAL SANCTUM
            + CURSOR SPOTLIGHT + 7 LUMINOUS INTEGRITY PRINCIPLE POINTS
           ------------------------------------------------------------------ */}
        <li data-specimen-depth={p6.depthMeters} className="relative">
          <OceanReveal>
          <InteractiveGhostDepth
            label={p6.depthLabel}
            isFocused={hoveredSlug === p6.slug}
            alignRight
            pointerOffset={pointerShift}
          />

          <OceanLink
            href={p6.route}
            transitionStyle="portal"
            portalImagePath={p6.imagePath}
            onMouseEnter={() => {
              handleSpecimenEnter(p6.slug, p6.biomeId);
              if (bai6SpotRef.current) bai6SpotRef.current.style.opacity = "1";
            }}
            onMouseLeave={() => {
              handleSpecimenLeave();
              if (bai6SpotRef.current) bai6SpotRef.current.style.opacity = "0.25";
            }}
            onPointerMove={(e) => {
              handleSpecimenMove(e);
              if (e.pointerType === "touch" || !bai6SpotRef.current) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const sx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
              const sy = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
              bai6SpotRef.current.style.background = `radial-gradient(circle 250px at ${sx.toFixed(
                1
              )}% ${sy.toFixed(
                1
              )}%, rgba(226, 185, 121, 0.26) 0%, rgba(103, 199, 216, 0.12) 44%, transparent 72%)`;
            }}
            className="group relative block overflow-hidden rounded-sm border border-white/14 bg-[#050e18] shadow-[0_36px_90px_-42px_rgba(1,6,12,0.95)]"
          >
            <div className="relative flex min-h-[440px] flex-col items-center justify-center px-6 py-16 text-center sm:min-h-[490px] sm:px-14">
              {/* Moody Abyssal Backdrop Image */}
              <CurtainsWaveImage
                src={p6.imagePath}
                alt={`${p6.title} — ${p6.zoneName}`}
                topHex={b6.threeColors.bg}
                bottomHex={b6.threeColors.fog}
                accentHex={b6.threeColors.accent}
                enableTilt={false}
                className="absolute inset-0 h-full w-full"
                imgClassName="opacity-35 transition-opacity duration-700 group-hover:opacity-50"
              />

              {/* Abyssal Dark Veil + Cursor Spotlight Beam revealing sonar contours (0 React re-renders) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    "radial-gradient(ellipse 75% 75% at 50% 50%, rgba(5, 15, 26, 0.58) 0%, rgba(4, 11, 20, 0.92) 82%)",
                }}
              />
              <div
                ref={bai6SpotRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
                style={{
                  opacity: 0.25,
                  background:
                    "radial-gradient(circle 250px at 50% 50%, rgba(226, 185, 121, 0.26) 0%, rgba(103, 199, 216, 0.12) 44%, transparent 72%)",
                  mixBlendMode: "screen",
                }}
              />

              {/* Symmetrical Arc of 7 Luminous Integrity Points */}
              <svg
                viewBox="0 0 1000 480"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                fill="none"
              >
                <path
                  d="M 140 355 A 390 310 0 0 1 860 355"
                  stroke="rgba(226, 185, 121, 0.22)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                {BAI6_SEVEN_POINTS.map((pt) => (
                  <g key={pt.n}>
                    <circle
                      cx={pt.x * 10}
                      cy={pt.y * 4.8}
                      r={hoveredSlug === p6.slug ? 12 : 7}
                      fill="rgba(226, 185, 121, 0.16)"
                      className="transition-all duration-700"
                    />
                    <circle
                      cx={pt.x * 10}
                      cy={pt.y * 4.8}
                      r="3.2"
                      fill="#e8c78a"
                      style={{
                        filter:
                          hoveredSlug === p6.slug
                            ? "drop-shadow(0 0 8px #e2b979)"
                            : "none",
                      }}
                    />
                  </g>
                ))}
              </svg>

              {/* Centered Minimalist Abyssal Typography */}
              <div className="relative z-20 mx-auto max-w-2xl">
                <p className="ocean-telemetry text-[#e8c78a]">
                  06 / 07 · {p6.depthLabel} · {p6.zoneName}
                </p>

                <h2 className="font-editorial mt-4 text-[clamp(2.1rem,4.3vw,3.45rem)] font-normal leading-[1.2] text-white">
                  <span className="italic">An toàn</span>{" "}
                  <span className="font-medium">và liêm chính học thuật trong môi trường số</span>
                </h2>

                <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-[1.72] text-[#d0e1ec]">
                  {p6.subtitle}
                </p>

                {/* Minimal 7-Principle Luminous Pip Strip */}
                <div className="mt-7 flex items-center justify-center gap-3">
                  {BAI6_SEVEN_POINTS.map((pt) => (
                    <span
                      key={pt.n}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#e2b979]/35 bg-[#081726]/80 font-mono text-[9.5px] text-[#e8c78a] transition-all duration-500 group-hover:border-[#e2b979]/80 group-hover:shadow-[0_0_12px_rgba(226,185,121,0.45)]"
                    >
                      {pt.n}
                    </span>
                  ))}
                </div>
                <p className="ocean-telemetry mt-2.5 text-[9.5px] text-white/60">
                  7 NGUYÊN TẮC AI CÓ TRÁCH NHIỆM · RÊ CHUỘT SOI RÃNH VỰC
                </p>

                <div className="mt-6">
                  <span className="relative inline-flex items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#e8c78a]">
                    <span>Mở hồ sơ gốc</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1.5"
                    >
                      →
                    </span>
                    <HoverWaveUnderline />
                  </span>
                </div>
              </div>
            </div>
          </OceanLink>
          </OceanReveal>
        </li>

        <DepthConnector
          fromLabel="-2400m"
          toLabel="-3800m"
          zoneLabel="MIỆNG PHUN THỦY NHIỆT · BONUS"
          accentHex={b7.threeColors.accent}
        />

        {/* ------------------------------------------------------------------
            BÀI 7 BONUS (-3800m): DUAL-TONE CONTRAST SPLIT FRAME
            Warm Hydrothermal Amber (Tuổi Trẻ Online) vs Cold Cyan (Báo Nhân Dân)
           ------------------------------------------------------------------ */}
        <li data-specimen-depth={p7.depthMeters} className="relative">
          <OceanReveal>
          <InteractiveGhostDepth
            label={p7.depthLabel}
            isFocused={hoveredSlug === p7.slug}
            alignRight
            pointerOffset={pointerShift}
          />

          <OceanLink
            href={p7.route}
            transitionStyle="portal"
            portalImagePath={p7.imagePath}
            onMouseEnter={() => handleSpecimenEnter(p7.slug, p7.biomeId)}
            onMouseLeave={() => {
              handleSpecimenLeave();
              setBai7Side(null);
            }}
            onPointerMove={handleSpecimenMove}
            className="group relative block overflow-hidden rounded-sm border border-white/15 bg-[#06121b] shadow-[0_36px_90px_-42px_rgba(1,6,12,0.95)]"
          >
            {/* Hydrothermal / Press Discourse Backdrop */}
            <CurtainsWaveImage
              src={p7.imagePath}
              alt={`${p7.title} — ${p7.zoneName}`}
              topHex={b7.threeColors.bg}
              bottomHex={b7.threeColors.fog}
              accentHex={b7.threeColors.accent}
              enableTilt={false}
              className="absolute inset-0 h-full w-full"
              imgClassName="opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-[#051018]/78"
            />

            {/* Top Unified Title Crest */}
            <div className="relative z-20 border-b border-white/12 px-6 py-7 sm:px-10 sm:py-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="ocean-telemetry text-[#e7a06c]">
                    07 / 07 · {p7.depthLabel} · {p7.zoneName} · BONUS
                  </p>
                  <h2 className="font-editorial mt-2.5 text-3xl font-normal leading-[1.2] text-white sm:text-[2.75rem]">
                    <span className="italic">AI trong</span>{" "}
                    <span className="font-medium">Khoa học Xã hội và Nhân văn</span>
                  </h2>
                </div>
                <span className="relative inline-flex w-fit shrink-0 items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#e7a06c]">
                  <span>Mở hồ sơ gốc</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                  <HoverWaveUnderline />
                </span>
              </div>
            </div>

            {/* Dual-Tone Split Contrast Panels */}
            <div className="relative z-20 grid divide-y divide-white/12 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {/* LEFT: Warm Hydrothermal Amber — Tuổi Trẻ Online */}
              <div
                onMouseEnter={() => setBai7Side("left")}
                className={`relative overflow-hidden p-7 transition-all duration-500 sm:p-10 ${
                  bai7Side === "right" ? "opacity-50" : "opacity-100"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: bai7Side === "left" ? 0.95 : 0.42,
                    background:
                      "radial-gradient(ellipse 90% 80% at 15% 85%, rgba(217, 130, 75, 0.36) 0%, rgba(168, 82, 38, 0.14) 50%, transparent 82%)",
                  }}
                />
                <div className="relative z-10">
                  <p className="ocean-telemetry text-[10.5px] text-[#f0aa78]">
                    LUỒNG NHIỆT HỔ PHÁCH · KHẨN CẤP
                  </p>
                  <h3 className="font-editorial mt-3 text-2xl italic text-white sm:text-3xl">
                    Tuổi Trẻ Online
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.7] text-[#e7d8cc]">
                    Nhấn mạnh cảm xúc hiện trường, tình trạng cô lập, ngập sâu
                    và tính cấp bách trong đợt mưa lũ tại Quảng Ngãi
                    (27–28/11/2026).
                  </p>
                  <p className="ocean-telemetry mt-5 text-[10px] text-[#f0aa78]/90">
                    DIỄN NGÔN CẢM XÚC · HIỆN TRƯỜNG
                  </p>
                </div>
              </div>

              {/* RIGHT: Cold Abyssal Cyan-Blue — Báo Nhân Dân */}
              <div
                onMouseEnter={() => setBai7Side("right")}
                className={`relative overflow-hidden p-7 transition-all duration-500 sm:p-10 ${
                  bai7Side === "left" ? "opacity-50" : "opacity-100"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: bai7Side === "right" ? 0.95 : 0.42,
                    background:
                      "radial-gradient(ellipse 90% 80% at 85% 85%, rgba(61, 156, 168, 0.38) 0%, rgba(36, 106, 128, 0.16) 50%, transparent 82%)",
                  }}
                />
                <div className="relative z-10">
                  <p className="ocean-telemetry text-[10.5px] text-[#7ed6e3]">
                    LUỒNG LẠNH ĐÁY VỰC · CHÍNH THỐNG
                  </p>
                  <h3 className="font-editorial mt-3 text-2xl italic text-white sm:text-3xl">
                    Báo Nhân Dân
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.7] text-[#cfe4ec]">
                    Giọng điệu trung tính, hệ thống hóa số liệu 21 xã/phường,
                    1.691 hộ dân bị ảnh hưởng và công tác chỉ đạo ứng phó của
                    chính quyền.
                  </p>
                  <p className="ocean-telemetry mt-5 text-[10px] text-[#7ed6e3]/90">
                    21 XÃ/PHƯỜNG · 1.691 HỘ DÂN
                  </p>
                </div>
              </div>
            </div>
          </OceanLink>
          </OceanReveal>
        </li>
      </ol>
      </div>

      {/* Bottom Transition to Reflection (-3800m -> 0m) */}
      <div className="mt-32 border-t border-ocean-border pt-16 text-center">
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
