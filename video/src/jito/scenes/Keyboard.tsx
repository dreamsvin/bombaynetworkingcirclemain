import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, FONTS, SAFE, TEXT, TIMING, ASSETS } from "../config";
import { clamp, GlowBackground, Plate } from "../fx";

const ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];
const KEY = 86;
const GAP = 12;
const K = TIMING.keyboard;
const hero = new Set<string>(TEXT.litKeys);

// Each non-hero key gets its own switch-off frame, in a fixed shuffled order.
const offFrames: Record<string, number> = (() => {
  const keys = ROWS.flat().filter((k) => !hero.has(k));
  const order = [...keys].sort((a, b) => random(`kb-${a}`) - random(`kb-${b}`));
  const out: Record<string, number> = {};
  order.forEach((k, i) => {
    out[k] = Math.round(K.darkenStart + (i / (order.length - 1)) * (K.darkenEnd - K.darkenStart));
  });
  return out;
})();

const typedAt = (i: number) => K.typeStart + i * K.framesPerChar;

const Key: React.FC<{ label: string; width?: number }> = ({ label, width = KEY }) => {
  const frame = useCurrentFrame();
  const isHero = hero.has(label);
  const off = offFrames[label];
  const lit = isHero ? 1 : interpolate(frame, [off, off + 4], [1, 0], clamp);
  // Hero keys brighten once the others are dark, and pulse when their letter is typed.
  const heroBoost = isHero ? interpolate(frame, [K.darkenEnd - 6, K.darkenEnd + 4], [0, 1], clamp) : 0;
  let press = 0;
  TEXT.typed.split("").forEach((ch, i) => {
    if (ch === label) press = Math.max(press, interpolate(frame, [typedAt(i), typedAt(i) + 1, typedAt(i) + 6], [0, 1, 0], clamp));
  });
  const glow = 0.35 * lit + heroBoost * 0.65 + press * 0.6;
  return (
    <div
      style={{
        width,
        height: KEY,
        borderRadius: 14,
        background: `linear-gradient(180deg, #221B17 0%, ${COLORS.keyOff} 100%)`,
        boxShadow: `0 0 ${10 + glow * 26}px rgba(255,255,255,${glow * 0.42}), inset 0 -3px 0 rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)`,
        border: `1px solid rgba(255,255,255,${0.05 + glow * 0.25})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${1 - press * 0.06})`,
        fontFamily: FONTS.bold,
        fontWeight: 700,
        fontSize: 30,
        color: COLORS.keyLit,
        textShadow: `0 0 ${6 + glow * 16}px rgba(255,255,255,${0.3 + glow * 0.6})`,
      }}
    >
      <span style={{ opacity: 0.08 + 0.92 * Math.max(lit, heroBoost) }}>{label}</span>
    </div>
  );
};

export const CodeKeyboard: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: GAP, alignItems: "center" }}>
    {ROWS.map((row, r) => (
      <div key={r} style={{ display: "flex", gap: GAP, marginLeft: r * 22 }}>
        {row.map((k) => (
          <Key key={k} label={k} />
        ))}
      </div>
    ))}
    <div style={{ display: "flex", gap: GAP }}>
      <div
        style={{
          width: KEY * 5 + GAP * 4,
          height: KEY,
          borderRadius: 14,
          background: COLORS.keyOff,
          border: "1px solid rgba(255,255,255,0.05)",
        }}
      />
    </div>
  </div>
);

export const KeyboardScene: React.FC<{ hasPlate: boolean }> = ({ hasPlate }) => {
  const frame = useCurrentFrame();
  const typedCount = Math.max(0, Math.min(TEXT.typed.length, Math.floor((frame - K.typeStart) / K.framesPerChar) + 1));
  const typed = TEXT.typed.slice(0, frame >= K.typeStart ? typedCount : 0);
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  const plateDim = interpolate(frame, [K.darkenStart, K.darkenEnd], [0.75, 0.3], clamp);
  const drift = interpolate(frame, [0, 75], [1.02, 1.07]);

  return (
    <AbsoluteFill>
      {hasPlate ? (
        <AbsoluteFill style={{ filter: `brightness(${plateDim}) blur(2px)` }}>
          <Plate src={ASSETS.plates.s1} present />
        </AbsoluteFill>
      ) : (
        <GlowBackground x={8} y={62} size={70} strength={0.45} />
      )}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 260,
          perspective: 1400,
        }}
      >
        <div style={{ transform: `rotateX(26deg) scale(${drift})` }}>
          <CodeKeyboard />
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: SAFE.top + 240,
          width: "100%",
          textAlign: "center",
          fontFamily: FONTS.bold,
          fontWeight: 700,
          fontSize: 76,
          letterSpacing: "0.06em",
          color: COLORS.ivory,
          textShadow: `0 0 24px ${COLORS.glow}aa`,
        }}
      >
        {typed}
        {frame >= K.typeStart - 8 ? (
          <span style={{ opacity: cursorOn ? 1 : 0, color: COLORS.glow, marginLeft: 6 }}>|</span>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
