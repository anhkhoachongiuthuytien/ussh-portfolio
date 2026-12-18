"use client";

import React from "react";
import { useOcean } from "@/context/OceanContext";

/**
 * Wraps `<main>` so page content smoothly glides & fades along the active
 * directional ocean vector (`dive`, `drift-next`, `drift-prev`, `ascend`, `reduced`)
 * without ever unmounting `<OceanCanvas />` or flickering `<OceanNavigation />`.
 */
export function OceanStage({ children }: { children: React.ReactNode }) {
  const { transitionPhase, transitionMode } = useOcean();

  return (
    <main
      className="ocean-stage flex-1"
      data-transition-phase={transitionPhase}
      data-transition-mode={transitionMode}
    >
      {children}
    </main>
  );
}
