"use client";

import React from "react";
import { useOcean } from "@/context/OceanContext";

/**
 * Wraps `<main>` so page content smoothly glides & fades during route switches
 * without ever unmounting `<OceanCanvas />` or flickering `<OceanNavigation />`.
 */
export function OceanStage({ children }: { children: React.ReactNode }) {
  const { transitionPhase } = useOcean();

  return (
    <main
      className="ocean-stage flex-1"
      data-transition-phase={transitionPhase}
    >
      {children}
    </main>
  );
}
