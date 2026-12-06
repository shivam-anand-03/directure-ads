export type Clip = {
  src: string; from: number; dur: number; trim: number;
  sw: number; sh: number; fx: number; fy: number; z0: number; z1: number;
  kind: "aroll" | "broll"; enter?: "cut" | "whip" | "whipL" | "zoom" | "glitch" | "blur";
  rate?: number; shake?: number; bw?: boolean;
};
export type Word = { t: string; from: number; to: number; hl?: boolean };
export type Page = { from: number; to: number; words: Word[]; big?: boolean };
export type Gfx = { type: string; from: number; dur: number } & Record<string, unknown>;
export type Sfx = { src: string; at: number; vol: number };
export type EDL = {
  id: string; dur: number; dialogue: string; music: string; musicVol: number;
  clips: Clip[]; pages: Page[]; gfx: Gfx[]; sfx: Sfx[]; hits: number[];
};
