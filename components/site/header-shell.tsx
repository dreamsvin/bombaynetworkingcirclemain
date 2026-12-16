"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Sticky header that slides away while scrolling down and returns on the way up. At the very top it is clear, so a
 * full-bleed hero shows through; once you scroll it gains its dark glass background. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const [top, setTop] = useState(true);
  const last = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < 24);
      // Never hide near the top, and ignore tiny jitters.
      if (y < 120) setHidden(false);
      else if (Math.abs(y - last.current) > 8) setHidden(y > last.current && !document.getElementById("mobile-menu"));
      last.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-hidden={hidden}
      data-top={top}
      onFocusCapture={() => setHidden(false)}
      className="site-header sticky top-0 z-header border-b-2 border-line bg-bg/75 backdrop-blur-md supports-[backdrop-filter]:bg-bg/55"
    >
      {children}
    </header>
  );
}
