"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useOcean } from "@/context/OceanContext";

gsap.registerPlugin(ScrollTrigger);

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
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const handleScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      setScrollProgress(instance.progress || 0);
      scrollVelocity.current = instance.velocity || 0;
    };

    const handleReset = () => {
      lenis.stop();
      lenis.start();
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
    window.addEventListener("ocean-scroll-reset", handleReset);
    window.addEventListener("ocean-scroll-to", handleScrollTo);

    // Watch document height changes (images, iframes, route swaps) so Lenis never traps scroll at stale height
    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });
    resizeObserver.observe(document.body);

    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
      scrollVelocity.current *= 0.92;
    };
    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("ocean-scroll-reset", handleReset);
      window.removeEventListener("ocean-scroll-to", handleScrollTo);
      gsap.ticker.remove(tickerUpdate);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [setScrollProgress, scrollVelocity]);

  // Recalculate Lenis scroll height & ScrollTrigger cleanly after every route swap
  useEffect(() => {
    const syncLayout = () => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(syncLayout);
    const t1 = window.setTimeout(syncLayout, 180);
    const t2 = window.setTimeout(syncLayout, 520);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname]);

  return <>{children}</>;
}
