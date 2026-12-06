import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, random } from "remotion";
import { Video } from "@remotion/media";
import { W, H, tw, easeOut, easeInOut } from "../lib/theme";
import type { Clip } from "../lib/types";

const Inner: React.FC<{ c: Clip }> = ({ c }) => {
  const f = useCurrentFrame();
  const p = f / Math.max(1, c.dur - 1);
  let z = c.z0 + (c.z1 - c.z0) * easeInOut(Math.min(1, Math.max(0, p)));
  let tx = 0, ty = 0, blurX = 0, blurAll = 0, rot = 0;
  const e = c.enter ?? "cut";
  if (e === "whip" || e === "whipL") {
    const d = e === "whip" ? 1 : -1;
    tx = tw(f, [0, 7], [W * 0.55 * d, 0], easeOut);
    blurX = tw(f, [0, 7], [60, 0]);
  } else if (e === "zoom") {
    z *= tw(f, [0, 9], [1.35, 1], easeOut);
    blurAll = tw(f, [0, 7], [14, 0]);
  } else if (e === "blur") {
    blurAll = tw(f, [0, 10], [24, 0]);
  }
  if (c.shake) {
    const k = c.shake * tw(f, [0, 10], [1, 0]);
    tx += (random(`x${f}${c.from}`) - 0.5) * 40 * k;
    ty += (random(`y${f}${c.from}`) - 0.5) * 40 * k;
    rot = (random(`r${f}${c.from}`) - 0.5) * 2 * k;
  }
  const s = Math.max(W / c.sw, H / c.sh) * z;
  const dw = c.sw * s, dh = c.sh * s;
  let left = W / 2 - c.fx * dw, top = H / 2 - c.fy * dh;
  left = Math.min(0, Math.max(W - dw, left));
  top = Math.min(0, Math.max(H - dh, top));
  const glitch = e === "glitch" && f < 6;
  const id = `wb${c.from}`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={id}><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter>
      </svg>
      <div
        style={{
          position: "absolute", left, top, width: dw, height: dh,
          translate: `${tx}px ${ty}px`, rotate: `${rot}deg`,
          filter: [blurX > 0.5 ? `url(#${id})` : "", blurAll > 0.3 ? `blur(${blurAll}px)` : "", c.bw ? "grayscale(1) contrast(1.15)" : ""].join(" ") || undefined,
        }}
      >
        <Video src={staticFile(c.src)} trimBefore={c.trim} muted playbackRate={c.rate ?? 1}
          style={{ width: "100%", height: "100%" }} />
      </div>
      {glitch ? <Glitch f={f} /> : null}
    </AbsoluteFill>
  );
};

const Glitch: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen" }}>
    {new Array(7).fill(0).map((_, i) => {
      const y = random(`gy${f}${i}`) * H;
      const h = 20 + random(`gh${f}${i}`) * 120;
      const x = (random(`gx${f}${i}`) - 0.5) * 160;
      const col = ["#ff2a6d", "#05d9e8", "#ffbd59"][i % 3];
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: W, height: h, background: col, opacity: 0.35 }} />;
    })}
  </AbsoluteFill>
);

export const FootageTrack: React.FC<{ clips: Clip[] }> = ({ clips }) => (
  <>
    {clips.map((c, i) => (
      <Sequence key={i} from={c.from} durationInFrames={c.dur} premountFor={20} name={`${c.kind} ${c.src.split("/").pop()}`}>
        <Inner c={c} />
      </Sequence>
    ))}
  </>
);
