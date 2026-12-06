import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Pipeline: nodes light up in sequence ---------- */
export const Pipeline: React.FC<P<{ steps?: string[]; items?: { t: string; at: number }[]; y?: number; every?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const every = g.every ?? 6;
  const y = g.y ?? 260;
  const steps = g.items ? g.items.map((x) => x.t) : g.steps ?? [];
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: y, opacity: outFade(f, g.dur) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0 }}>
        {steps.map((s, i) => {
          const at = g.items ? g.items[i].at : 4 + i * every;
          const k = tw(f, [at, at + 8], [0, 1], backOut);
          const lit = f >= at + 4;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: f >= at ? 1 : 0, translate: `${(1 - k) * -120}px 0px` }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 99, border: `4px solid ${C.gold}`,
                  background: lit ? C.gold : "rgba(0,0,0,0.5)", boxShadow: lit ? "0 0 30px rgba(255,189,89,0.8)" : "none",
                }} />
                <div style={{
                  fontFamily: display, fontWeight: 800, fontSize: 58, color: C.white, letterSpacing: -1,
                  padding: "8px 24px", borderRadius: 16, background: "rgba(11,11,12,0.7)", backdropFilter: "blur(10px)",
                }}>{s}</div>
              </div>
              {i < steps.length - 1 ? (
                <div style={{ marginLeft: 15, width: 4, height: 46, background: `linear-gradient(${C.gold}, rgba(255,189,89,0.1))`,
                  scale: `1 ${tw(f, [at + 4, at + every + 2], [0, 1])}`, transformOrigin: "top" }} />
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
