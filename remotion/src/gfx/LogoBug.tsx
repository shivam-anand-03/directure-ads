import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { tw, easeInOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* Brand reveal at the top of the frame: wordmark wipes on, then settles small. */
export const LogoBug: React.FC<P<{ y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const wipe = tw(f, [2, 16], [0, 100], easeInOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 150, opacity: outFade(f, g.dur, 8) }}>
      <div style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)`, filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.6))",
        scale: String(tw(f, [0, g.dur], [1.06, 1])) }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: 440 }} />
      </div>
    </AbsoluteFill>
  );
};
