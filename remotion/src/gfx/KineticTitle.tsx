import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Kinetic hook title: words slam in, one per beat ---------- */
export const KineticTitle: React.FC<P<{ lines: { t: string; at: number; gold?: boolean }[]; y?: number; size?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const longest = Math.max(...g.lines.map((l) => l.t.length));
  const size = Math.min(g.size ?? 150, 960 / (longest * 0.74));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: g.y ?? 330, opacity: outFade(f, g.dur) }}>
      {g.lines.map((l, i) => {
        const s = l.at;
        const k = tw(f, [s, s + 7], [0, 1], backOut);
        return (
          <div key={i} style={{
            fontFamily: display, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -5,
            textTransform: "uppercase", color: l.gold ? C.gold : C.white,
            opacity: f >= s ? 1 : 0, scale: String(1.8 - 0.8 * k),
            filter: `blur(${tw(f, [s, s + 5], [16, 0])}px)`,
            textShadow: "0 12px 50px rgba(0,0,0,0.6)",
          }}>{l.t}</div>
        );
      })}
    </AbsoluteFill>
  );
};
