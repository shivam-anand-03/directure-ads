"""Word-level transcription of every clip with faster-whisper large-v3 (GPU if available).

usage: transcribe.py            # extracts audio for new clips, transcribes ones not yet in data/transcripts.json
Results: data/transcripts.json  {clip: {dur, words: [{w, s, e, p}], segs: ["[s-e] text"]}}
"""
import glob, json, os, subprocess, sys, wave
from pathlib import Path

import numpy as np
from paths import AUDIO, FOOTAGE_DIRS, TRANSCRIPTS, WHISPER

HERE = Path(__file__).parent


def cuda_libs():
    """Make pip-installed CUDA libs (cublas/cudnn) visible to CTranslate2."""
    libs = glob.glob(os.path.join(sys.prefix, "lib/python3*/site-packages/nvidia/*/lib"))
    if libs and os.environ.get("_CUDA_SET") != "1":
        os.environ["LD_LIBRARY_PATH"] = ":".join(libs + [os.environ.get("LD_LIBRARY_PATH", "")])
        os.environ["_CUDA_SET"] = "1"
        os.execv(sys.executable, [sys.executable] + sys.argv)


def extract_missing():
    AUDIO.mkdir(parents=True, exist_ok=True)
    for d in FOOTAGE_DIRS:
        for mov in sorted(d.glob("*.MOV")):
            wav = AUDIO / f"{mov.stem}.wav"
            if not wav.exists():
                subprocess.run([str(HERE / "extract_audio.sh"), str(mov), str(wav)])


def load_model():
    from faster_whisper import WhisperModel
    try:
        return WhisperModel(str(WHISPER), device="cuda", compute_type="int8_float16")
    except Exception as e:  # no GPU: slower but works
        print("CUDA unavailable, using CPU:", e)
        return WhisperModel(str(WHISPER), device="cpu", compute_type="int8")


def transcribe(model, wav: Path):
    with wave.open(str(wav)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
    segs, _ = model.transcribe(a, language="en", word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
    words, text = [], []
    for s in segs:
        text.append(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}")
        words += [dict(w=x.word, s=round(x.start, 3), e=round(x.end, 3), p=round(x.probability, 2)) for x in s.words]
    return dict(dur=len(a) / 16000, words=words, segs=text)


def main():
    cuda_libs()
    extract_missing()
    out = json.loads(TRANSCRIPTS.read_text()) if TRANSCRIPTS.exists() else {}
    todo = [w for w in sorted(AUDIO.glob("*.wav")) if w.stem not in out]
    if not todo:
        print("all clips transcribed")
        return
    model = load_model()
    for wav in todo:
        out[wav.stem] = transcribe(model, wav)
        print("=====", wav.stem, f"{out[wav.stem]['dur']:.1f}s", *out[wav.stem]["segs"], sep="\n", flush=True)
        TRANSCRIPTS.write_text(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
