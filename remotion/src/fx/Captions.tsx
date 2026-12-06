import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C, display, tw, backOut, easeOut } from "../lib/theme";
import type { Page } from "../lib/types";

const PageView: React.FC<{ p: Page; y: number }> = ({ p, y }) => {
  const f = useCurrentFrame();
  const abs = (n: number) => n - p.from;
  const end = p.to - p.from;
  const out = tw(f, [end - 3, end], [1, 0]);
  const size = p.big ? 104 : 78;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: y }}>
      <div style={{
        display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 900, columnGap: size * 0.26, rowGap: 2,
        fontFamily: display, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5,
        opacity: out, textAlign: "center",
      }}>
        {p.words.map((w, i) => {
          const s = abs(w.from);
          const active = f >= s && f < abs(w.to) + 2;
          const shown = f >= s - 1;
          const pop = tw(f, [s - 1, s + 5], [0, 1], backOut);
          const pill = tw(f, [s, s + 4], [0, 1], easeOut);
          return (
            <span key={i} style={{
              display: "inline-block", position: "relative",
              opacity: shown ? tw(f, [s - 1, s + 2], [0, 1]) : 0,
              scale: String(0.7 + 0.3 * pop + (w.hl && active ? 0.06 : 0)),
              translate: `0px ${(1 - tw(f, [s - 1, s + 6], [0, 1], easeOut)) * 26}px`,
              color: w.hl && pill > 0.5 ? C.ink : active ? C.gold : C.white,
              textShadow: w.hl && pill > 0.5 ? "none" : "0 4px 0 rgba(0,0,0,0.35), 0 0 28px rgba(0,0,0,0.55)",
              WebkitTextStroke: w.hl ? undefined : "1.5px rgba(0,0,0,0.25)",
              padding: w.hl ? "0 16px" : undefined,
            }}>
              {w.hl ? (
                <span style={{
                  position: "absolute", inset: "6px 0 2px 0", background: C.gold, borderRadius: 14, zIndex: -1,
                  scale: `${pill} 1`, transformOrigin: "left center",
                  boxShadow: "0 10px 30px rgba(255,189,89,0.35)",
                }} />
              ) : null}
              <span style={{ position: "relative" }}>{w.t}</span>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ pages: Page[]; y?: number }> = ({ pages, y = 1180 }) => (
  <>
    {pages.map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.to - p.from} name={`cap ${p.words.map((w) => w.t).join(" ")}`} layout="none">
        <PageView p={p} y={y} />
      </Sequence>
    ))}
  </>
);
