import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, display, body, tw, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Option chips: Traditional / Hybrid / AI ---------- */
export const Chips: React.FC<P<{ items: { t: string; at: number; sub?: string }[]; pick?: number; pickAt?: number; y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 260, gap: 22, opacity: outFade(f, g.dur) }}>
      {g.items.map((it, i) => {
        const k = tw(f, [it.at, it.at + 9], [0, 1], backOut);
        const picked = g.pick === i && f >= (g.pickAt ?? 1e9);
        const pk = tw(f, [g.pickAt ?? 1e9, (g.pickAt ?? 1e9) + 8], [0, 1], backOut);
        const dim = g.pick !== undefined && f >= (g.pickAt ?? 1e9) && !picked;
        return (
          <div key={i} style={{
            width: 760, padding: "26px 36px", borderRadius: 28, display: "flex", alignItems: "center", gap: 26,
            background: picked ? `linear-gradient(90deg, ${C.amber}, ${C.amber2})` : "rgba(15,15,16,0.78)",
            border: `2px solid ${picked ? C.gold : "rgba(255,255,255,0.14)"}`, backdropFilter: "blur(16px)",
            opacity: f >= it.at ? (dim ? 0.45 : 1) : 0,
            translate: `${(1 - k) * (i % 2 ? 1 : -1) * 300}px 0px`,
            scale: String(picked ? 1 + 0.06 * pk : 1),
            boxShadow: picked ? "0 20px 70px rgba(217,119,6,0.55)" : "0 16px 50px rgba(0,0,0,0.4)",
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center",
              background: picked ? "rgba(255,255,255,0.22)" : "rgba(255,189,89,0.14)", color: picked ? C.white : C.gold,
              fontFamily: display, fontWeight: 800, fontSize: 34,
            }}>{picked ? "✓" : String(i + 1).padStart(2, "0")}</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: display, fontWeight: 800, fontSize: 56, color: C.white, letterSpacing: -1 }}>{it.t}</div>
              {it.sub ? <div style={{ fontFamily: body, fontWeight: 500, fontSize: 28, color: picked ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.55)" }}>{it.sub}</div> : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
