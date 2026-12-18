"use client";

import React, { useState } from "react";
import { useOcean } from "@/context/OceanContext";

const COMPETENCE_PILLARS = [
  {
    id: "organize",
    num: "01",
    title: "Tổ chức & Hợp tác số",
    depth: "-80m · -750m",
    lessons: "Bài 1 & Bài 4",
    route: "/projects/bai-1",
    accent: "#48bcc7",
    x: 170,
    y: 210,
    evidence:
      "Chuẩn hóa 12 bước quản lý cây thư mục Windows File Explorer và điều phối nhóm 7 ngày đồng bộ qua Google Sheets, Docs, Drive & Zalo.",
    tags: ["Windows File Explorer", "Google Sheets", "Docs & Drive", "Zalo"],
  },
  {
    id: "research",
    num: "02",
    title: "Thẩm định & Điền dã Nhân học",
    depth: "-180m · -3800m",
    lessons: "Bài 2 & Bài 7",
    route: "/projects/bai-2",
    accent: "#4bb89a",
    x: 390,
    y: 132,
    evidence:
      "Chấm 12 nguồn văn hóa H'Mông Sa Pa theo thang 25 điểm 5 tiêu chí A/P/M/C/T (6 nguồn Harvard) và đối chiếu diễn ngôn báo chí mưa lũ Quảng Ngãi.",
    tags: ["A/P/M/C/T 25đ", "6 chuẩn Harvard", "Tuổi Trẻ vs. Nhân Dân"],
  },
  {
    id: "creative",
    num: "03",
    title: "Kỹ thuật Prompt & Sáng tạo AI",
    depth: "-450m · -1200m",
    lessons: "Bài 3 & Bài 5",
    route: "/projects/bai-5",
    accent: "#60bdd0",
    x: 615,
    y: 122,
    evidence:
      "Tiến hóa Prompt 3 cấp độ trên Google Gemini và đồng sáng tạo Infographic văn hóa Việt Nam qua chuỗi ChatGPT → Microsoft Designer → Canva.",
    tags: ["Google Gemini", "5 kỹ thuật Prompt", "ChatGPT · Designer · Canva"],
  },
  {
    id: "ethics",
    num: "04",
    title: "Liêm chính & Đạo đức AI",
    depth: "-2400m → 0m",
    lessons: "Bài 6 · Nền tảng",
    route: "/projects/bai-6",
    accent: "#e5ba78",
    x: 830,
    y: 196,
    evidence:
      "Đối chiếu Khung AI USSH, QĐ 4002 UEH và ĐH Y Hà Nội; ghi nhật ký minh bạch 3 vòng prompt và xác lập Bộ 7 nguyên tắc sử dụng AI có trách nhiệm.",
    tags: ["Khung AI USSH", "UEH QĐ 4002", "HMU", "7 nguyên tắc cá nhân"],
  },
] as const;

/**
 * Interactive 4-Pillar Digital Competence Constellation & Snell Horizon Arc (-3800m -> 0m)
 * Replaces the redundant static sunrise photo on `/reflection` with a bespoke luminous
 * synthesis instrument connecting all 7 lessons to the student's 4 mastered competencies.
 */
