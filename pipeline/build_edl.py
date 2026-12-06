"""Build an ad: cut script lines from the interview transcript, render the dialogue
track, and emit the Remotion EDL json.

usage: build_edl.py ads/ad1.py
The config defines AD = dict(id, interview, lines=[...], broll=[...], gfx=[...], end={...}).
Footage proxies must exist in remotion/public/footage (see prep_footage.sh).
"""
import json, re, subprocess, sys, os, runpy, difflib
from paths import FFMPEG, PUBLIC, TRANSCRIPTS

PUB = str(PUBLIC)
FPS = 30
TR = json.load(open(TRANSCRIPTS))
VOICE_CHAIN = ("highpass=f=80,afftdn=nf=-28,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,"
               "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,loudnorm=I=-15:TP=-1.5:LRA=7")
ENTER_SFX = {"whip": "whoosh_fast.wav", "whipL": "whoosh_fast.wav", "zoom": "whoosh.wav",
             "glitch": "glitch.wav", "blur": "whoosh_low.wav", "cut": "tick.wav"}


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))


def fr(sec):
    return int(round(sec * FPS))


def find_span(clip, text, near=None):
    """Best-matching contiguous word span in clip's transcript for `text`."""
    words = TR[clip]["words"]
    toks = [norm(w["w"]) for w in words]
    target = [norm(x) for x in text.replace("-", " ").split() if norm(x)]
    n = len(target)
    best = (-1, 0, 0)
    for i in range(len(toks)):
        for L in range(max(1, n - 3), n + 4):
            j = i + L
            if j > len(toks):
                break
            r = difflib.SequenceMatcher(None, toks[i:j], target, autojunk=False).ratio()
            if near is not None:
                r -= 0.002 * abs(words[i]["s"] - near)
            if r > best[0]:
                best = (r, i, j)
    r, i, j = best
    return dict(score=round(r, 3), s=words[i]["s"], e=words[j - 1]["e"], words=words[i:j],
                said=" ".join(w["w"].strip() for w in words[i:j]))


def cut_segments(ad):
    """Locate each script line in the transcript and lay segments end to end."""
    segs, t = [], 0.0
    for k, ln in enumerate(ad["lines"]):
        clip = ln.get("clip", ad["interview"])
        sp = find_span(clip, ln["text"], ln.get("near"))
        a = max(0, sp["s"] + ln.get("trim_in", 0.0) - ln.get("pre", 0.06))
        b = sp["e"] + ln.get("trim_out", 0.0) + ln.get("post", 0.14)
        segs.append(dict(k=k, clip=clip, a=a, b=b, sp=sp, ln=ln))
    for p, q in zip(segs, segs[1:]):          # contiguous source: split at the gap midpoint, no doubled audio
        if p["clip"] == q["clip"] and p["b"] > q["a"] and q["sp"]["s"] >= p["sp"]["e"] - 0.01:
            p["b"] = q["a"] = (p["sp"]["e"] + q["sp"]["s"]) / 2
    for s in segs:
        s.update(out=t, f0=fr(t), f1=fr(t + s["b"] - s["a"]))
        print(f"[{s['k']}] {s['sp']['score']:.2f} {s['a']:7.2f}-{s['b']:7.2f}  {s['sp']['said']}")
        t += (s["b"] - s["a"]) + s["ln"].get("gap", 0.0)
    return segs


def render_dialogue(ad, segs, total):
    os.makedirs(f"{PUB}/dialogue", exist_ok=True)
    inputs, filt = [], []
    for n, s in enumerate(segs):
        inputs += ["-i", f"{PUB}/footage/{s['clip']}.mp4"]
        d = s["b"] - s["a"]
        delay = int(round(s["f0"] / FPS * 1000))
        filt.append(f"[{n}:a]atrim={s['a']:.3f}:{s['b']:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,"
                    f"afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03,adelay={delay}|{delay}[s{n}]")
    mix = "".join(f"[s{n}]" for n in range(len(segs)))
    filt.append(f"{mix}amix=inputs={len(segs)}:normalize=0,{ad.get('voice_chain', VOICE_CHAIN)},"
                f"apad,atrim=0:{total / FPS:.3f}[out]")
    subprocess.run([str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y", *inputs, "-filter_complex",
                    ";".join(filt), "-map", "[out]", "-ar", "48000", "-ac", "2", f"{PUB}/dialogue/{ad['id']}.wav"],
                   check=True)


