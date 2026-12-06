import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, W, H, display, tw, easeInOut, backOut } from "../lib/theme";
import { outFade, type P } from "./common";

/* ---------- Bridge: Engineers <—— directure ——> Creatives ---------- */
export const Bridge: React.FC<P<{ left: string; right: string; y?: number }>> = ({ g }) => {
  const f = useCurrentFrame();
  const y = g.y ?? 330;
  const a = tw(f, [0, 10], [0, 1], backOut);
  const b = tw(f, [5, 15], [0, 1], backOut);
  const line = tw(f, [12, 30], [0, 1], easeInOut);
  const logo = tw(f, [26, 36], [0, 1], backOut);
  const node = (label: string, k: number, side: number, icon: React.ReactNode) => (
    <div style={{
      position: "absolute", top: y, left: side < 0 ? 70 : undefined, right: side > 0 ? 70 : undefined,
      width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      opacity: k, translate: `${(1 - k) * side * 200}px 0px`,
    }}>
      <div style={{
        width: 150, height: 150, borderRadius: 44, background: "rgba(15,15,16,0.82)", border: "2px solid rgba(255,255,255,0.16)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 76, backdropFilter: "blur(12px)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
      }}>{icon}</div>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 46, color: C.white, textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}>{label}</div>
    </div>
  );
  const pulse = (f * 0.06) % 1;
  return (
    <AbsoluteFill style={{ opacity: outFade(f, g.dur) }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="bridgeG" x1="0" x2="1"><stop offset="0" stopColor={C.gold} /><stop offset="1" stopColor={C.amber2} /></linearGradient>
        </defs>
        <line x1={300} y1={y + 75} x2={300 + (W - 600) * line} y2={y + 75} stroke="url(#bridgeG)" strokeWidth={10} strokeLinecap="round" />
        <line x1={300} y1={y + 75} x2={300 + (W - 600) * line} y2={y + 75} stroke={C.gold} strokeWidth={26} strokeLinecap="round" opacity={0.25} />
        {line >= 1 ? <circle cx={300 + (W - 600) * pulse} cy={y + 75} r={12} fill={C.gold} /> : null}
        {line >= 1 ? <circle cx={W - 300 - (W - 600) * pulse} cy={y + 75} r={9} fill={C.white} opacity={0.8} /> : null}
      </svg>
      {node(g.left, a, -1, <CodeIcon />)}
      {node(g.right, b, 1, <CameraIcon />)}
      <div style={{
        position: "absolute", top: y + 20, left: W / 2 - 60, width: 120, height: 110, borderRadius: 32,
        background: C.ink, border: `3px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center",
        scale: String(logo), boxShadow: "0 0 60px rgba(255,189,89,0.55)",
      }}>
        <div style={{ width: 16, height: 62, background: C.amber2, borderRadius: 4, rotate: "28deg" }} />
      </div>
    </AbsoluteFill>
  );
};

const iconStyle = { width: 84, height: 84, fill: "none", stroke: C.gold, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const CodeIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" style={iconStyle}>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </svg>
);

const CameraIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" style={iconStyle}>
    <rect x="2.5" y="7" width="13" height="10" rx="2" />
    <path d="M15.5 10.5l6-3v9l-6-3z" />
    <circle cx="6.5" cy="4.5" r="2" />
    <circle cx="11.5" cy="4.5" r="2" />
  </svg>
);
