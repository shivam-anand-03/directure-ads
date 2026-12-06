import React from "react";
import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import { Ad } from "./Ad";
import { W, H, FPS } from "./lib/theme";
import type { EDL } from "./lib/types";

type Props = { edlFile: string; edl?: EDL };

const calc: CalculateMetadataFunction<Props> = async ({ props }) => {
  const edl: EDL = await fetch(staticFile(props.edlFile)).then((r) => r.json());
  return { durationInFrames: edl.dur, props: { ...props, edl } };
};

const Comp: React.FC<Props> = ({ edl }) => (edl ? <Ad edl={edl} /> : null);

export const Root: React.FC = () => (
  <>
    <Composition id="Ad1" component={Comp} width={W} height={H} fps={FPS} durationInFrames={900}
      defaultProps={{ edlFile: "edl/ad1.json" }} calculateMetadata={calc} />
    <Composition id="Ad2" component={Comp} width={W} height={H} fps={FPS} durationInFrames={900}
      defaultProps={{ edlFile: "edl/ad2.json" }} calculateMetadata={calc} />
  </>
);
