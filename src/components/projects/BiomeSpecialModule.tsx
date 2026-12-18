"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BAI1_STEPS,
  BAI2_SOURCES,
  BAI3_TIERS,
  BAI4_TIMELINE,
  BAI5_STAGES,
  BAI6_PRINCIPLES,
  BAI7_DISCOURSE,
  ProjectItem,
} from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================================
   1. BÀI 1 (-80m Rạn San Hô Nông): Hover Coral-Branch SVG File Tree
   ============================================================================ */
function Bai1CoralTree() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const current = BAI1_STEPS[activeStepIdx];

  const branchStroke = (branch: string) =>
    current.branch === branch ? "var(--biome-accent-secondary)" : "var(--biome-border-strong)";

  const branchWidth = (branch: string) =>
    current.branch === branch ? 2.2 : 1.1;

  return (
    <section aria-label="Cây thư mục nhánh san hô tương tác bằng rê chuột" className="py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
          RÊ CHUỘT QUA NHÁNH SAN HÔ HOẶC BƯỚC 01 → 12
        </p>
        <p className="font-mono text-xs text-ocean-ink-muted">
          Bước {String(current.step).padStart(2, "0")} / 12
        </p>
      </div>

      {/* Interactive Coral Branch SVG Diagram */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <svg
            viewBox="0 0 640 240"
            className="w-full overflow-visible"
            fill="none"
          >
            {/* Root stem: D:\ThucHanh_NguyenAnhHong\ */}
            <path
              d="M 30 120 C 110 120, 140 120, 210 120"
              stroke={branchStroke("root")}
              strokeWidth={branchWidth("root")}
              className="transition-all duration-300"
            />
            {/* Branch 1: TaiLieu */}
            <path
              d="M 210 120 C 280 120, 300 42, 410 42"
              stroke={branchStroke("tailieu")}
              strokeWidth={branchWidth("tailieu")}
              className="transition-all duration-300"
            />
            {/* Branch 2: GhiChuQuanTrong.txt */}
            <path
              d="M 210 120 C 280 120, 310 95, 410 95"
              stroke={branchStroke("ghichu")}
              strokeWidth={branchWidth("ghichu")}
              className="transition-all duration-300"
            />
            {/* Branch 3: DiChuyen.txt */}
            <path
              d="M 210 120 C 280 120, 310 148, 410 148"
              stroke={branchStroke("dichuyen")}
              strokeWidth={branchWidth("dichuyen")}
              className="transition-all duration-300"
            />
            {/* Branch 4: Recycle Bin / Shift+Delete */}
            <path
              d="M 210 120 C 280 120, 300 200, 410 200"
              stroke={branchStroke("recycle")}
              strokeWidth={branchWidth("recycle")}
              strokeDasharray="4 4"
              className="transition-all duration-300"
            />

            {/* Interactive Hover Nodes */}
            <g
              onMouseEnter={() => setActiveStepIdx(1)}
              className="cursor-crosshair"
            >
              <circle
                cx="30"
                cy="120"
                r={current.branch === "root" ? 6 : 4}
                fill="var(--biome-accent)"
              />
              <text
                x="30"
                y="98"
                className="fill-ocean-ink font-mono text-[12px]"
              >
                D:\ThucHanh_NguyenAnhHong\
              </text>
            </g>

            <g
              onMouseEnter={() => setActiveStepIdx(2)}
              className="cursor-crosshair"
            >
              <circle
                cx="410"
                cy="42"
                r={current.branch === "tailieu" ? 6 : 4}
                fill={branchStroke("tailieu")}
              />
              <text x="426" y="46" className="fill-ocean-ink font-mono text-[12px]">
                TaiLieu\
              </text>
            </g>

            <g
              onMouseEnter={() => setActiveStepIdx(4)}
              className="cursor-crosshair"
            >
              <circle
                cx="410"
                cy="95"
                r={current.branch === "ghichu" ? 6 : 4}
                fill={branchStroke("ghichu")}
              />
              <text x="426" y="99" className="fill-ocean-ink font-mono text-[12px]">
                GhiChuQuanTrong.txt
              </text>
            </g>

            <g
              onMouseEnter={() => setActiveStepIdx(7)}
              className="cursor-crosshair"
            >
              <circle
                cx="410"
                cy="148"
                r={current.branch === "dichuyen" ? 6 : 4}
                fill={branchStroke("dichuyen")}
              />
              <text x="426" y="152" className="fill-ocean-ink font-mono text-[12px]">
                DiChuyen.txt
              </text>
            </g>

            <g
              onMouseEnter={() => setActiveStepIdx(9)}
              className="cursor-crosshair"
            >
              <circle
                cx="410"
                cy="200"
                r={current.branch === "recycle" ? 6 : 4}
                fill={branchStroke("recycle")}
              />
              <text x="426" y="204" className="fill-ocean-ink font-mono text-[12px]">
                Recycle Bin ↔ Restore
              </text>
            </g>
          </svg>
        </div>

        {/* Live Annotation Text (no card box) */}
        <div className="border-l border-ocean-border-strong pl-6 lg:col-span-5">
          <p className="font-mono text-xs text-ocean-secondary">
            THAO TÁC BƯỚC {String(current.step).padStart(2, "0")}
          </p>
          <p className="font-editorial mt-2 text-2xl leading-snug text-ocean-ink sm:text-3xl">
            {current.label}
          </p>
          <p className="mt-3 text-xs text-ocean-ink-muted">
            Quy tắc đặt tên không dấu CamelCase · Phân biệt Copy, Cut, Delete và
            Shift + Delete trong Windows File Explorer.
          </p>
        </div>
      </div>

      {/* 12-Step Filament Hover Scrubber (Zero buttons — crisp readable ticks) */}
      <div className="mt-8 grid grid-cols-6 gap-2 border-t border-ocean-border pt-4 sm:grid-cols-12">
        {BAI1_STEPS.map((s, idx) => {
          const active = idx === activeStepIdx;
          return (
            <div
              key={s.step}
              onMouseEnter={() => setActiveStepIdx(idx)}
              onClick={() => setActiveStepIdx(idx)}
              className="group cursor-crosshair py-1.5 text-center"
            >
              <span
                className={`mx-auto mb-1.5 block transition-all ${
                  active
                    ? "h-0.5 w-full bg-ocean-secondary"
                    : "h-px w-3/4 bg-ocean-border-strong group-hover:w-full group-hover:bg-ocean-accent"
                }`}
              />
              <span
                className={`font-mono text-xs transition-colors ${
                  active
                    ? "font-semibold text-ocean-ink"
                    : "text-ocean-ink-muted group-hover:text-ocean-ink"
                }`}
              >
                {String(s.step).padStart(2, "0")}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
   2. BÀI 2 (-180m Rừng Tảo Bẹ): Direct-Drag Light Filter Over 12 Kelp Bars
   ============================================================================ */
function Bai2KelpFilter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [threshold, setThreshold] = useState(19); // default 19/25 spotlights all 6 Harvard sources
  const [dragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<number>(1);

  const minScore = 15;
  const maxScore = 25;

  const updateFromClientY = (clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratioFromBottom = 1 - (clientY - rect.top) / rect.height;
    const clamped = Math.min(1, Math.max(0, ratioFromBottom));
    setThreshold(Math.round(minScore + clamped * (maxScore - minScore)));
  };

  const activeSource =
    BAI2_SOURCES.find((s) => s.id === hoveredId) ?? BAI2_SOURCES[0];
  const passingCount = BAI2_SOURCES.filter((s) => s.score >= threshold).length;
  const lineBottomPct = ((threshold - minScore) / (maxScore - minScore)) * 100;

  return (
    <section aria-label="Thước lọc ánh sáng kéo trực tiếp 12 nguồn tài liệu" className="py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
            KÉO THANH ÁNH SÁNG LÊN / XUỐNG ĐỂ LỌC 12 NGUỒN (THANG 25 ĐIỂM)
          </p>
          <p className="mt-1 text-sm text-ocean-ink-muted">
            Ngưỡng hiện tại:{" "}
            <span className="font-mono font-semibold text-ocean-ink">
              ≥ {threshold}/25
            </span>{" "}
            · Đạt chuẩn:{" "}
            <span className="font-mono font-semibold text-ocean-accent">
              {passingCount}/12 nguồn
            </span>{" "}
            (6 nguồn chuẩn Harvard bừng sáng ở mốc ≥ 19/25)
          </p>
        </div>

        {/* Live hovered source readout */}
        <div className="text-left sm:text-right">
          <p className="text-sm font-semibold text-ocean-ink">
            {activeSource.title}{" "}
            <span className="font-mono text-ocean-accent">
              · {activeSource.score}/25
            </span>
          </p>
          <p className="font-mono text-[11px] text-ocean-ink-muted">
            {activeSource.venue} · {activeSource.apmct}
          </p>
        </div>
      </div>

      {/* Interactive 12-Kelp Stalk Chart with Direct-Drag Horizontal Light Bar */}
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromClientY(e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientY(e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        className="relative mt-8 h-64 w-full cursor-ns-resize select-none border-b border-ocean-border-strong pt-4"
      >
        {/* Horizontal Draggable Sunlight Threshold Line with clear tactile drag grip */}
        <div
          className="pointer-events-none absolute left-0 right-0 z-20 flex items-center transition-[bottom] duration-100"
          style={{ bottom: `${lineBottomPct}%` }}
        >
          <span className="font-mono mr-2 inline-flex items-center gap-1 rounded-full border border-ocean-secondary/60 bg-ocean-bg px-2.5 py-0.5 text-[10px] font-semibold text-ocean-ink shadow-sm">
            <span>↕</span>
            <span>{threshold}/25</span>
          </span>
          <div className="h-[1.5px] flex-1 bg-ocean-secondary shadow-[0_0_12px_var(--biome-accent-secondary)]" />
          <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full border border-ocean-secondary bg-ocean-bg font-mono text-[9px] text-ocean-ink">
            ↕
          </span>
        </div>

        {/* 12 Vertical Kelp Score Fronds (Crisp readable scores even below threshold) */}
        <div className="grid h-full grid-cols-12 items-end gap-2 px-1 sm:gap-4 sm:px-6">
          {BAI2_SOURCES.map((src) => {
            const pct = Math.max(
              18,
              ((src.score - 10) / (maxScore - 10)) * 100
            );
            const passes = src.score >= threshold;
            const isHovered = src.id === hoveredId;

            return (
              <div
                key={src.id}
                onMouseEnter={() => setHoveredId(src.id)}
                className="relative flex h-full flex-col items-center justify-end"
              >
                <span
                  className={`font-mono mb-1.5 text-[11px] transition-opacity ${
                    passes || isHovered
                      ? "font-semibold text-ocean-ink opacity-100"
                      : "text-ocean-ink-muted opacity-80"
                  }`}
                >
                  {src.score}
                </span>
                <div
                  className="w-full max-w-[24px] rounded-t-full transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    background: passes
                      ? "linear-gradient(180deg, var(--biome-accent-secondary) 0%, var(--biome-accent) 100%)"
                      : "oklch(0.56 0.032 168)",
                    opacity: passes ? (isHovered ? 1 : 0.9) : isHovered ? 0.72 : 0.45,
                    transform: isHovered ? "scaleX(1.16)" : "scaleX(1)",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bar Index Numbers 01..12 */}
      <div className="mt-2 grid grid-cols-12 gap-2 px-1 text-center font-mono text-[10px] text-ocean-ink-muted sm:gap-4 sm:px-6">
        {BAI2_SOURCES.map((src) => (
          <span
            key={src.id}
            onMouseEnter={() => setHoveredId(src.id)}
            className={`cursor-crosshair ${
              src.id === hoveredId ? "font-semibold text-ocean-ink" : ""
            }`}
          >
            {String(src.id).padStart(2, "0")}
          </span>
        ))}
      </div>

      {/* Complete 12-Source Index below (highlights passing sources, dims below threshold gracefully) */}
      <div className="mt-5 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
        {BAI2_SOURCES.map((s) => {
          const passes = s.score >= threshold;
          return (
            <div
              key={s.id}
              onMouseEnter={() => setHoveredId(s.id)}
              className={`flex cursor-crosshair items-baseline justify-between gap-2 border-b border-ocean-border/60 py-1 transition-opacity ${
                passes
                  ? "font-medium text-ocean-ink opacity-100"
                  : "text-ocean-ink-muted opacity-65 hover:opacity-100"
              }`}
            >
              <span className="truncate">
                <span className="font-mono mr-1.5 text-[10px] text-ocean-accent">
                  {String(s.id).padStart(2, "0")}
                </span>
                {s.title}
              </span>
              <span className="font-mono shrink-0 text-[11px]">
                {s.score}/25
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
   3. BÀI 3 (-450m Vùng Chạng Vạng): Scroll-Scrubbed Prompt Evolution (0 tabs)
   ============================================================================ */
function Bai3PromptMorph() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tierIdx, setTierIdx] = useState(0);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: "top 22%",
        end: "bottom 78%",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setTierIdx(p < 0.34 ? 0 : p < 0.68 ? 1 : 2);
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  const current = BAI3_TIERS[tierIdx];

  return (
    <section
      ref={wrapRef}
      aria-label="Biến hình Prompt theo nhịp cuộn"
      className="relative min-h-[125vh] py-6"
    >
      <div className="sticky top-28 py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-mono text-[11px] tracking-[0.22em] text-ocean-accent">
            CUỘN ĐỂ QUAN SÁT PROMPT TIẾN HÓA · {current.tier} ({current.depth})
          </p>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            {BAI3_TIERS.map((t, idx) => (
              <span
                key={t.tier}
                onMouseEnter={() => setTierIdx(idx)}
                className={`cursor-crosshair transition-colors ${
                  idx === tierIdx
                    ? "text-ocean-secondary underline underline-offset-4"
                    : "text-ocean-ink-muted/50"
                }`}
              >
                0{idx + 1}
              </span>
            ))}
          </div>
        </div>

        {/* Morphing Prompt Typography (blurry/sparse -> structured -> razor sharp underlined) */}
        <div className="mt-8 border-l border-ocean-accent/60 pl-6 transition-all duration-500 sm:pl-9">
          <p
            className="font-editorial text-2xl leading-relaxed text-ocean-ink transition-all duration-500 sm:text-4xl"
            style={{
              filter: tierIdx === 0 ? "blur(0.7px)" : "blur(0px)",
              opacity: tierIdx === 0 ? 0.72 : 1,
              letterSpacing: tierIdx === 0 ? "0.03em" : "-0.01em",
            }}
          >
            &ldquo;{current.prompt}&rdquo;
          </p>

          <p className="mt-5 max-w-2xl text-sm text-ocean-ink-muted">
            {current.note}
          </p>

          {/* 5 Prompt Techniques automatically illuminated at Tier 2 & 3 */}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {[
              "Role prompting",
              "Step-by-step",
              "Few-shot",
              "Output format",
              "Self-checking",
            ].map((tech) => {
              const active = (current.techniques as readonly string[]).includes(tech);
              return (
                <span
                  key={tech}
                  className={`font-mono text-xs transition-all duration-500 ${
                    active
                      ? "text-ocean-secondary underline decoration-ocean-secondary underline-offset-4 opacity-100"
                      : "text-ocean-ink-muted/35"
                  }`}
                >
                  {tech}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   4. BÀI 4 (-750m Dòng Hải Lưu Hợp Lưu): Scroll-to-Horizontal 7-Day Stream
   ============================================================================ */
function Bai4HorizontalStream() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !sectionRef.current || !trackRef.current) return;
    if (window.innerWidth < 900) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const distance = Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
      if (distance <= 20) return;

      gsap.to(track, {
        x: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 24%",
          end: `+=${distance + 240}`,
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              BAI4_TIMELINE.length - 1,
              Math.floor(self.progress * BAI4_TIMELINE.length)
            );
            setActiveDayIdx(idx);
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentDay = BAI4_TIMELINE[activeDayIdx];
  const allTools = ["Google Sheets", "Google Docs", "Google Drive", "Zalo"];

  return (
    <section
      ref={sectionRef}
      aria-label="Dòng chảy 7 ngày cuộn ngang tự động"
      className="py-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
          CUỘN ĐỂ TRÔI THEO DÒNG CHẢY 7 NGÀY · RÊ CHUỘT ĐỂ NỐI CÔNG CỤ NHÓM
        </p>
        <p className="font-mono text-xs text-ocean-secondary">
          {currentDay.day} · {currentDay.tools.join(" + ")}
        </p>
      </div>

      {/* Horizontal Stream Track (driven by vertical scroll on desktop, swipeable on mobile) */}
      <div className="mt-8 overflow-x-auto pb-4 lg:overflow-hidden">
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-10 border-t border-ocean-border pt-6"
        >
          {BAI4_TIMELINE.map((item, idx) => {
            const active = idx === activeDayIdx;
            return (
              <div
                key={item.day}
                onMouseEnter={() => setActiveDayIdx(idx)}
                className={`w-72 shrink-0 cursor-crosshair transition-opacity duration-300 ${
                  active ? "opacity-100" : "opacity-55 hover:opacity-95"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      active ? "bg-ocean-secondary" : "bg-ocean-border-strong"
                    }`}
                  />
                  <span className="font-mono text-xs text-ocean-accent">
                    {item.day}
                  </span>
                </div>
                <h3 className="font-editorial mt-2 text-2xl text-ocean-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ocean-ink-muted">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Connected Tool Strip (illuminates tools linked to hovered/scrolled day) */}
      <div className="mt-4 flex flex-wrap items-center gap-6 border-t border-ocean-border pt-4">
        <span className="font-mono text-[10px] tracking-[0.18em] text-ocean-ink-muted">
          CÔNG CỤ ĐANG KẾT NỐI:
        </span>
        {allTools.map((tool) => {
          const linked = (currentDay.tools as readonly string[]).includes(tool);
          return (
            <span
              key={tool}
              className={`font-mono text-xs transition-all duration-300 ${
                linked
                  ? "text-ocean-ink underline decoration-ocean-secondary underline-offset-4"
                  : "text-ocean-ink-muted/35"
              }`}
            >
              {tool}
            </span>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
   5. BÀI 5 (-1200m Vườn Sứa Phát Quang): Pointer-Lantern Creative Reveal
   ============================================================================ */
function Bai5PointerLantern() {
  const stripRef = useRef<HTMLDivElement>(null);
  const [lantern, setLantern] = useState({ x: 25, y: 50, activeIdx: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stripRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const activeIdx = Math.min(
      BAI5_STAGES.length - 1,
      Math.max(0, Math.floor((px / 100) * BAI5_STAGES.length))
    );
    setLantern({ x: px, y: py, activeIdx });
  };

  return (
    <section
      ref={stripRef}
      onPointerMove={handleMove}
      aria-label="Luồng sáng soi quy trình sáng tạo 4 chặng"
      className="relative overflow-hidden border-y border-ocean-border py-10"
    >
      {/* Soft Bioluminescent Pointer Lantern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(360px circle at ${lantern.x}% ${lantern.y}%, oklch(0.75 0.092 200 / 0.16), transparent 72%)`,
        }}
      />

      <p className="relative z-10 font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
        DI CHUYỂN CON TRỎ NHƯ QUẦNG SÁNG ĐỂ SOI 4 CHẶNG SÁNG TẠO INFOGRAPHIC
      </p>

      <div className="relative z-10 mt-7 grid gap-8 md:grid-cols-4">
        {BAI5_STAGES.map((stage, idx) => {
          const lit = idx === lantern.activeIdx;
          return (
            <div
              key={stage.step}
              onMouseEnter={() => setLantern((prev) => ({ ...prev, activeIdx: idx }))}
              className={`transition-all duration-500 ${
                lit ? "opacity-100" : "opacity-45"
              }`}
            >
              <span className="font-mono text-xs text-ocean-secondary">
                {stage.step}
              </span>
              <h3 className="font-editorial mt-2 text-2xl text-ocean-ink">
                {stage.label}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-ocean-ink-muted">
                {stage.detail}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
   6. BÀI 6 (-2400m Rãnh Vực Liêm Chính): Abyssal Spotlight + 7-Point Sonar Arc
   ============================================================================ */
function Bai6SonarArc() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const current = BAI6_PRINCIPLES[activeIdx];

  // Compute 7 positions along a graceful sonar arc
  const arcPoints = BAI6_PRINCIPLES.map((p, idx) => {
    const t = idx / (BAI6_PRINCIPLES.length - 1);
    const angle = Math.PI * (0.85 - t * 0.7); // sweeping upper arc
    const cx = 310 + Math.cos(angle) * 250;
    const cy = 265 - Math.sin(angle) * 195;
    return { ...p, cx, cy, idx };
  });

  return (
    <section
      ref={wrapRef}
      onPointerMove={(e) => {
        if (!wrapRef.current) return;
        const r = wrapRef.current.getBoundingClientRect();
        setSpot({
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100,
        });
      }}
      aria-label="Vòng cung 7 điểm sáng liêm chính học thuật"
      className="relative overflow-hidden border-y border-ocean-border py-10"
    >
      {/* Submersible Soft Abyssal Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, oklch(0.80 0.095 80 / 0.13), transparent 70%)`,
        }}
      />

      <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
            RÊ CHUỘT CHẠM 7 ĐIỂM SÁNG TRÊN CÁNH CUNG SONAR · USSH · UEH · HMU
          </p>

          <svg
            viewBox="0 0 620 275"
            className="mt-4 w-full overflow-visible"
            fill="none"
          >
            {/* Subtle bathymetric sonar contour rings */}
            <path
              d="M 45 250 A 265 215 0 0 1 575 250"
              stroke="var(--biome-border)"
              strokeWidth="1"
              strokeDasharray="3 6"
            />
            <path
              d="M 95 250 A 215 170 0 0 1 525 250"
              stroke="var(--biome-border)"
              strokeWidth="0.8"
            />

            {/* Connecting laser-thin filaments between points up to active node */}
            {arcPoints.slice(0, -1).map((pt, i) => {
              const next = arcPoints[i + 1];
              const lit = i < activeIdx;
              return (
                <line
                  key={pt.id}
                  x1={pt.cx}
                  y1={pt.cy}
                  x2={next.cx}
                  y2={next.cy}
                  stroke={
                    lit
                      ? "var(--biome-accent)"
                      : "var(--biome-border-strong)"
                  }
                  strokeWidth={lit ? 1.6 : 0.9}
                />
              );
            })}

            {/* 7 Interactive Bioluminescent Nodes */}
            {arcPoints.map((pt) => {
              const isActive = pt.idx === activeIdx;
              return (
                <g
                  key={pt.id}
                  onMouseEnter={() => setActiveIdx(pt.idx)}
                  onClick={() => setActiveIdx(pt.idx)}
                  className="cursor-crosshair"
                >
                  {isActive && (
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r="17"
                      fill="var(--biome-accent)"
                      opacity="0.18"
                    />
                  )}
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={isActive ? 7 : 4.5}
                    fill={
                      isActive
                        ? "var(--biome-accent)"
                        : "var(--biome-accent-secondary)"
                    }
                  />
                  <text
                    x={pt.cx}
                    y={pt.cy - 15}
                    textAnchor="middle"
                    className={`font-mono text-[11px] ${
                      isActive ? "fill-ocean-ink font-semibold" : "fill-ocean-ink-muted"
                    }`}
                  >
                    0{pt.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Principle Display beside the arc (NO popup, NO close button) */}
        <div className="border-l border-ocean-border-strong pl-6 lg:col-span-5">
          <p className="font-mono text-xs text-ocean-accent">
            NGUYÊN TẮC 0{current.id} / 07 · NGÀNH NHÂN HỌC
          </p>
          <h3 className="font-editorial mt-2 text-2xl font-medium text-ocean-ink sm:text-3xl">
            {current.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ocean-ink-muted">
            {current.detail}
          </p>
          <p className="font-mono mt-5 text-[11px] text-ocean-ink-muted/75">
            Tham chiếu: Khung AI USSH (01/10/2025) · QĐ 4002 UEH (18/12/2025) · HMU
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   7. BÀI 7 (-3800m Miệng Phun Thủy Nhiệt): Draggable Discourse Split Curtain
   ============================================================================ */
function Bai7DraggableCurtain() {
  const areaRef = useRef<HTMLDivElement>(null);
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateSplit = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.min(82, Math.max(18, pct)));
  };

  return (
    <section aria-label="Màn kéo ranh giới diễn ngôn Tuổi Trẻ vs Báo Nhân Dân" className="py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] tracking-[0.2em] text-ocean-accent">
          KÉO VẠCH SÁNG SANG TRÁI / PHẢI ĐỂ ĐỐI CHIẾU HAI DIỄN NGÔN
        </p>
        <p className="font-mono text-[11px] text-ocean-ink-muted">
          {BAI7_DISCOURSE.eventMeta}
        </p>
      </div>

      {/* Draggable Split Surface — 100% OPAQUE curtains + non-overlapping columns at every drag position */}
      <div
        ref={areaRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateSplit(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateSplit(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        className="relative mt-6 min-h-[340px] w-full cursor-ew-resize select-none overflow-hidden border-y border-ocean-border"
      >
        {/* Base Layer (100% Opaque Cold Cobalt): Báo Nhân Dân */}
        <div
          className="flex min-h-[340px] w-full items-center justify-end p-6 sm:p-10"
          style={{
            background:
              "linear-gradient(270deg, #0b2433 0%, #071622 62%, #07131c 100%)",
          }}
        >
          <div className="w-full max-w-[43%] text-left sm:pl-6">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#66c2cf]">
              LUỒNG NƯỚC LẠNH · {BAI7_DISCOURSE.nhanDan.date}
            </p>
            <h3 className="font-editorial mt-1.5 text-2xl text-[#f2f7fa] sm:text-3xl">
              {BAI7_DISCOURSE.nhanDan.outlet}
            </h3>
            <p className="mt-1 text-xs text-[#79cdd9]">
              {BAI7_DISCOURSE.nhanDan.tone}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#c9dce6] sm:text-sm">
              {BAI7_DISCOURSE.nhanDan.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Clipped Overlay (100% Opaque Warm Hydrothermal Slate — ZERO bleed-through): Tuổi Trẻ Online */}
        <div
          className="absolute inset-0 flex items-center justify-start p-6 sm:p-10"
          style={{
            clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
            background:
              "linear-gradient(90deg, #271a13 0%, #191516 58%, #0d161f 100%)",
          }}
        >
          <div className="w-full max-w-[43%] text-left sm:pr-6">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#e39660]">
              LUỒNG THỦY NHIỆT · {BAI7_DISCOURSE.tuoiTre.date}
            </p>
            <h3 className="font-editorial mt-1.5 text-2xl text-[#faf4ee] sm:text-3xl">
              {BAI7_DISCOURSE.tuoiTre.outlet}
            </h3>
            <p className="mt-1 text-xs text-[#e8a874]">
              {BAI7_DISCOURSE.tuoiTre.tone}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#e6d6c8] sm:text-sm">
              {BAI7_DISCOURSE.tuoiTre.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Glowing Draggable Vertical Boundary Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 top-0 z-20 flex flex-col items-center justify-center"
          style={{ left: `${splitPct}%`, transform: "translateX(-50%)" }}
        >
          <div className="h-full w-[1.5px] bg-gradient-to-b from-[#e39660] via-white/90 to-[#66c2cf]" />
          <span className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-[#081520] font-mono text-xs text-white shadow-lg">
            ↔
          </span>
        </div>
      </div>
    </section>
  );
}

export function BiomeSpecialModule({ project }: { project: ProjectItem }) {
  if (project.slug === "bai-1") return <Bai1CoralTree />;
  if (project.slug === "bai-2") return <Bai2KelpFilter />;
  if (project.slug === "bai-3") return <Bai3PromptMorph />;
  if (project.slug === "bai-4") return <Bai4HorizontalStream />;
  if (project.slug === "bai-5") return <Bai5PointerLantern />;
  if (project.slug === "bai-6") return <Bai6SonarArc />;
  return <Bai7DraggableCurtain />;
}
