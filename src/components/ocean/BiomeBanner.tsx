"use client";

import React, { useEffect, useState } from "react";
import { Water } from "@paper-design/shaders-react";
import { BiomeDefinition } from "@/data/portfolio";
import { useOcean } from "@/context/OceanContext";
import { assetPath } from "@/lib/assets";

interface BiomeBannerProps {
  biome: BiomeDefinition;
  heightClass?: string;
  children?: React.ReactNode;
}

export function BiomeBanner({
  biome,
  heightClass = "min-h-[340px] sm:min-h-[400px]",
  children,
}: BiomeBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [clientReady, setClientReady] = useState(false);
  const { ecosystemMode } = useOcean();

  useEffect(() => {
    setClientReady(true);
  }, []);

  const showWaterShader =
    clientReady && ecosystemMode === "full" && !imgFailed;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-ocean-border shadow-sm ${heightClass}`}
      style={{
        background: `radial-gradient(circle at 20% 20%, ${biome.threeColors.accent}44 0%, transparent 55%), linear-gradient(135deg, ${biome.threeColors.bg} 0%, ${biome.threeColors.fog} 100%)`,
      }}
    >
      {/* Crisp immediate static photograph underneath (SSR + reduced-motion + fallback) */}
      {!imgFailed && (
        <img
          src={assetPath(biome.imagePath)}
          alt={biome.zoneTitle}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000"
        />
      )}

      {/* Live @paper-design/shaders-react Water Caustic Refraction Layer */}
      {showWaterShader && (
        <div
          aria-hidden="true"
          className="no-print pointer-events-none absolute inset-0 opacity-85"
        >
          <Water
            image={assetPath(biome.imagePath)}
            colorBack={biome.threeColors.bg}
            colorHighlight={biome.threeColors.light}
            highlights={biome.isDark ? 0.16 : 0.24}
            layering={0.32}
            edges={0}
            caustic={0.18}
            waves={0.12}
            size={1.65}
            scale={1.12}
            speed={0.42}
            fit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}

      {/* Atmospheric gradient scrim preserving WCAG >= 4.5:1 contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "var(--biome-hero-scrim)" }}
      />

      {/* Safe reading corridor overlay content */}
      <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-10 lg:p-12">
        {children}
      </div>
    </div>
  );
}
