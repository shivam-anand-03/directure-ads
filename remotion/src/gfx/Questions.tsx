import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Question cards stacking ---------- */
export const Questions: React.FC<P<{ items: { t: string; at: number }[]; y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 240, gap: 20, opacity: outFade(f, g.dur) }}>
      {g.items.map((q, i) => {
        const k = tw(f, [q.at, q.at + 9], [0, 1], backOut);
        const latest = g.items.filter((x) => f >= x.at).length - 1 === i;
        return (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 22, padding: "24px 34px", borderRadius: 26, width: 820,
            background: latest ? "rgba(255,255,255,0.96)" : "rgba(15,15,16,0.8)", backdropFilter: "blur(14px)",
            border: `2px solid ${latest ? C.gold : "rgba(255,255,255,0.12)"}`,
            opacity: f >= q.at ? 1 : 0, translate: `0px ${(1 - k) * 80}px`, scale: String(0.85 + 0.15 * k),
            boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
          }}>
            <div style={{ fontFamily: display, fontWeight: 900, fontSize: 54, color: C.amber2 }}>?</div>
            <div style={{ fontFamily: display, fontWeight: 700, fontSize: 44, color: latest ? C.ink : C.white, letterSpacing: -0.5 }}>{q.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
