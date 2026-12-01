import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS, CAROUSEL, COLORS, FONTS, Member, PHOTO_GRADE, PHOTO_GRADE_BW, TEAM, TIMING } from "../config";
import { clamp, GlowBackground, Plate } from "../fx";

const N = TEAM.length;
const STEP = 360 / N;
const W = CAROUSEL.cardW;
const H = Math.round((W * 16) / 9);
const R = CAROUSEL.radius;

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

const norm = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

export const MemberCard: React.FC<{ member: Member; focus: number; hasPhoto: boolean }> = ({ member, focus, hasPhoto }) => {
  const textO = interpolate(focus, [0.55, 1], [0.55, 1], clamp);
  return (
    <div
      style={{
        width: W,
        height: H,
        borderRadius: 26,
        overflow: "hidden",
        position: "relative",
        background: `linear-gradient(160deg, ${COLORS.ember} 0%, #2A1610 55%, ${COLORS.black} 100%)`,
        border: `1.5px solid rgba(245,241,234,${0.12 + focus * 0.25})`,
        boxShadow: `0 0 ${30 + focus * 70}px ${COLORS.glow}${focus > 0.6 ? "aa" : "55"}, 0 30px 60px rgba(0,0,0,0.6)`,
      }}
    >
      {member.photo && hasPhoto ? (
        <Img
          src={staticFile(member.photo)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `50% ${member.focusY ?? 18}%`,
            filter: member.bw ? PHOTO_GRADE_BW : PHOTO_GRADE,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 120,
            fontFamily: FONTS.light,
            fontWeight: 300,
            fontSize: 150,
            letterSpacing: "0.08em",
            color: COLORS.ivory,
            textShadow: `0 0 30px ${COLORS.glow}`,
          }}
        >
          {initials(member.name)}
        </div>
      )}
      {/* top and bottom shades so text always reads */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(14,11,10,0.78) 0%, rgba(14,11,10,0) 24%, rgba(14,11,10,0) 52%, rgba(14,11,10,0.92) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 28,
          right: 28,
          fontFamily: FONTS.bold,
          fontWeight: 700,
          fontSize: member.role.length > 20 ? 26 : 30,
          lineHeight: 1.18,
          color: COLORS.ivory,
          opacity: textO,
        }}
      >
        {member.role}
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, bottom: 34, opacity: textO }}>
        <div
          style={{
            fontFamily: FONTS.bold,
            fontWeight: 700,
            fontSize: member.name.length > 13 ? 44 : 50,
            lineHeight: 1.04,
            color: COLORS.ivory,
            textShadow: "0 2px 18px rgba(0,0,0,0.6)",
          }}
        >
          {member.name}
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 14,
            padding: "6px 16px",
            borderRadius: 999,
            border: `1.5px solid ${COLORS.ivory}b3`,
            fontFamily: FONTS.bold,
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: "0.16em",
            color: COLORS.ivory,
          }}
        >
          {member.zone.toUpperCase()}
        </div>
      </div>
    </div>
  );
};

/** Code-built head and shoulders, used as the occluder when there is no s3 clip. */
const Silhouette: React.FC = () => (
  <AbsoluteFill>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="rim" cx="50%" cy="20%" r="70%">
          <stop offset="0%" stopColor={COLORS.glow} stopOpacity="0.35" />
          <stop offset="60%" stopColor={COLORS.black} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="540" cy={CAROUSEL.centerY + 40} rx="118" ry="140" fill="#0A0807" />
      <rect x="490" y={CAROUSEL.centerY + 150} width="100" height="90" fill="#0A0807" />
      <path
        d={`M 170 1920 C 190 ${CAROUSEL.centerY + 330}, 330 ${CAROUSEL.centerY + 230}, 540 ${CAROUSEL.centerY + 220} C 750 ${CAROUSEL.centerY + 230}, 890 ${CAROUSEL.centerY + 330}, 910 1920 Z`}
        fill="#0A0807"
      />
      <ellipse cx="540" cy={CAROUSEL.centerY + 40} rx="118" ry="140" fill="url(#rim)" />
    </svg>
  </AbsoluteFill>
);

type Placed = { i: number; angle: number; focus: number };

