"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS } from "@/data/portfolio";
import { OceanLink } from "@/components/ocean/OceanLink";
import { HoverWaveUnderline } from "@/components/typography/KineticTypography";

gsap.registerPlugin(ScrollTrigger);

/**
 * Clean Print-Editorial Bathymetric Depth Ledger (0m -> -3800m) for Home (`/`)
 * Automatically sweeps focus down through all 7 lessons as the reader scrolls,
 * while still allowing instant hover override and one-click diving.
 */
export function OceanDiveProfile() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scrollIdx, setScrollIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 72%",
        end: "bottom 38%",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (p <= 0.01 || p >= 0.99) {
            setScrollIdx(p <= 0.01 ? 0 : PROJECTS.length - 1);
            return;
          }
          const idx = Math.min(
            PROJECTS.length - 1,
            Math.max(0, Math.floor(p * PROJECTS.length))
          );
          setScrollIdx(idx);
        },
        onLeave: () => setScrollIdx(null),
        onLeaveBack: () => setScrollIdx(null),
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const activeIdx = hoverIdx ?? scrollIdx;

  return (
    <div
      ref={wrapRef}
      className="border-y border-ocean-border-strong/75 py-10 sm:py-12"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="ocean-telemetry text-ocean-accent">
            MỤC LỤC HẢI TRÌNH · 0M → -3800M
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-normal leading-[1.2] text-ocean-ink sm:text-3xl">
            <span className="italic">Bảy chặng bài tập</span>{" "}
            <span className="font-medium">theo độ sâu đại dương</span>
          </h2>
        </div>

        <OceanLink
          href="/projects"
          transitionStyle="submersion"
          className="group relative pb-1 font-mono text-[11px] uppercase tracking-[0.15em] text-ocean-ink-muted transition-colors hover:text-ocean-ink"
        >
          <span>Xem toàn bộ hải trình →</span>
          <HoverWaveUnderline />
        </OceanLink>
      </div>

      {/* Clean Editorial Ruled Depth Index — auto-sweeps on scroll, hover overrides */}
      <ol className="mt-8 divide-y divide-ocean-border border-t border-ocean-border">
        {PROJECTS.map((project, idx) => {
          const isActive = activeIdx === idx;
          const isDimmed = activeIdx !== null && !isActive;

          return (
            <li
              key={project.slug}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className={`relative transition-all duration-400 ${
                isDimmed ? "opacity-45" : "opacity-100"
              }`}
            >
              {/* Crisp hairline accent marker that glides automatically with scroll */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 bg-ocean-accent transition-opacity duration-300"
                style={{ opacity: isActive ? 1 : 0 }}
              />
              <OceanLink
                href={project.route}
                transitionStyle="submersion"
                className={`group grid grid-cols-12 items-baseline gap-3 py-3.5 transition-transform duration-300 sm:gap-4 ${
                  isActive ? "translate-x-2.5" : "hover:translate-x-1.5"
                }`}
              >
                <span className="col-span-2 font-mono text-[11px] tabular-nums text-ocean-accent sm:col-span-2">
                  {project.depthLabel}
                </span>
                <span className="font-editorial col-span-10 text-xl font-normal leading-snug text-ocean-ink sm:col-span-5 sm:text-[1.4rem]">
                  <span className="font-mono mr-2 text-[10.5px] text-ocean-ink-muted">
                    0{project.order}
                  </span>
                  {project.title}
                </span>
                <span className="col-span-10 col-start-3 text-xs text-ocean-ink-muted sm:col-span-4 sm:col-start-auto sm:text-[13px]">
                  {project.zoneName} · {project.shortTitle}
                </span>
                <span
                  className={`hidden text-right font-mono text-xs text-ocean-accent transition-transform duration-300 sm:col-span-1 sm:block ${
                    isActive ? "translate-x-1" : "group-hover:translate-x-1"
                  }`}
                >
                  →
                </span>
              </OceanLink>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
