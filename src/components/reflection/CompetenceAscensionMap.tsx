"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OceanLink } from "@/components/ocean/OceanLink";
import { HoverWaveUnderline } from "@/components/typography/KineticTypography";

gsap.registerPlugin(ScrollTrigger);

const COMPETENCE_PILLARS = [
  {
    id: "organize",
    num: "01",
    title: "Tổ chức & Hợp tác số",
    lessons: "Bài 1 & 4",
    depth: "-80m · -750m",
    route: "/projects/bai-1",
    evidence:
      "Chuẩn hóa 12 bước cây thư mục Windows File Explorer và điều phối nhóm 7 ngày trên Google Sheets, Docs, Drive & Zalo.",
  },
  {
    id: "research",
    num: "02",
    title: "Thẩm định & Nhân học",
    lessons: "Bài 2 & 7",
    depth: "-180m · -3800m",
    route: "/projects/bai-2",
    evidence:
      "Thẩm định 12 nguồn văn hóa H'Mông Sa Pa theo thang 25 điểm A/P/M/C/T (6 nguồn Harvard) và đối chiếu báo chí mưa lũ Quảng Ngãi.",
  },
  {
    id: "creative",
    num: "03",
    title: "Prompt & Sáng tạo AI",
    lessons: "Bài 3 & 5",
    depth: "-450m · -1200m",
    route: "/projects/bai-5",
    evidence:
      "Tiến hóa Prompt 3 cấp độ trên Google Gemini và đồng sáng tạo Infographic văn hóa Việt Nam qua ChatGPT, Designer & Canva.",
  },
  {
    id: "ethics",
    num: "04",
    title: "Liêm chính học thuật",
    lessons: "Bài 6",
    depth: "-2400m",
    route: "/projects/bai-6",
    evidence:
      "Đối chiếu Khung AI USSH, QĐ 4002 UEH và ĐH Y Hà Nội; ghi nhật ký minh bạch 3 vòng prompt và xác lập Bộ 7 nguyên tắc AI.",
  },
] as const;

/**
 * Borderless Museum-Catalog 4-Column Competence Ledger (Zero AI-slop glow boxes or SVG lasers)
 * Automatically spotlights pillars 01 -> 04 smoothly as the reader scrolls across the spread,
 * while hover overrides cleanly without requiring clicks.
 */
export function CompetenceAscensionMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollIdx, setScrollIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 75%",
        end: "bottom 32%",
        scrub: true,
        onUpdate: (self) => {
          const idx = Math.min(
            COMPETENCE_PILLARS.length - 1,
            Math.max(0, Math.floor(self.progress * COMPETENCE_PILLARS.length))
          );
          setScrollIdx(idx);
        },
        onLeave: () => setScrollIdx(null),
        onLeaveBack: () => setScrollIdx(null),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeIdx = hoverIdx ?? scrollIdx;

  return (
    <section
      ref={sectionRef}
      aria-label="Bốn trụ cột năng lực số đúc kết qua học phần"
      className="border-y border-white/18 py-12 sm:py-14"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="ocean-telemetry text-[#e5ba78]">
          BỐN TRỤ CỘT NĂNG LỰC ĐÚC KẾT
        </p>
        <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#9ec7d8]/80">
          TỔNG HỢP TỪ 07 BÀI TẬP HỌC PHẦN
        </p>
      </div>

      <div className="mt-10 grid gap-y-10 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/14">
        {COMPETENCE_PILLARS.map((pillar, idx) => {
          const isActive = activeIdx === idx;
          const isDimmed = activeIdx !== null && !isActive;

          return (
            <div
              key={pillar.id}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className={`relative flex flex-col justify-between transition-opacity duration-400 lg:px-7 first:lg:pl-0 last:lg:pr-0 ${
                isDimmed ? "opacity-50" : "opacity-100"
              }`}
            >
              <div>
                {/* Minimal editorial top accent hairline illuminating on scroll */}
                <div
                  aria-hidden="true"
                  className="mb-4 h-[1.5px] w-10 transition-all duration-400"
                  style={{
                    backgroundColor: isActive
                      ? "#e5ba78"
                      : "rgba(255,255,255,0.16)",
                    width: isActive ? "3.25rem" : "1.5rem",
                  }}
                />

                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-editorial text-4xl font-light italic leading-none transition-colors duration-300 sm:text-5xl ${
                      isActive ? "text-[#f2cc8c]" : "text-[#e5ba78]/80"
                    }`}
                  >
                    {pillar.num}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#9ec7d8]/80">
                    {pillar.depth}
                  </span>
                </div>

                <h3 className="font-editorial mt-5 text-2xl font-normal leading-[1.22] text-white">
                  {pillar.title}
                </h3>

                <p className="mt-3 text-[14px] leading-[1.7] text-[#c8dfec]">
                  {pillar.evidence}
                </p>
              </div>

              <div className="mt-6 pt-3">
                <OceanLink
                  href={pillar.route}
                  transitionStyle="current"
                  className="group relative inline-flex items-center gap-1.5 pb-1 font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#9ec7d8] transition-colors hover:text-white"
                >
                  <span>{pillar.lessons} →</span>
                  <HoverWaveUnderline stroke="#e5ba78" />
                </OceanLink>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
