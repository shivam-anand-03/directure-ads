import React from "react";
import { Sequence } from "remotion";
import type { Gfx } from "../lib/types";
import { KineticTitle } from "./KineticTitle";
import { Tag } from "./Tag";
import { Chips } from "./Chips";
import { Bridge } from "./Bridge";
import { Pipeline } from "./Pipeline";
import { ShotSlate } from "./ShotSlate";
import { Questions } from "./Questions";
import { AppShot } from "./AppShot";
import { Stamp } from "./Stamp";
import { LogoBug } from "./LogoBug";
import { PromptBox } from "./PromptBox";
import { EndCard } from "./EndCard";

const REG: Record<string, React.FC<{ g: any }>> = {
  title: KineticTitle, tag: Tag, chips: Chips, bridge: Bridge, pipeline: Pipeline, slate: ShotSlate,
  questions: Questions, app: AppShot, stamp: Stamp, logo: LogoBug, prompt: PromptBox, end: EndCard,
};

export const GfxTrack: React.FC<{ gfx: Gfx[] }> = ({ gfx }) => (
  <>
    {gfx.map((g, i) => {
      const Comp = REG[g.type];
      return Comp ? (
        <Sequence key={i} from={g.from} durationInFrames={g.dur} name={`gfx ${g.type}`} premountFor={10}>
          <Comp g={g} />
        </Sequence>
      ) : null;
    })}
  </>
);
