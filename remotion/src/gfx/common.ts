import { tw, easeIn } from "../lib/theme";
import type { Gfx } from "../lib/types";

export type P<T = object> = { g: Gfx & T };

export const outFade = (f: number, dur: number, n = 6) => tw(f, [dur - n, dur], [1, 0], easeIn);
