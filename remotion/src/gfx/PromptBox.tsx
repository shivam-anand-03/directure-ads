import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, body, display, tw, backOut, easeInOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* A generic AI prompt box types a prompt, then gets struck through: "it's not just about prompts". */
export const PromptBox: React.FC<P<{ text: string; strikeAt: number; label?: string; y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const k = tw(f, [0, 9], [0, 1], backOut);
  const typed = Math.floor(tw(f, [6, Math.max(8, g.strikeAt - 4)], [0, g.text.length], (t) => t));
  const strike = tw(f, [g.strikeAt, g.strikeAt + 7], [0, 1], easeInOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: g.y ?? 260, opacity: outFade(f, g.dur) }}>
      <div style={{
        width: 900, padding: "30px 34px", borderRadius: 30, background: "rgba(16,16,18,0.86)", backdropFilter: "blur(16px)",
        border: `2px solid ${strike > 0.5 ? "#ef4444" : "rgba(255,255,255,0.16)"}`, scale: String(0.8 + 0.2 * k), opacity: k,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)", rotate: `${strike * -2}deg`,
      }}>
        <div style={{ fontFamily: body, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: "rgba(255,255,255,0.5)", marginBottom: 14 }}>
          {g.label ?? "PROMPT"}
        </div>
        <div style={{ position: "relative", fontFamily: body, fontWeight: 500, fontSize: 40, lineHeight: 1.35, color: C.white, minHeight: 108 }}>
          {g.text.slice(0, typed)}
          <span style={{ color: C.gold, opacity: strike === 0 && f % 12 < 6 ? 1 : 0 }}>▍</span>
          <div style={{ position: "absolute", left: -6, right: -6, top: "50%", height: 8, borderRadius: 8, background: "#ef4444",
            scale: `${strike} 1`, transformOrigin: "left", boxShadow: "0 0 24px rgba(239,68,68,0.7)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <div style={{ padding: "14px 30px", borderRadius: 999, fontFamily: display, fontWeight: 800, fontSize: 30,
            color: strike > 0.5 ? "#fff" : C.ink, background: strike > 0.5 ? "#ef4444" : C.gold }}>
            {strike > 0.5 ? "Not enough" : "Generate ↵"}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
