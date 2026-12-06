import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { FootageTrack } from "./fx/Footage";
import { Grain, Flashes } from "./fx/Grain";
import { Captions } from "./fx/Captions";
import { GfxTrack } from "./gfx/GfxTrack";
import { Progress } from "./gfx/Progress";
import type { EDL } from "./lib/types";

export const Ad: React.FC<{ edl: EDL }> = ({ edl }) => {
  const end = edl.gfx.find((g) => g.type === "end");
  const capPages = end ? edl.pages.filter((p) => p.from < end.from) : edl.pages;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FootageTrack clips={edl.clips} />
      <Grain />
      <GfxTrack gfx={edl.gfx.filter((g) => g.type !== "end")} />
      <Captions pages={capPages} />
      {end ? (
        <Sequence from={end.from} durationInFrames={end.dur} name="end card">
          <GfxTrack gfx={[{ ...end, from: 0 }]} />
          <Grain opacity={0.08} />
        </Sequence>
      ) : null}
      <Flashes hits={edl.hits} />
      <Progress total={edl.dur} />
      <Audio src={staticFile(edl.dialogue)} name="dialogue" />
      <Audio src={staticFile(edl.music)} name="music" volume={(f) => {
        const endAt = end ? end.from : edl.dur;
        const intro = Math.min(1, f / 8);
        const swell = f >= endAt ? 1 : 0.32;
        const out = Math.min(1, Math.max(0, (edl.dur - f) / 20));
        return edl.musicVol * intro * swell * out;
      }} />
      {edl.sfx.map((s, i) => (
        <Sequence key={i} from={s.at} name={`sfx ${s.src}`} layout="none">
          <Audio src={staticFile(`sfx/${s.src}`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
