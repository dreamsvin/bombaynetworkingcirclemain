import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { color, font } from "./theme";

export const brandIntroSchema = z.object({
  headline: z.string(),
  tagline: z.string(),
});

export const BrandIntro: React.FC<z.infer<typeof brandIntroSchema>> = ({ headline, tagline }) => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const unit = width / 1920;

  const sealIn = spring({ frame, fps, config: { damping: 200 } });
  const sealRotate = interpolate(frame, [0, durationInFrames], [-8, 4]);
  const headlineIn = spring({ frame: frame - 18, fps, config: { damping: 200 } });
  const taglineIn = spring({ frame: frame - 34, fps, config: { damping: 200 } });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color.brown,
        alignItems: "center",
        justifyContent: "center",
        opacity: fadeOut,
        padding: 120 * unit,
      }}
    >
      <Img
        src={staticFile("bnc-seal-light.svg")}
        style={{
          width: 300 * Math.max(unit, 0.75),
          opacity: sealIn,
          transform: `scale(${0.8 + sealIn * 0.2}) rotate(${sealRotate}deg)`,
          marginBottom: 48 * unit,
        }}
      />
      <div
        style={{
          fontFamily: font.display,
          fontSize: 120 * Math.max(unit, 0.75),
          lineHeight: 1.05,
          color: color.white,
          textAlign: "center",
          opacity: headlineIn,
          transform: `translateY(${(1 - headlineIn) * 40}px)`,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          fontFamily: font.body,
          fontSize: 40 * Math.max(unit, 0.75),
          color: color.onBrownMuted,
          textAlign: "center",
          marginTop: 28 * unit,
          opacity: taglineIn,
          transform: `translateY(${(1 - taglineIn) * 30}px)`,
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};
