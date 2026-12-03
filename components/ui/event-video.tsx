"use client";

import { useEffect, useRef } from "react";
import type { Video } from "@/content/photos";

/**
 * A short, silent event clip that plays like a moving photo: muted, looping, inline, no controls.
 * With reduced motion requested it stays paused on its poster frame. It plays only while on screen.
 */
export function EventVideo({ video, className }: { video: Video; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      el.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={video.src}
      poster={video.poster}
      width={video.width}
      height={video.height}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={video.label}
    />
  );
}
