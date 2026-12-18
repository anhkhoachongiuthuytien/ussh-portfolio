"use client";

import React, { useEffect } from "react";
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
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      window.addEventListener("ocean-scroll-reset", onReset);
      return () => {
        window.removeEventListener("scroll", onNativeScroll);
        window.removeEventListener("ocean-scroll-reset", onReset);
      };
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    const handleScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      setScrollProgress(instance.progress || 0);
      scrollVelocity.current = instance.velocity || 0;
    };

    const handleReset = () => {
      lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setScrollProgress(0);
      scrollVelocity.current = 0;
      ScrollTrigger.refresh();
    };

    lenis.on("scroll", handleScroll);
    window.addEventListener("ocean-scroll-reset", handleReset);

    const tickerUpdate = (time: number) => {
      lenis.raf(time * 1000);
      scrollVelocity.current *= 0.92;
    };
    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("ocean-scroll-reset", handleReset);
      gsap.ticker.remove(tickerUpdate);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
    };
  }, [setScrollProgress, scrollVelocity]);

  // Keep ScrollTrigger synced cleanly after every route render without visible jump
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return <>{children}</>;
}
