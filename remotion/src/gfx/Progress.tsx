import React from "react";
import { useCurrentFrame } from "remotion";
import { C, W } from "../lib/theme";

/* ---------- Progress bar ---------- */
export const Progress: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: (f / total) * W,
    background: `linear-gradient(90deg, ${C.amber}, ${C.gold})`, boxShadow: "0 0 18px rgba(255,189,89,0.8)" }} />;
};
