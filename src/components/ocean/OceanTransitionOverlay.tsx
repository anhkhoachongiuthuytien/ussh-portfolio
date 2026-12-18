"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useOcean } from "@/context/OceanContext";

const POWER3_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const POWER2_IN_OUT: [number, number, number, number] = [0.45, 0, 0.55, 1];

const DIVE_BUBBLES = [
  { left: "14%", size: 5, delay: "0ms", dur: "620ms" },
  { left: "26%", size: 7, delay: "40ms", dur: "680ms" },
  { left: "38%", size: 4, delay: "80ms", dur: "580ms" },
  { left: "52%", size: 8, delay: "20ms", dur: "660ms" },
  { left: "64%", size: 5, delay: "90ms", dur: "600ms" },
  { left: "78%", size: 6, delay: "50ms", dur: "640ms" },
  { left: "88%", size: 4, delay: "110ms", dur: "590ms" },
] as const;

/**
 * 3-Phase Translucent Underwater Depth Veil Transition (`0.65s – 0.72s`, Zero Flash / Zero Jump):
 * - Dive (`/` -> `/projects` -> `/projects/bai-1..7`): subtle translucent veil + rising micro-bubbles stream
 * - Current Drift (`/projects/bai-X` <-> `/projects/bai-Y`): horizontal sweeping water-light streak
 * - Ascend (to `/reflection` or surfacing -> `/`): soft golden-aqua sunbeam veil opening from top edge
 * - Reduced motion: clean 0.2s fade only (zero blur/bubbles/translate)
 */
export function OceanTransitionOverlay() {
  const { transition } = useOcean();

  return (
    <AnimatePresence mode="wait">
      {transition && (
        <motion.div
          key={`ocean-veil-${transition.mode}-${transition.toBiome.id}`}
          data-transition-overlay={transition.mode}
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-[90] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: transition.mode === "reduced" ? 0.14 : 0.28,
            ease: transition.mode === "reduced" ? "easeOut" : POWER2_IN_OUT,
          }}
        >
          {/* Base Translucent Underwater Depth Refraction Veil matched to destination biome */}
          <div
            className={`absolute inset-0 ${
              transition.mode === "reduced" ? "" : "backdrop-blur-[10px]"
            }`}
            style={{
              background:
                transition.mode === "reduced"
                  ? `${transition.toBiome.threeColors.bg}cc`
                  : `linear-gradient(180deg, ${transition.fromBiome.threeColors.bg}c8 0%, ${transition.toBiome.threeColors.bg}e8 52%, ${transition.toBiome.threeColors.fog}f0 100%)`,
            }}
          />

          {/* MODE 1: DIVE — Downward depth current wave + delicate rising micro-bubbles */}
          {transition.mode === "dive" && (
            <>
              <motion.div
                className="absolute -inset-x-10 h-[55vh]"
                style={{
                  background: `radial-gradient(ellipse 78% 48% at 50% 50%, ${transition.toBiome.threeColors.accent}2e 0%, transparent 72%)`,
                }}
                initial={{ y: "68vh", opacity: 0.15 }}
                animate={{ y: "18vh", opacity: 0.8 }}
                exit={{ y: "-32vh", opacity: 0 }}
                transition={{ duration: 0.64, ease: POWER3_OUT }}
              />
              <div className="absolute inset-0">
                {DIVE_BUBBLES.map((b, i) => (
                  <span
                    key={i}
                    className="animate-bubble-rise absolute bottom-0 rounded-full border border-white/35 bg-white/10"
                    style={{
                      left: b.left,
                      width: b.size,
                      height: b.size,
                      animationDelay: b.delay,
                      ["--bubble-duration" as string]: b.dur,
                    }}
                  />
                ))}
              </div>
            </>
          )}

          {/* MODE 2: CURRENT DRIFT — Horizontal sweeping underwater light streak */}
          {(transition.mode === "drift-next" ||
            transition.mode === "drift-prev") && (
            <motion.div
              className="absolute inset-y-0 w-[62vw]"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${transition.toBiome.threeColors.accent}34 45%, ${transition.toBiome.threeColors.light}22 55%, transparent 100%)`,
              }}
              initial={{
                x: transition.mode === "drift-next" ? "85vw" : "-55vw",
                opacity: 0.2,
              }}
              animate={{
                x: "20vw",
                opacity: 0.85,
              }}
              exit={{
                x: transition.mode === "drift-next" ? "-55vw" : "95vw",
                opacity: 0,
              }}
              transition={{ duration: 0.62, ease: POWER3_OUT }}
            />
          )}

          {/* MODE 3: ASCEND — Soft sunlit overhead curtain opening from top edge */}
          {transition.mode === "ascend" && (
            <motion.div
              className="absolute inset-x-0 top-0 h-[68vh]"
              style={{
                background: `radial-gradient(ellipse 74% 58% at 50% -6%, rgba(255, 232, 184, 0.42) 0%, ${transition.toBiome.threeColors.accent}24 44%, transparent 78%)`,
                mixBlendMode: "screen",
              }}
              initial={{ y: "-24vh", opacity: 0.15 }}
              animate={{ y: "0vh", opacity: 0.88 }}
              exit={{ y: "18vh", opacity: 0 }}
              transition={{ duration: 0.64, ease: POWER3_OUT }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
