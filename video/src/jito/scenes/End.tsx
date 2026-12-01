import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS, COLORS, FONTS, TEXT, TIMING } from "../config";
import { clamp, Plate } from "../fx";
import type { Corners } from "../timeline";

const CARD_W = 540;
const CARD_H = 960;

/** CSS matrix3d that maps a w×h box onto four corners (TL, TR, BR, BL). */
export const cornerPin = (w: number, h: number, c: Corners): string => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = c;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, cc = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  // unit square → quad, preceded by scaling the w×h box to the unit square
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, cc, f, 0, 1];
  return `matrix3d(${m.join(",")})`;
};

const EndCard: React.FC<{ hasLogo: boolean }> = ({ hasLogo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const E = TIMING.end2;
  const logoIn = spring({ frame: frame - E.logoIn, fps, config: { damping: 200 } });
  // logo leaves first, then the title arrives: no overlap
  const logoOut = interpolate(frame, [E.swapToText - 10, E.swapToText], [0, 1], clamp);
  const swap = spring({ frame: frame - E.swapToText, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        width: CARD_W,
        height: CARD_H,
        position: "relative",
        background: COLORS.ivory,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: logoIn * (1 - logoOut),
          transform: `scale(${0.92 + logoIn * 0.08 - logoOut * 0.05})`,
        }}
      >
        {hasLogo ? (
          <Img src={staticFile(ASSETS.logo)} style={{ width: 300, height: 300, objectFit: "contain" }} />
        ) : (
          <div
            style={{
              fontFamily: FONTS.bold,
              fontWeight: 700,
              fontSize: 46,
              lineHeight: 1.15,
              letterSpacing: "0.08em",
              textAlign: "center",
              color: COLORS.black,
            }}
          >
            {TEXT.logoFallback.split(" ").map((w) => (
              <div key={w} style={{ color: w === "YOUTH" ? COLORS.glow : COLORS.black }}>
                {w}
              </div>
            ))}
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: swap,
          transform: `translateY(${(1 - swap) * 24}px)`,
        }}
      >
        <div style={{ fontFamily: FONTS.bold, fontWeight: 700, fontSize: 64, color: COLORS.black }}>{TEXT.endTitle}</div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONTS.light,
            fontWeight: 300,
            fontSize: 22,
            letterSpacing: "0.4em",
            color: COLORS.glow,
          }}
        >
          {TEXT.endSubtitle.toUpperCase()}
        </div>
      </AbsoluteFill>
    </div>
  );
};

export const EndScene: React.FC<{ hasPlate: boolean; corners: Corners[] | null; hasLogo: boolean }> = ({
  hasPlate,
  corners,
  hasLogo,
}) => {
  const frame = useCurrentFrame();
  if (hasPlate && corners) {
    const c = corners[Math.min(frame, corners.length - 1)];
    // the screen lights up as the card appears
    const glow = interpolate(frame, [0, 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Plate src={ASSETS.plates.s4} present />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transformOrigin: "0 0",
            transform: cornerPin(CARD_W, CARD_H, c),
            boxShadow: `0 0 80px ${COLORS.glow}${glow > 0.5 ? "66" : "22"}`,
          }}
        >
          <EndCard hasLogo={hasLogo} />
        </div>
      </AbsoluteFill>
    );
  }
  // No laptop clip (or no screen found): end card full screen.
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ivory, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${1920 / CARD_H})` }}>
        <EndCard hasLogo={hasLogo} />
      </div>
    </AbsoluteFill>
  );
};
