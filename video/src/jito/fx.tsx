import React from "react";
import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { COLORS } from "./config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Dark room with an orange lamp glow. Used whenever a plate clip is missing. */
export const GlowBackground: React.FC<{ x?: number; y?: number; size?: number; strength?: number }> = ({
  x = 50,
  y = 62,
  size = 75,
  strength = 1,
}) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame / 9) * 0.02 + (random(`f${Math.floor(frame / 3)}`) - 0.5) * 0.02;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill
        style={{
          opacity: strength * flicker,
          background: `radial-gradient(ellipse ${size}% ${size * 0.62}% at ${x}% ${y}%, ${COLORS.glow}cc 0%, ${COLORS.ember}88 38%, ${COLORS.black}00 78%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** A prepped plate clip (already graded by scripts/prep_plates.sh), or the glow fallback. */
export const Plate: React.FC<{ src: string; present: boolean; fallback?: React.ReactNode }> = ({
  src,
  present,
  fallback,
}) => {
  if (!present) return <>{fallback ?? <GlowBackground />}</>;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** Animated film grain: SVG turbulence with a new seed every frame. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 85% 70% at 50% 48%, transparent 45%, ${COLORS.black}b3 100%)`,
    }}
  />
);

/** A quick warm light flash at each cut. */
export const CutFlashes: React.FC<{ cuts: number[]; length: number }> = ({ cuts, length }) => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const c of cuts) {
    o = Math.max(o, interpolate(frame, [c - 2, c, c + length], [0, 0.85, 0], clamp));
  }
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: o,
        mixBlendMode: "screen",
        background: `radial-gradient(ellipse 90% 70% at 50% 50%, ${COLORS.ivory} 0%, ${COLORS.glow} 55%, ${COLORS.ember} 100%)`,
      }}
    />
  );
};

export const FadeToBlack: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [from, to], [0, 1], clamp);
  return <AbsoluteFill style={{ backgroundColor: COLORS.black, opacity: o, pointerEvents: "none" }} />;
};

export { clamp };
