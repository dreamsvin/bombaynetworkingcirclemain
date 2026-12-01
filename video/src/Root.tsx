import "@fontsource/archivo/400.css";
import "@fontsource/archivo/600.css";
import "@fontsource/instrument-serif/400.css";
import { Composition } from "remotion";
import { BrandIntro, brandIntroSchema } from "./BrandIntro";
import { calculateJitoMetadata, JitoCoreTeam, jitoDefaultProps } from "./jito/JitoCoreTeam";
import { VIDEO } from "./jito/config";

const defaultProps = {
  headline: "Bombay Networking Circle",
  tagline: "Founder and builder rooms across eight Indian cities.",
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="BrandIntro"
      component={BrandIntro}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      schema={brandIntroSchema}
      defaultProps={defaultProps}
    />
    <Composition
      id="BrandIntroSquare"
      component={BrandIntro}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1080}
      schema={brandIntroSchema}
      defaultProps={defaultProps}
    />
    <Composition
      id="JitoCoreTeam"
      component={JitoCoreTeam}
      durationInFrames={VIDEO.durationInFrames}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={jitoDefaultProps}
      calculateMetadata={calculateJitoMetadata}
    />
  </>
);
