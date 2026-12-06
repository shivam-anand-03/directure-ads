import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, body, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Big stat / word stamp that slams with shake ---------- */
export const Stamp: React.FC<P<{ text: string; sub?: string; y?: number; color?: string }>> = ({ g }) => {
  const f = useCurrentFrame();
  const k = tw(f, [0, 6], [0, 1], backOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 300, opacity: outFade(f, g.dur) }}>
      <div style={{
        fontFamily: display, fontWeight: 900, fontSize: 132, letterSpacing: -4, color: g.color ?? C.gold, lineHeight: 0.95,
        textAlign: "center", textTransform: "uppercase", scale: String(2.2 - 1.2 * k), opacity: k,
        textShadow: "0 14px 60px rgba(0,0,0,0.65)", whiteSpace: "pre-line",
      }}>{g.text}</div>
      {g.sub ? <div style={{ marginTop: 18, fontFamily: body, fontWeight: 700, fontSize: 38, color: C.white, letterSpacing: 4,
        opacity: tw(f, [6, 12], [0, 1]), textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>{g.sub}</div> : null}
    </AbsoluteFill>
  );
};
