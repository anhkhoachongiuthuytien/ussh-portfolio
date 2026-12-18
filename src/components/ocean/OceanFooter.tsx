"use client";

import React from "react";
import { STUDENT_PROFILE } from "@/data/portfolio";
import {
  HoverWaveUnderline,
  MagneticWrap,
} from "@/components/typography/KineticTypography";
import { assetPath } from "@/lib/assets";

/**
 * Whisper-quiet exhibition colophon — carries official USSH crest & inherits unified biome palette.
 */
export function OceanFooter() {
  return (
    <footer className="no-print relative z-20 px-6 pb-10 pt-14 text-ocean-ink-muted transition-colors duration-700 sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 border-t border-ocean-border pt-6 text-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <img
            src={assetPath(STUDENT_PROFILE.usshLogoPath)}
            alt="Logo USSH – ĐHQGHN"
            className="h-5 w-5 shrink-0 rounded-full bg-white/90 object-contain p-[1px]"
          />
          <p className="font-mono text-[11px]">
            {STUDENT_PROFILE.fullName} · MSV {STUDENT_PROFILE.studentId} ·{" "}
            {STUDENT_PROFILE.className} · {STUDENT_PROFILE.universityShort}
          </p>
        </div>

        <div className="flex items-center gap-6">
          <MagneticWrap maxPull={3.5}>
            <a
              href={STUDENT_PROFILE.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative pb-1 transition-colors hover:text-ocean-ink"
            >
              <span>Kho tài liệu Google Drive gốc</span>
              <HoverWaveUnderline />
            </a>
          </MagneticWrap>
          <span className="font-mono text-[10px] opacity-80">
            Ctrl + P · Lưu hồ sơ A4
          </span>
        </div>
      </div>
    </footer>
  );
}
