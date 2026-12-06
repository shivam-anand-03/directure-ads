"""Project paths. Everything is relative to the repo root, so the folder can live anywhere."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache"                     # venv, ffmpeg, whisper model, LUTs, audio (git-ignored)
FFMPEG = CACHE / "ffmpeg"
LUTS = CACHE / "luts"
AUDIO = CACHE / "audio"                     # 16 kHz mono wavs for transcription
WHISPER = CACHE / "whisper-large-v3"
FOOTAGE_DIRS = [ROOT / "footage" / "raw", ROOT / "footage" / "drive"]
DATA = ROOT / "data"
TRANSCRIPTS = DATA / "transcripts.json"
DRIVE_FILES = DATA / "drive_files.json"
PUBLIC = ROOT / "remotion" / "public"
ADS = ROOT / "ads"
OUTPUT = ROOT / "output"


def find_source(name: str) -> Path:
    """Locate a camera original (e.g. IMG_0242) in any footage folder."""
    for d in FOOTAGE_DIRS:
        p = d / f"{name}.MOV"
        if p.exists():
            return p
    raise FileNotFoundError(f"{name}.MOV not found in {[str(d) for d in FOOTAGE_DIRS]}")
