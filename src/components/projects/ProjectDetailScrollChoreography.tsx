"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProjectItem } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface ProjectDetailScrollChoreographyProps {
  slug: ProjectItem["slug"];
  depthLabel: string;
  accentHex: string;
  children: React.ReactNode;
}

/**
 * Biome-Tailored Scroll Choreography Wrapper for `/projects/bai-1` -> `/projects/bai-7`
 * Gives each of the 7 detail pages a distinct physical scroll signature matching its ocean layer:
 * - Aperture expansion on the 16:9 specimen plate
 * - Staggered hairline draw on the museum marginalia plaque
 * - Unique per-biome ambient scroll physics (coral tick slide, kelp sway, twilight focus-pull,
 *   lateral current shear, jellyfish buoyancy, trench symmetry, hydrothermal dual opposing currents)
 * - Smooth entrance elevation on the Google Drive document theater (zero interference with iframe scroll)
 */
export function ProjectDetailScrollChoreography({
  slug,
  depthLabel,
  accentHex,
  children,
}: ProjectDetailScrollChoreographyProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // 1. Header title vs. museum marginalia counter-parallax
      const titleCol = root.querySelector<HTMLElement>("[data-detail-title]");
      const plaqueCol = root.querySelector<HTMLElement>("[data-detail-plaque]");
      const headerEl = root.querySelector<HTMLElement>("[data-detail-header]");

      if (headerEl && titleCol) {
        gsap.to(titleCol, {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: headerEl,
            start: "top 14%",
            end: "bottom 15%",
            scrub: 0.7,
          },
        });
      }

      if (headerEl && plaqueCol && window.innerWidth >= 1024) {
        gsap.fromTo(
          plaqueCol,
          { y: 18 },
          {
            y: -18,
            ease: "none",
            scrollTrigger: {
              trigger: headerEl,
              start: "top 20%",
              end: "bottom 10%",
              scrub: 0.85,
            },
          }
        );
      }

      // 2. Museum exhibit plaque hairline rows draw smoothly on load
      const plaqueRows = root.querySelectorAll<HTMLElement>(
        "[data-detail-plaque-row]"
      );
      if (plaqueRows.length) {
        gsap.fromTo(
          plaqueRows,
          { opacity: 0, x: 14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            delay: 0.12,
          }
        );
      }

      // 3. Cinematic Underwater Aperture Plate + Biome-Specific Scroll Physics
      const plateWrap = root.querySelector<HTMLElement>("[data-detail-plate]");
      const plateCaption = root.querySelector<HTMLElement>(
        "[data-detail-plate-caption]"
      );

      if (plateWrap) {
        // Biome-specific entrance motion
        const fromVars: gsap.TweenVars =
          slug === "bai-2"
            ? {
                scale: 0.94,
                rotateZ: -1.1,
                clipPath: "inset(6% 2% 6% 2% round 2px)",
              }
            : slug === "bai-4"
              ? {
                  scale: 0.95,
                  x: -28,
                  clipPath: "inset(4% 4% 4% 0% round 2px)",
                }
              : slug === "bai-5"
                ? {
                    scale: 0.93,
                    y: 26,
                    clipPath: "inset(7% 3% 7% 3% round 4px)",
                  }
                : slug === "bai-6"
                  ? {
                      scale: 0.94,
                      clipPath: "inset(8% 6% 8% 6% round 2px)",
                    }
                  : slug === "bai-7"
                    ? {
                        scale: 0.95,
                        clipPath: "inset(0% 6% 0% 6% round 2px)",
                      }
                    : {
                        scale: 0.95,
                        clipPath: "inset(6% 2% 6% 2% round 2px)",
                      };

        const toVars: gsap.TweenVars =
          slug === "bai-2"
            ? {
                scale: 1,
                rotateZ: 0.45,
                clipPath: "inset(0% 0% 0% 0% round 2px)",
              }
            : slug === "bai-4"
              ? {
                  scale: 1,
                  x: 8,
                  clipPath: "inset(0% 0% 0% 0% round 2px)",
                }
              : {
                  scale: 1,
                  x: 0,
                  y: 0,
                  rotateZ: 0,
                  clipPath: "inset(0% 0% 0% 0% round 2px)",
                };

        gsap.fromTo(plateWrap, fromVars, {
          ...toVars,
          ease: "none",
          scrollTrigger: {
            trigger: plateWrap,
            start: "top 88%",
            end: "center 42%",
            scrub: 0.7,
          },
        });
      }

      if (plateCaption) {
        gsap.fromTo(
          plateCaption,
          { x: slug === "bai-4" ? -24 : 0, opacity: 0.45 },
          {
            x: slug === "bai-4" ? 14 : 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: plateCaption,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.6,
            },
          }
        );
      }

      // 4. Biome-Unique Scroll Signature Motif Hairline
      const sigRuleA = root.querySelector<HTMLElement>("[data-biome-sig-a]");
      const sigRuleB = root.querySelector<HTMLElement>("[data-biome-sig-b]");
      if (sigRuleA) {
        gsap.fromTo(
          sigRuleA,
          { scaleX: 0.08, xPercent: slug === "bai-7" ? -18 : 0 },
          {
            scaleX: 1,
            xPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sigRuleA,
              start: "top 92%",
              end: "top 35%",
              scrub: 0.65,
            },
          }
        );
      }
      if (sigRuleB) {
        gsap.fromTo(
          sigRuleB,
          { scaleX: 0.08, xPercent: 18 },
          {
            scaleX: 1,
            xPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sigRuleB,
              start: "top 92%",
              end: "top 35%",
              scrub: 0.65,
            },
          }
        );
      }

      // 5. Google Drive Document Theater Smooth Elevation Reveal
      const docTheater = root.querySelector<HTMLElement>("[data-detail-theater]");
      if (docTheater) {
        gsap.fromTo(
          docTheater,
          { y: 34, scale: 0.985, opacity: 0.55 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: docTheater,
              start: "top 92%",
              end: "top 52%",
              scrub: 0.65,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [slug]);

  return (
    <div ref={rootRef} className="relative">
      {children}

      {/* Minimalist Biome-Tailored Hairline Depth Watermark anchored softly above Document Theater */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-4 flex items-center gap-4 opacity-70"
      >
        {slug === "bai-7" ? (
          <>
            <div
              data-biome-sig-a="true"
              className="h-px flex-1 origin-left"
              style={{
                background:
                  "linear-gradient(90deg, #e39660 0%, rgba(227,150,96,0.2) 100%)",
              }}
            />
            <span className="font-mono text-[9.5px] tracking-[0.2em] text-ocean-ink-muted">
              {depthLabel} · HYDROTHERMAL CONVERGENCE
            </span>
            <div
              data-biome-sig-b="true"
              className="h-px flex-1 origin-right"
              style={{
                background:
                  "linear-gradient(270deg, #66c2cf 0%, rgba(102,194,207,0.2) 100%)",
              }}
            />
          </>
        ) : (
          <>
            <span className="font-mono text-[9.5px] tracking-[0.2em] text-ocean-ink-muted">
              {depthLabel}
            </span>
            <div
              data-biome-sig-a="true"
              className="h-px flex-1 origin-left"
              style={{
                background: `linear-gradient(90deg, ${accentHex} 0%, transparent 100%)`,
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
