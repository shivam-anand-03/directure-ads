import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, W, display, body, tw, easeOut, easeInOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- App showcase: real product screenshot in a 3D-tilted window ---------- */
export const AppShot: React.FC<P<{ img: string; label: string; focus?: [number, number]; y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const k = tw(f, [0, 16], [0, 1], easeOut);
  const zoom = tw(f, [14, g.dur], [1, 1.9], easeInOut);
  const [fx, fy] = g.focus ?? [0.25, 0.4];
  const cw = 960, ch = 560;
  const cursorT = tw(f, [18, 40], [0, 1], easeInOut);
  return (
    <AbsoluteFill style={{ opacity: outFade(f, g.dur), perspective: 1800 }}>
      <AbsoluteFill style={{ background: "rgba(5,5,6,0.62)", opacity: k }} />
      <div style={{
        position: "absolute", left: (W - cw) / 2, top: (g.y ?? 300), width: cw, height: ch, borderRadius: 26, overflow: "hidden",
        background: "#fff", boxShadow: "0 50px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.12)",
        rotate: `x ${(1 - k) * 35}deg`, translate: `0px ${(1 - k) * 260}px`, scale: String(0.85 + 0.15 * k),
      }}>
        <div style={{ height: 40, background: "#f1f3f5", display: "flex", alignItems: "center", gap: 10, paddingLeft: 18 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />)}
          <div style={{ marginLeft: 24, fontFamily: body, fontSize: 18, color: "#686f7d" }}>app.directureai.com</div>
        </div>
        <div style={{ position: "relative", width: cw, height: ch - 40, overflow: "hidden" }}>
          <Img src={staticFile(g.img)} style={{
            position: "absolute", width: cw, left: 0, top: 0,
            scale: String(zoom), transformOrigin: `${fx * 100}% ${fy * 100}%`,
          }} />
          <div style={{
            position: "absolute", left: 120 + cursorT * 300, top: 380 - cursorT * 210, width: 0, height: 0,
            borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderBottom: "34px solid #111",
            rotate: "-30deg", filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.4))", opacity: f > 16 ? 1 : 0,
          }} />
        </div>
      </div>
      <div style={{
        position: "absolute", top: (g.y ?? 300) - 110, width: W, textAlign: "center",
        fontFamily: display, fontWeight: 900, fontSize: 84, color: C.white, letterSpacing: -2,
        opacity: tw(f, [8, 16], [0, 1]), translate: `0px ${(1 - tw(f, [8, 18], [0, 1])) * 40}px`,
        textShadow: "0 8px 40px rgba(0,0,0,0.7)",
      }}>{g.label}</div>
    </AbsoluteFill>
  );
};
