import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, body, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Shot-by-shot slate counter ---------- */
export const ShotSlate: React.FC<P<{ y?: number; every?: number; count?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const every = g.every ?? 7;
  const n = Math.min(g.count ?? 6, 1 + Math.floor(f / every));
  const k = tw(f, [0, 9], [0, 1], backOut);
  const tick = f % every;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 280, opacity: outFade(f, g.dur) }}>
      <div style={{
        width: 620, borderRadius: 26, overflow: "hidden", background: "rgba(11,11,12,0.85)", backdropFilter: "blur(14px)",
        border: "2px solid rgba(255,255,255,0.14)", scale: String(k), rotate: `${(1 - k) * -8}deg`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
      }}>
        <div style={{ height: 64, display: "flex", rotate: `${tick < 3 ? tw(tick, [0, 2], [-14, 0]) : 0}deg`, transformOrigin: "left bottom" }}>
          {new Array(8).fill(0).map((_, i) => (
            <div key={i} style={{ flex: 1, background: i % 2 ? C.white : C.ink, transform: "skewX(-30deg)" }} />
          ))}
        </div>
        <div style={{ padding: "26px 40px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "rgba(255,255,255,0.55)" }}>SHOT</div>
            <div style={{ fontFamily: display, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.gold, letterSpacing: -4,
              scale: String(tick < 4 ? tw(tick, [0, 3], [1.15, 1]) : 1) }}>{String(n).padStart(2, "0")}</div>
          </div>
          <div style={{ fontFamily: body, fontWeight: 700, fontSize: 30, color: C.white, textAlign: "right", lineHeight: 1.5 }}>
            <div>Approach:</div>
            <div style={{ color: C.gold }}>{["Traditional", "Hybrid", "AI", "Hybrid", "VFX", "Traditional"][(n - 1) % 6]}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
