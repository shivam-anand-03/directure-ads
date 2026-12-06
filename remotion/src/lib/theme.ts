import { Easing, interpolate } from "remotion";
import { loadFont as loadLexend } from "@remotion/google-fonts/Lexend";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

export const display = loadLexend("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const body = loadInter("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;

export const C = {
  ink: "#0b0b0c",
  ink2: "#161618",
  white: "#ffffff",
  cream: "#f6efe4",
  gold: "#ffbd59",
  amber: "#c2761a",
  amber2: "#d97706",
};

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);

export const tw = (f: number, i: [number, number], o: [number, number], e: (t: number) => number = easeOut) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
