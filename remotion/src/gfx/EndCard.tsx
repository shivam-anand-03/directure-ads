import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, random } from "remotion";
import { C, W, H, display, body, tw, easeOut, easeInOut, backOut } from "../lib/theme";
import { type P } from "./common";

/* ---------- End card ---------- */
export const EndCard: React.FC<P<{ line1: string; line2: string; cta: string; url: string }>> = ({ g }) => {
  const f = useCurrentFrame();
  const bg = tw(f, [0, 10], [0, 1], easeOut);
  const wipe = tw(f, [8, 26], [0, 100], easeInOut);
  const l1 = tw(f, [22, 32], [0, 1], easeOut);
  const l2 = tw(f, [28, 38], [0, 1], easeOut);
  const cta = tw(f, [38, 48], [0, 1], backOut);
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, #2a1a06 0%, ${C.ink} 62%)`, opacity: bg,
        clipPath: `circle(${bg * 120}% at 50% 50%)` }} />
      <AbsoluteFill style={{ opacity: bg * 0.5 }}>
        {new Array(26).fill(0).map((_, i) => {
          const x = random(`px${i}`) * W, y0 = random(`py${i}`) * H, sp = 0.6 + random(`ps${i}`) * 1.8;
          return <div key={i} style={{ position: "absolute", left: x, top: (y0 - f * sp * 3 + H) % H, width: 4, height: 4,
            borderRadius: 9, background: C.gold, opacity: 0.25 + 0.5 * random(`po${i}`) }} />;
        })}
      </AbsoluteFill>
      <div style={{ position: "relative", top: -120, display: "flex", flexDirection: "column", alignItems: "center", gap: 54 }}>
        <div style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)`, scale: String(0.94 + 0.06 * tw(f, [8, 40], [0, 1])) }}>
          <Img src={staticFile("brand/wordmark-light.png")} style={{ width: 760 }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 64, color: C.white, letterSpacing: -1.5, lineHeight: 1.1,
            opacity: l1, translate: `0px ${(1 - l1) * 30}px` }}>{g.line1}</div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 64, color: C.gold, letterSpacing: -1.5, lineHeight: 1.1,
            opacity: l2, translate: `0px ${(1 - l2) * 30}px` }}>{g.line2}</div>
        </div>
        <div style={{
          marginTop: 30, padding: "30px 64px", borderRadius: 999, background: `linear-gradient(90deg, ${C.amber}, ${C.amber2})`,
          fontFamily: display, fontWeight: 800, fontSize: 48, color: C.white, scale: String(cta),
          boxShadow: `0 20px ${50 + glow * 40}px rgba(217,119,6,${0.45 + glow * 0.25})`,
        }}>{g.cta} →</div>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: 38, color: "rgba(255,255,255,0.75)", letterSpacing: 2,
          opacity: tw(f, [46, 56], [0, 1]) }}>{g.url}</div>
      </div>
    </AbsoluteFill>
  );
};