const Ring: React.FC<{ cards: Placed[]; pop: number; photos: boolean[] }> = ({ cards, pop, photos }) => (
  <AbsoluteFill style={{ perspective: CAROUSEL.perspective, perspectiveOrigin: `540px ${CAROUSEL.centerY}px` }}>
    <div
      style={{
        position: "absolute",
        left: 540,
        top: CAROUSEL.centerY,
        transformStyle: "preserve-3d",
        transform: `translateZ(${-R}px) rotateX(${CAROUSEL.tiltX}deg)`,
      }}
    >
      {cards.map(({ i, angle, focus }) => {
        const depth = (Math.cos((angle * Math.PI) / 180) + 1) / 2; // 1 front, 0 back
        const lift = focus * pop;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -W / 2,
              top: -H / 2,
              transform: `rotateY(${angle}deg) translateZ(${R + lift * 110}px) rotateY(${-angle * 0.55}deg) scale(${(0.82 + depth * 0.18) * (1 + lift * (CAROUSEL.activePop - 1))})`,
              filter: `brightness(${0.4 + depth * 0.45 + focus * 0.15}) blur(${(1 - Math.max(focus, depth * depth * 0.7)) * CAROUSEL.backBlurPx}px)`,
              opacity: 0.55 + depth * 0.45,
            }}
          >
            <MemberCard member={TEAM[i]} focus={focus} hasPhoto={photos[i] ?? false} />
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

export const CarouselScene: React.FC<{
  hasPlate: boolean;
  matteFrames: number;
  cards: { start: number; end: number }[]; // relative to scene start
  photos: boolean[];
}> = ({ hasPlate, matteFrames, cards, photos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // pos = which card is at the front (fractional while turning)
  const intro = TIMING.carousel2.intro;
  let pos = interpolate(spring({ frame, fps, durationInFrames: intro + 10, config: { damping: 200 } }), [0, 1], [-3, 0]);
  let since = frame - cards[0].start;
  for (let i = 1; i < cards.length; i++) {
    if (frame >= cards[i].start - 2) {
      const s = spring({ frame: frame - (cards[i].start - 2), fps, config: { damping: 18, stiffness: 120, mass: 0.7 } });
      pos = i - 1 + s;
      since = frame - cards[i].start;
    }
  }

  const placed: Placed[] = TEAM.map((_, i) => {
    const angle = norm((i - pos) * STEP);
    const focus = Math.pow(Math.max(0, Math.cos((angle * Math.PI) / 180)), 10);
    return { i, angle, focus };
  });
  const back = placed.filter((p) => Math.abs(p.angle) > 90);
  const front = placed.filter((p) => Math.abs(p.angle) <= 90).sort((a, b) => Math.abs(b.angle) - Math.abs(a.angle));

  const pop = interpolate(frame, [cards[0].start - 4, cards[0].start + 6], [0, 1], clamp);
  const kick = interpolate(since, [-2, 2, 22], [0, 1, 0], clamp);
  const spill = 0.55 + 0.45 * kick;
  const ringIn = interpolate(frame, [0, intro], [0, 1], clamp);
  const matteIndex = Math.min(Math.max(matteFrames - 1, 0), frame);

  return (
    <AbsoluteFill>
      {hasPlate ? (
        <Plate src={ASSETS.plates.s3} present />
      ) : (
        <GlowBackground x={50} y={44} size={95} strength={0.85} />
      )}
      {/* warm light spill on the wall behind the front card */}
      <AbsoluteFill
        style={{
          opacity: spill,
          mixBlendMode: "screen",
          background: `radial-gradient(ellipse 52% 30% at 50% ${(CAROUSEL.centerY / 1920) * 100}%, ${COLORS.glow}99 0%, ${COLORS.ember}44 45%, transparent 75%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: ringIn }}>
        <Ring cards={back} pop={pop} photos={photos} />
      </AbsoluteFill>
      {hasPlate && matteFrames > 0 ? (
        <AbsoluteFill>
          <Img
            src={staticFile(`plates/s3_matte/${String(matteIndex).padStart(5, "0")}.webp`)}
            style={{ width: "100%", height: "100%" }}
          />
        </AbsoluteFill>
      ) : !hasPlate ? (
        <Silhouette />
      ) : null}
      <AbsoluteFill style={{ opacity: ringIn }}>
        <Ring cards={front} pop={pop} photos={photos} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