export function CompetenceAscensionMap() {
  const { navigateWithTransition } = useOcean();
  const [activeIdx, setActiveIdx] = useState(0);
  const active = COMPETENCE_PILLARS[activeIdx] ?? COMPETENCE_PILLARS[0];

  return (
    <div className="relative overflow-hidden rounded-sm border border-white/15 bg-[#061826]/78 p-6 shadow-[0_32px_80px_-42px_rgba(2,10,18,0.92)] backdrop-blur-md sm:p-9">
      {/* Subtle overhead Snell sunrise glow inside the constellation frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% -18%, rgba(255, 224, 162, 0.32) 0%, rgba(96, 189, 208, 0.14) 48%, transparent 100%)",
        }}
      />

      {/* Top Instrument Header */}
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/12 pb-4">
        <div>
          <p className="ocean-telemetry text-[10px] text-[#e5ba78]">
            BẢN ĐỒ CHÒM SAO NĂNG LỰC SỐ · -3800M → 0M (RÊ CHUỘT CHỌN TRỤ CỘT)
          </p>
          <p className="font-editorial mt-1.5 text-2xl font-normal leading-[1.2] text-white sm:text-[2rem]">
            <span className="italic" style={{ color: active.accent }}>
              {active.num}.
            </span>{" "}
            <span className="font-medium">{active.title}</span>
          </p>
        </div>

        <p className="font-mono text-[11px] tracking-[0.14em] text-[#9ec7d8]">
          {active.lessons} · {active.depth}
        </p>
      </div>

      {/* Interactive Snell Horizon Constellation SVG */}
      <div className="relative z-10 mt-4">
        <svg
          viewBox="0 0 1000 265"
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Bản đồ chòm sao 4 trụ cột năng lực số hội tụ về cửa sổ ánh nắng 0m"
        >
          {/* Overhead Snell's Window Sunlit Arc (0m surface) */}
          <path
            d="M 80 58 Q 500 6, 920 58"
            fill="none"
            stroke="rgba(255, 224, 162, 0.35)"
            strokeWidth="1.25"
            strokeDasharray="4 7"
          />
          <circle cx="500" cy="32" r="5" fill="#ffe6b3" />
          <circle cx="500" cy="32" r="18" fill="rgba(255, 224, 162, 0.16)" />
          <text
            x="500"
            y="16"
            textAnchor="middle"
            className="fill-[#ffe6b3] font-mono text-[9.5px] tracking-[0.2em]"
          >
            0M · CỬA SỔ SNELL · DẤU ẤN SÁNG TẠO CÁ NHÂN
          </text>

          {/* Connecting constellation arc across the 4 competence pillars */}
          <path
            d="M 170 210 Q 280 156, 390 132 T 615 122 Q 725 144, 830 196"
            fill="none"
            stroke="rgba(126, 214, 227, 0.25)"
            strokeWidth="1.2"
          />

          {/* Ascending light beams from each pillar up to the 0m Snell focal point */}
          {COMPETENCE_PILLARS.map((pillar, idx) => {
            const isActive = idx === activeIdx;
            return (
              <line
                key={`ray-${pillar.id}`}
                x1={pillar.x}
                y1={pillar.y}
                x2="500"
                y2="32"
                stroke={pillar.accent}
                strokeWidth={isActive ? 1.8 : 0.8}
                strokeDasharray={isActive ? undefined : "3 6"}
                opacity={isActive ? 0.85 : 0.24}
                className="transition-all duration-500"
              />
            );
          })}

          {/* 4 Interactive Luminous Constellation Star Nodes */}
          {COMPETENCE_PILLARS.map((pillar, idx) => {
            const isActive = idx === activeIdx;
            return (
              <g
                key={pillar.id}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={pillar.x}
                  cy={pillar.y}
                  r={isActive ? 24 : 13}
                  fill={isActive ? `${pillar.accent}28` : `${pillar.accent}12`}
                  className="transition-all duration-500"
                />
                <circle
                  cx={pillar.x}
                  cy={pillar.y}
                  r={isActive ? 6.5 : 4.2}
                  fill={pillar.accent}
                  style={{
                    filter: isActive
                      ? `drop-shadow(0 0 10px ${pillar.accent})`
                      : "none",
                  }}
                  className="transition-all duration-500"
                />
                <text
                  x={pillar.x}
                  y={pillar.y + 24}
                  textAnchor="middle"
                  className={`font-mono text-[10px] tracking-[0.14em] transition-colors ${
                    isActive ? "fill-white font-semibold" : "fill-[#9ec7d8]/80"
                  }`}
                >
                  {pillar.num} · {pillar.lessons.toUpperCase()}
                </text>
                <text
                  x={pillar.x}
                  y={pillar.y + 40}
                  textAnchor="middle"
                  className={`font-sans text-[11px] transition-colors ${
                    isActive ? "fill-[#eef7fb]" : "fill-[#9ec7d8]/65"
                  }`}
                >
                  {pillar.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Concrete Evidence & Tags Readout */}
      <div className="relative z-10 mt-4 flex flex-col justify-between gap-4 border-t border-white/12 pt-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-[14.5px] leading-relaxed text-[#d4e8f2]">
            {active.evidence}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] tracking-[0.12em]">
            {active.tags.map((tag) => (
              <span key={tag} style={{ color: active.accent }}>
                · {tag}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigateWithTransition(active.route, { style: "current" })
          }
          className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#e5ba78] transition-colors hover:text-white"
        >
          Mở minh chứng →
        </button>
      </div>
    </div>
  );
}