def output_words(ad, segs):
    hl = set(norm(x) for x in ad.get("highlight", []))
    words = []
    for s in segs:
        for w in s["sp"]["words"]:
            txt = w["w"].strip()
            if txt.startswith("-") and words and words[-1]["seg"] == s["k"]:   # re-join hyphenated tokens
                words[-1]["t"] += txt
                words[-1]["to"] = fr(s["out"] + w["e"] - s["a"])
                words[-1]["hl"] = norm(words[-1]["t"]) in hl
                continue
            words.append(dict(t=txt, f=fr(s["out"] + w["s"] - s["a"]), to=fr(s["out"] + w["e"] - s["a"]),
                              hl=norm(txt) in hl, seg=s["k"]))
    for seg, old, new in ad.get("caption_fix", []):
        for w in words:
            if w["seg"] == seg and norm(w["t"]) == norm(old):
                w["t"] = new
    return words


def caption_pages(ad, words):
    pages, cur = [], []
    for w in words:
        if cur and (len(cur) >= ad.get("max_words", 3) or sum(len(x["t"]) for x in cur) + len(w["t"]) > 18
                    or cur[-1]["seg"] != w["seg"] or re.search(r"[.,?!]$", cur[-1]["t"])):
            pages.append(cur)
            cur = []
        cur.append(w)
    if cur:
        pages.append(cur)
    out = []
    for i, p in enumerate(pages):
        f0 = p[0]["f"] - 1
        nxt = pages[i + 1][0]["f"] - 1 if i + 1 < len(pages) else p[-1]["to"] + 10
        f1 = min(nxt, p[-1]["to"] + 18)
        out.append({"from": f0, "to": max(f0 + 6, f1), "words": [
            {"t": re.sub(r"[,.]$", "", w["t"]), "from": w["f"], "to": w["to"], "hl": w["hl"]} for w in p]})
    return out


def make_anchor(segs, words):
    """Resolve {"line":k, "word":"x", "occ":n, "off":sec} or {"line":k, "at":sec} to a frame."""
    def at(spec):
        s = segs[spec["line"]]
        base = s["f0"] + fr(spec.get("at", 0))
        if "word" in spec:
            ws = [w for w in words if w["seg"] == s["k"] and norm(w["t"]) == norm(spec["word"])]
            if ws:
                base = ws[spec.get("occ", 0)]["f"]
        return base + fr(spec.get("off", 0))
    return at


def aroll_clips(ad, segs, total):
    A = ad.get("aroll", {})
    zooms = A.get("zooms", [1.0, 1.22])
    clips = []
    for n, s in enumerate(segs):
        z = s["ln"].get("zoom", zooms[n % len(zooms)])
        nxt = segs[n + 1]["f0"] if n + 1 < len(segs) else total
        clips.append({"src": f"footage/{s['clip']}.mp4", "from": s["f0"], "dur": nxt - s["f0"], "trim": fr(s["a"]),
                      "sw": A.get("sw", 1080), "sh": A.get("sh", 1920), "fx": A.get("fx", 0.5), "fy": A.get("fy", 0.38),
                      "z0": z, "z1": z * 1.04, "kind": "aroll", "enter": s["ln"].get("enter", "cut")})
    return clips


def broll_clips(ad, at):
    clips = []
    for b in ad.get("broll", []):
        f0 = at(b)
        dur = fr(b["dur"]) if "dur" in b else at(b["until"]) - f0
        clips.append({"src": f"footage/{b['src']}.mp4", "from": f0, "dur": dur, "trim": fr(b.get("trim", 0)),
                      "sw": b.get("sw", 1920), "sh": b.get("sh", 1080), "fx": b.get("fx", 0.5), "fy": b.get("fy", 0.5),
                      "z0": b.get("z0", 1.0), "z1": b.get("z1", 1.12), "kind": "broll", "enter": b.get("enter", "whip"),
                      "rate": b.get("rate", 1.0), "bw": b.get("bw", False)})
    return clips


def gfx_items(ad, at, end_from):
    gfx = []
    for g in ad.get("gfx", []):
        g = dict(g)
        f0 = at(g.pop("anchor"))
        dur = fr(g.pop("dur")) if "dur" in g else at(g.pop("until")) - f0
        for key in ("lines", "items"):          # per-element word anchors -> frame offsets
            g[key] = [dict(el, at=at(el["anchor"]) - f0) if "anchor" in el else el for el in g.get(key, [])] or g.get(key)
            for el in g[key] or []:
                el.pop("anchor", None)
        for key in [k for k in g if k.endswith("Anchor")]:      # e.g. pickAnchor -> pickAt
            g[key[:-6] + "At"] = at(g.pop(key)) - f0
        g = {k: v for k, v in g.items() if v is not None}
        gfx.append({"type": g.pop("type"), "from": f0, "dur": dur, **g})
    gfx.append({"type": "end", "from": end_from, "dur": ad.get("end_dur", 96), **ad["end"]})
    return gfx


