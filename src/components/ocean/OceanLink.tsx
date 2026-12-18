"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useOcean } from "@/context/OceanContext";
import { TransitionStyle } from "@/data/portfolio";
import { assetPath } from "@/lib/assets";

interface OceanLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  transitionStyle?: TransitionStyle;
  direction?: "forward" | "backward";
  capturePortal?: boolean;
  portalImagePath?: string;
}

export function OceanLink({
  href,
  transitionStyle,
  direction,
  capturePortal = false,
  portalImagePath,
  onClick,
  onMouseEnter,
  onFocus,
  children,
  ...rest
}: OceanLinkProps) {
  const router = useRouter();
  const { navigateWithTransition } = useOcean();

  const handlePrefetch = () => {
    if (href.startsWith("/")) {
      router.prefetch(href);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    e.preventDefault();
    e.currentTarget.blur();
    let portalRect = undefined;
    if (capturePortal && e.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      portalRect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        imagePath: portalImagePath,
      };
    }
    navigateWithTransition(href, {
      style: transitionStyle,
      direction,
      portalRect,
    });
  };

  return (
    <a
      href={assetPath(href)}
      onClick={handleClick}
      onMouseEnter={(e) => {
        handlePrefetch();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        handlePrefetch();
        onFocus?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
