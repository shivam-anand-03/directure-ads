# Directure ads

Two 9:16 social ads for [Directure](https://www.directureai.com/), cut from the AFM interview footage by following the
scripts in [`docs/scripts/`](docs/scripts). The edit is code: each script line is matched to a word-level transcript,
cut from the interview, and laid out with B-roll, motion graphics, captions and sound design in Remotion.

| Ad | Script | Source takes | Length |
|----|--------|--------------|--------|
| `ad1` | [script1.txt](docs/scripts/script1.txt) | hook: `IMG_0242`, body: `IMG_0243` | 50.6 s |
| `ad2` | [script2.txt](docs/scripts/script2.txt) | `IMG_0242` | 55.4 s |

## Pipeline

```
Drive folder ──drive.py──▶ footage/ ──transcribe.py──▶ data/transcripts.json
                              │                                 │
                        prep_footage.sh                  ads/ad1.py, ad2.py   (edit decisions)
                     (Apple Log / HLG → Rec.709)                │
                              ▼                                 ▼
                  remotion/public/footage ◀──────────── build_edl.py ──▶ dialogue/*.wav + edl/*.json
                                                                │
                                              Remotion (remotion/src) render
                                                                │
                                           master.sh (-14 LUFS, -1.2 dBTP) ──▶ output/*.mp4
```

| Step | What it does |
|------|--------------|
| `pipeline/drive.py` | Lists the shared Drive folder, **probes** every clip's size/duration from head+tail byte ranges (no full download), and downloads chosen clips with parallel range requests. |
| `pipeline/transcribe.py` | faster-whisper large-v3 word timestamps for every clip (GPU if present). |
| `pipeline/make_luts.py` | Generates 65³ LUTs from the published Apple Log and HLG transfer curves (BT.2020 → BT.709, filmic tone map). |
| `pipeline/proxy.sh` | Color-converts clips to 1080p30 H.264; turns the interview's front-left-only mic into centered stereo. |
| `pipeline/build_edl.py` | Fuzzy-matches script lines to transcript words, cuts and cleans the dialogue (EQ, denoise, compression, loudness), splits contiguous lines at the gap midpoint, and emits the timeline: A-roll punch-ins, B-roll, word-timed captions, graphics anchored to spoken words, and SFX cues. |
| `pipeline/sound_kit.py` | Synthesizes the music bed and SFX (whooshes, risers, impacts, pops, glitch, shimmer, ticks). Deterministic. |
| `pipeline/master.sh` | Two-pass loudness normalization to -14 LUFS with a true-peak limiter. |

## Editing an ad

Everything about an ad lives in `ads/adN.py`:

```python
lines=[dict(text="AI filmmaking is also a very complex task"), ...]          # script lines, in order
broll=[dict(src="IMG_0212", **L(6, "bring"), until=L(6, "reality", 0.55))]   # cutaways, anchored to words
gfx=[dict(type="stamp", anchor=L(2, "complex"), dur=1.4, text="Complex.")]   # graphics, anchored to words
```

`L(line, word, offset_sec)` anchors anything to the moment a word is spoken, so timing survives re-cuts.
Graphic types: `logo`, `title`, `stamp`, `tag`, `prompt`, `pipeline`, `bridge`, `slate`, `chips`, `questions`, `app`, `end`
(see `remotion/src/gfx/`).

## Run it

Needs: `uv`, Node 20+, `make`. A CUDA GPU speeds up transcription but isn't required.

```bash
make setup                         # venv, ffmpeg, whisper model, LUTs, sound kit, npm deps
cd pipeline && ../.cache/venv/bin/python drive.py list "<drive folder url>" && cd ..
make fetch CLIPS="IMG_0242 IMG_0243"
make transcribe
make all                           # grade footage, build timelines, render + master → output/
make studio                        # preview and tweak in Remotion Studio
```

Camera originals (`footage/`), renders (`output/`) and generated media are git-ignored. The footage lives in the Drive folder.
