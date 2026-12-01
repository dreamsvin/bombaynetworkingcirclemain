import "@fontsource/montserrat/700.css";
import "@fontsource/inter/300.css";
import React, { useState } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, continueRender, delayRender, interpolate, Sequence, staticFile } from "remotion";
import { ASSETS, MUSIC, TIMING, VIDEO } from "./config";
import { CutFlashes, FadeToBlack, Grain, Vignette } from "./fx";
import { CarouselScene } from "./scenes/Carousel";
import { EndScene } from "./scenes/End";
import { KeyboardScene } from "./scenes/Keyboard";
import { TitleScene } from "./scenes/Title";
import { buildTimeline, detectAssets, JitoProps } from "./timeline";

const useFonts = () => {
  useState(() => {
    const handle = delayRender("Loading Montserrat and Inter");
    Promise.all([document.fonts.load("700 40px Montserrat"), document.fonts.load("300 40px Inter")])
      .catch(() => undefined)
      .then(() => continueRender(handle));
    return handle;
  });
};

export const calculateJitoMetadata: CalculateMetadataFunction<JitoProps> = async () => {
  const assets = await detectAssets();
  return { props: { assets, timeline: buildTimeline(assets.beats) } };
};

export const jitoDefaultProps: JitoProps = {
  assets: {
    plates: { s1: false, s2: false, s3: false, s4: false },
    matteFrames: 0,
    corners: null,
    logo: false,
    music: false,
    beats: [],
    photos: [],
  },
  timeline: buildTimeline([]),
};

export const JitoCoreTeam: React.FC<JitoProps> = ({ assets, timeline }) => {
  useFonts();
  const { title, carousel, end } = timeline;
  const total = VIDEO.durationInFrames;
  const cards = timeline.cards.map((c) => ({ start: c.start - carousel, end: c.end - carousel }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0B0A" }}>
      <Sequence durationInFrames={title} name="1 Keyboard">
        <KeyboardScene hasPlate={assets.plates.s1} />
      </Sequence>
      <Sequence from={title} durationInFrames={carousel - title} name="2 Title">
        <TitleScene hasPlate={assets.plates.s2} />
      </Sequence>
      <Sequence from={carousel} durationInFrames={end - carousel} name="3 Carousel">
        <CarouselScene hasPlate={assets.plates.s3} matteFrames={assets.matteFrames} cards={cards} photos={assets.photos} />
      </Sequence>
      <Sequence from={end} durationInFrames={total - end} name="4 End">
        <EndScene hasPlate={assets.plates.s4} corners={assets.corners} hasLogo={assets.logo} />
      </Sequence>

      <Vignette />
      <Grain />
      <CutFlashes cuts={[title, carousel, end]} length={TIMING.flashFrames} />
      <FadeToBlack from={total - TIMING.fadeOutFrames} to={total} />

      {assets.music ? (
        <Audio
          src={staticFile(ASSETS.music)}
          volume={(f) =>
            MUSIC.volume * interpolate(f, [total - MUSIC.fadeOutFrames, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};
