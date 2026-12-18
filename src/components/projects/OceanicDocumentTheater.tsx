"use client";

import React, { useState } from "react";
import { ProjectItem } from "@/data/portfolio";
import { OceanLink } from "@/components/ocean/OceanLink";
import {
  HoverWaveUnderline,
  MagneticWrap,
} from "@/components/typography/KineticTypography";

interface OceanicDocumentTheaterProps {
  project: ProjectItem;
  prevProject?: ProjectItem;
  nextProject?: ProjectItem;
}

/**
 * Borderless Unaltered Original Google Drive Reader (Zero Button Clutter):
 * - Direct `<iframe>` (`/preview`) preserving 100% of original work
 * - Clean hairline caption with 1 understated external link (no chunky toolbar)
 * - Bottom flat typography navigation for Prev / Next lesson glide
 */
export function OceanicDocumentTheater({
  project,
  prevProject,
  nextProject,
}: OceanicDocumentTheaterProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);

  return (
    <section
      aria-label="Tài liệu bài làm gốc nhúng trực tiếp từ Google Drive"
      className="space-y-6"
    >
      {/* Hairline Document Meta Line (Zero pill buttons) */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ocean-border pb-3">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-ocean-accent">
            TÀI LIỆU BÀI LÀM NGUYÊN BẢN · GOOGLE DRIVE
          </p>
          <p className="mt-1 text-sm text-ocean-ink">
            {project.originalFileName}
          </p>
        </div>

        <MagneticWrap maxPull={3.5}>
          <a
            href={project.driveViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative pb-1 font-mono text-xs text-ocean-ink-muted transition-colors hover:text-ocean-ink"
          >
            <span>Mở trên Google Drive ↗</span>
            <HoverWaveUnderline />
          </a>
        </MagneticWrap>
      </div>

      {/* High-Contrast Safe Reading Corridor Iframe (data-lenis-prevent ensures 100% smooth native Drive scroll) */}
      <div
        data-lenis-prevent="true"
        data-lenis-prevent-wheel="true"
        data-lenis-prevent-touch="true"
        className="relative min-h-[84vh] w-full overflow-hidden border border-ocean-border bg-ocean-surface-solid"
      >
        {!iframeLoaded && (
          <div
            aria-live="polite"
            className="ocean-skeleton absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 p-6 text-center"
          >
            <span className="font-mono text-xs tracking-[0.2em] text-ocean-ink-muted">
              {project.depthLabel}
            </span>
            <p className="font-editorial text-2xl text-ocean-ink">
              Đang tải nguyên bản bài làm từ Google Drive…
            </p>
          </div>
        )}

        <iframe
          src={project.drivePreviewUrl}
          title={`Tài liệu gốc: ${project.title}`}
          allow="autoplay"
          loading="lazy"
          onLoad={() => setIframeLoaded(true)}
          className={`h-[85vh] min-h-[680px] w-full border-0 transition-opacity duration-500 ${
            iframeLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Minimal Bottom Prev / Next Flat Text Glide */}
      <nav
        aria-label="Chuyển tiếp bài tập"
        className="flex flex-wrap items-baseline justify-between gap-6 border-t border-ocean-border pt-10"
      >
        <div>
          {prevProject ? (
            <OceanLink
              href={prevProject.route}
              transitionStyle="current"
              direction="backward"
              className="group inline-block"
            >
              <span className="font-mono block text-[10px] tracking-[0.2em] text-ocean-ink-muted">
                ← BÀI TRƯỚC · {prevProject.depthLabel}
              </span>
              <span className="font-editorial mt-1 block text-2xl text-ocean-ink transition-colors group-hover:text-ocean-accent">
                {prevProject.shortTitle}
              </span>
            </OceanLink>
          ) : (
            <OceanLink
              href="/projects"
              transitionStyle="submersion"
              direction="backward"
              className="group inline-block"
            >
              <span className="font-mono block text-[10px] tracking-[0.2em] text-ocean-ink-muted">
                ← QUAY LẠI
              </span>
              <span className="font-editorial mt-1 block text-2xl text-ocean-ink transition-colors group-hover:text-ocean-accent">
                Trạm Lặn Hải Lưu
              </span>
            </OceanLink>
          )}
        </div>

        <div className="text-right">
          {nextProject ? (
            <OceanLink
              href={nextProject.route}
              transitionStyle="current"
              direction="forward"
              className="group inline-block"
            >
              <span className="font-mono block text-[10px] tracking-[0.2em] text-ocean-ink-muted">
                BÀI TIẾP THEO · {nextProject.depthLabel} →
              </span>
              <span className="font-editorial mt-1 block text-2xl text-ocean-ink transition-colors group-hover:text-ocean-accent">
                {nextProject.shortTitle}
              </span>
            </OceanLink>
          ) : (
            <OceanLink
              href="/reflection"
              transitionStyle="ascension"
              direction="forward"
              className="group inline-block"
            >
              <span className="font-mono block text-[10px] tracking-[0.2em] text-ocean-ink-muted">
                -3800M → 0M →
              </span>
              <span className="font-editorial mt-1 block text-2xl italic text-ocean-ink transition-colors group-hover:text-ocean-accent">
                Hành trình Trồi lên mặt biển
              </span>
            </OceanLink>
          )}
        </div>
      </nav>
    </section>
  );
}
