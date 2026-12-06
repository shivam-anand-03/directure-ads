import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, body, tw, easeOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Tag pill (e.g. "MANAGED WORKSPACE") with typewriter ---------- */
export const Tag: React.FC<P<{ text: string; y?: number; icon?: string }>> = ({ g }) => {
  const f = useCurrentFrame();
  const n = Math.floor(tw(f, [4, 4 + g.text.length * 1.2], [0, g.text.length], (t) => t));
  const w = tw(f, [0, 8], [0, 1], easeOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 250, opacity: outFade(f, g.dur) }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 18, padding: "20px 34px", borderRadius: 999,
        background: "rgba(11,11,12,0.72)", border: `2px solid ${C.gold}`, backdropFilter: "blur(14px)",
        scale: `${w} 1`, boxShadow: "0 20px 60px rgba(0,0,0,0.45), 0 0 40px rgba(255,189,89,0.25)",
      }}>
        <div style={{ width: 16, height: 16, borderRadius: 99, background: C.gold, opacity: (f % 16) < 10 ? 1 : 0.3 }} />
        <div style={{ fontFamily: body, fontWeight: 800, fontSize: 40, letterSpacing: 5, color: C.white, whiteSpace: "pre" }}>
          {g.text.slice(0, n)}<span style={{ opacity: (f % 10) < 5 ? 1 : 0, color: C.gold }}>▍</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