def gfx_sfx(g):
    """SFX cues (name, frame, vol) that accompany one graphic."""
    ty, f0 = g["type"], g["from"]
    if ty == "title":
        last = len(g["lines"]) - 1
        return [("impact.wav" if i == last else "pop.wav", f0 + l["at"], 0.55 if i == last else 0.45)
                for i, l in enumerate(g["lines"])]
    if ty == "chips":
        cues = [("pop.wav", f0 + it["at"], 0.4) for it in g["items"]]
        return cues + ([("shimmer.wav", f0 + g["pickAt"], 0.35)] if "pickAt" in g else [])
    if ty == "questions":
        return [("pop.wav", f0 + it["at"], 0.4) for it in g["items"]]
    if ty == "slate":
        ev = g.get("every", 7)
        return [("shutter.wav", f0, 0.45)] + [("tick.wav", f0 + k, 0.5) for k in range(0, g["dur"] - 6, ev)]
    if ty == "tag":
        return [("glitch.wav", f0, 0.25)] + [("tick.wav", f0 + k, 0.18) for k in range(4, 4 + int(len(g["text"]) * 1.2), 2)]
    if ty == "bridge":
        return [("whoosh_low.wav", f0, 0.4), ("riser.wav", f0 + 4, 0.25), ("impact.wav", f0 + 26, 0.35)]
    if ty == "app":
        return [("whoosh_low.wav", f0, 0.5), ("shimmer.wav", f0 + 12, 0.3)]
    if ty == "pipeline":
        if "items" in g:
            return [("pop.wav", f0 + it["at"], 0.4) for it in g["items"]]
        return [("pop.wav", f0 + 4 + k * g.get("every", 6), 0.35) for k in range(len(g["steps"]))]
    if ty == "prompt":
        return [("tick.wav", f0 + k, 0.16) for k in range(6, g["strikeAt"] - 4, 2)] + \
               [("glitch.wav", f0 + g["strikeAt"], 0.35), ("impact.wav", f0 + g["strikeAt"], 0.3)]
    if ty == "stamp":
        return [("impact.wav", f0, 0.5)]
    if ty == "end":
        return [("riser_long.wav", f0 - 84, 0.4), ("impact.wav", f0, 0.6), ("shimmer.wav", f0 + 10, 0.45), ("pop.wav", f0 + 40, 0.4)]
    return []


def sfx_cues(ad, clips, gfx, at):
    cues = []
    for c in clips:
        e = c["enter"]
        if c["kind"] == "broll" or e in ("whip", "whipL", "zoom", "glitch"):
            cues.append((ENTER_SFX[e], c["from"] - (3 if e in ("whip", "whipL", "zoom") else 0), 0.35 if e == "glitch" else 0.5))
    for g in gfx:
        cues += gfx_sfx(g)
    cues += [(x["src"], at(x), x.get("vol", 0.4)) for x in ad.get("sfx", [])]
    return [{"src": n, "at": max(0, int(f)), "vol": v} for n, f, v in cues]


def build(cfg):
    ad = cfg["AD"]
    segs = cut_segments(ad)
    talk_end = segs[-1]["f1"]
    end_from = talk_end + ad.get("tail", 6)
    total = end_from + ad.get("end_dur", 96)
    render_dialogue(ad, segs, total)
    words = output_words(ad, segs)
    at = make_anchor(segs, words)
    clips = sorted(aroll_clips(ad, segs, total) + broll_clips(ad, at), key=lambda c: (c["kind"] == "broll", c["from"]))
    gfx = gfx_items(ad, at, end_from)
    edl = {"id": ad["id"], "dur": total, "dialogue": f"dialogue/{ad['id']}.wav", "music": ad.get("music", "music.wav"),
           "musicVol": ad.get("musicVol", 0.55), "clips": clips, "pages": caption_pages(ad, words), "gfx": gfx,
           "sfx": sfx_cues(ad, clips, gfx, at), "hits": sorted({at(h) for h in ad.get("flash", [])})}
    os.makedirs(f"{PUB}/edl", exist_ok=True)
    json.dump(edl, open(f"{PUB}/edl/{ad['id']}.json", "w"), indent=1)
    print(f"{ad['id']}: {total} frames = {total / FPS:.1f}s, talk ends {talk_end / FPS:.1f}s")


if __name__ == "__main__":
    build(runpy.run_path(sys.argv[1]))
