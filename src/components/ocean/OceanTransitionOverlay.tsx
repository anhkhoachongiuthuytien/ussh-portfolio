"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useOcean } from "@/context/OceanContext";

const POWER2_IN_OUT: [number, number, number, number] = [0.45, 0, 0.55, 1];

/**
 * Single Unified, Minimalist Underwater Depth Veil Transition (0.55s–0.60s, power2.inOut)
 * - ZERO harsh flashing cards, ZERO cartoon bubble clutter, ZERO sudden light/dark jumps
 * - Gently glides a soft translucent depth-current veil across the viewport during route swap
 *   while `<OceanCanvas />` remains permanently mounted underneath without ever reloading.
 */
export function OceanTransitionOverlay() {
  const { transition } = useOcean();

  return (
    <AnimatePresence mode="wait">
      {transition && (
        <motion.div
          key={`ocean-veil-${transition.toBiome.id}`}
          data-transition-overlay="depth-veil"
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-[90] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: POWER2_IN_OUT }}
        >
          {/* Soft translucent depth gradient matched smoothly to destination ocean tone */}
          <div
            className="absolute inset-0 backdrop-blur-[8px]"
            style={{
              background: `linear-gradient(180deg, ${transition.fromBiome.threeColors.bg}cc 0%, ${transition.toBiome.threeColors.bg}eb 55%, ${transition.toBiome.threeColors.fog}f2 100%)`,
            }}
          />

          {/* Subtle drifting underwater current refraction wave gliding with dive/ascent direction */}
          <motion.div
            className="absolute -inset-x-10 h-[55vh]"
            style={{
              background: `radial-gradient(ellipse 80% 50% at 50% 50%, ${transition.toBiome.threeColors.accent}2e 0%, transparent 72%)`,
            }}
            initial={{
              y: transition.direction === "forward" ? "65vh" : "-25vh",
              opacity: 0.2,
            }}
            animate={{
              y: transition.direction === "forward" ? "15vh" : "25vh",
              opacity: 0.75,
            }}
            exit={{
              y: transition.direction === "forward" ? "-35vh" : "75vh",
              opacity: 0,
            }}
            transition={{ duration: 0.54, ease: POWER2_IN_OUT }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
