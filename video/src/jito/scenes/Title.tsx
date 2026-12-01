import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ASSETS, COLORS, FONTS, TEXT, TIMING } from "../config";
import { clamp, GlowBackground, Plate } from "../fx";

const T = TIMING.title2;

const SpacedLine: React.FC<{ text: string; offset: number; layer: "bloom" | "sharp" }> = ({ text, offset, layer }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre" }}>
      {text.split("").map((ch, i) => {
        const start = (offset + i) * T.letterStagger;
        const o = interpolate(frame, [start, start + T.letterFade], [0, 1], clamp);
        const rise = interpolate(frame, [start, start + T.letterFade + 6], [10, 0], clamp);
        return (
          <span
            key={i}
            style={{
              opacity: o,
              transform: `translateY(${rise}px)`,
              display: "inline-block",
              width: ch === " " ? 44 : undefined,
              marginRight: ch === " " ? 0 : 26,
            }}
          >
            {layer === "bloom" ? ch : ch}
          </span>
        );
      })}
    </div>
  );
};

const Lines: React.FC<{ layer: "bloom" | "sharp" }> = ({ layer }) => {
  let offset = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      {TEXT.titleLines.map((line) => {
        const el = <SpacedLine key={line} text={line} offset={offset} layer={layer} />;
        offset += line.length;
        return el;
      })}
    </div>
  );
};

export const TitleScene: React.FC<{ hasPlate: boolean }> = ({ hasPlate }) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, 60], [1, 1.045]);
  const bloom = interpolate(frame, [10, 35, 60], [0.4, 0.9, 0.7], clamp);
  const textStyle: React.CSSProperties = {
    fontFamily: FONTS.light,
    fontWeight: 300,
    fontSize: 62,
    color: COLORS.ivory,
    textAlign: "center",
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {hasPlate ? (
          <AbsoluteFill style={{ filter: "brightness(0.7)" }}>
            <Plate src={ASSETS.plates.s2} present />
          </AbsoluteFill>
        ) : (
          <GlowBackground x={50} y={50} size={70} strength={0.75} />
        )}
      </AbsoluteFill>
      {/* soft dark band so the thin type reads over any plate */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 22% at 50% 47%, ${COLORS.black}aa 0%, transparent 100%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
        <div style={{ position: "relative" }}>
          <div
            style={{
              ...textStyle,
              position: "absolute",
              inset: 0,
              color: COLORS.glow,
              filter: "blur(14px)",
              opacity: bloom,
            }}
          >
            <Lines layer="bloom" />
          </div>
          <div style={{ ...textStyle, position: "relative", textShadow: `0 0 18px ${COLORS.ivory}66` }}>
            <Lines layer="sharp" />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
