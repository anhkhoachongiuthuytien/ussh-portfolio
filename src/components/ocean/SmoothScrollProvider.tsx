"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useOcean } from "@/context/OceanContext";

gsap.registerPlugin(ScrollTrigger);

/**
 * Underwater Fluid Scroll Physics (Lenis + GSAP ScrollTrigger):
 * - Underwater weighted inertia (`lerp: 0.085`) synced to `gsap.ticker` with `lagSmoothing(0)`
 * - Respects `[data-lenis-prevent]` on Google Drive `<iframe>` containers so document reading scrolls natively
 * - Exposes clean event hooks (`ocean-lenis-stop`, `ocean-lenis-start`, `ocean-scroll-reset`, `ocean-scroll-to`)
 *   for zero-jump 3-phase route transitions and right-side Depth Rail scrubbing.
 */
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { setScrollProgress, scrollVelocity } = useOcean();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      const onNativeScroll = () => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      };
      const onReset = () => {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        setScrollProgress(0);
        scrollVelocity.current = 0;
        ScrollTrigger.refresh();
      };
      const onScrollTo = (e: Event) => {
        const y = (e as CustomEvent<number>).detail ?? 0;
        window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      window.addEventListener("ocean-scroll-reset", onReset);
      window.addEventListener("ocean-scroll-to", onScrollTo);
      return () => {
        window.removeEventListener("scroll", onNativeScroll);
        window.removeEventListener("ocean-scroll-reset", onReset);
        window.removeEventListener("ocean-scroll-to", onScrollTo);
      };
    }

    const lenis = new Lenis({
      autoRaf: false,
      autoResize: true,
      stopInertiaOnNavigate: true,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
      prevent: (node) =>
        Boolean(
          node.closest?.(
            "[data-lenis-prevent], [data-lenis-prevent-wheel], [data-lenis-prevent-touch], iframe"
          )
        ),
    });
    lenisRef.current = lenis;

    const handleScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      setScrollProgress(instance.progress || 0);
      scrollVelocity.current = instance.velocity || 0;
    };

    const handleStop = () => {
      lenis.stop();
      scrollVelocity.current = 0;
    };

    const handleStart = () => {
      lenis.resize();
      lenis.start();
      ScrollTrigger.refresh();
    };

    const handleReset = () => {
      lenis.stop();
      lenis.resize();
      lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setScrollProgress(0);
      scrollVelocity.current = 0;
      ScrollTrigger.refresh();
    };

    const handleScrollTo = (e: Event) => {
      const targetY = (e as CustomEvent<number>).detail ?? 0;
      lenis.resize();
      lenis.scrollTo(targetY, { immediate: true, force: true });
    };

    lenis.on("scroll", handleScroll);
    window.addEventListener("ocean-lenis-stop", handleStop);
    window.addEventListener("ocean-lenis-start", handleStart);
    window.addEventListener("ocean-scroll-reset", handleReset);
    window.addEventListener("ocean-scroll-to", handleScrollTo);

    // Keep Lenis document height synced across images, Drive iframes & route swaps
    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });
    resizeObserver.observe(document.body);

    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
      // Natural underwater damping snapping cleanly to 0 when settled
      if (Math.abs(scrollVelocity.current) < 0.012) {
        scrollVelocity.current = 0;
      } else {
        scrollVelocity.current *= 0.9;
      }
    };
    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("ocean-lenis-stop", handleStop);
      window.removeEventListener("ocean-lenis-start", handleStart);
      window.removeEventListener("ocean-scroll-reset", handleReset);
      window.removeEventListener("ocean-scroll-to", handleScrollTo);
      gsap.ticker.remove(tickerUpdate);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [setScrollProgress, scrollVelocity]);

  // Recalculate Lenis height & ScrollTrigger cleanly after route mount (including Back/Forward)
  useEffect(() => {
    const syncLayout = () => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(syncLayout);
    const t1 = window.setTimeout(syncLayout, 220);
    const t2 = window.setTimeout(syncLayout, 560);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname]);

  return <>{children}</>;
}
