#!/usr/bin/env bash
# setup.sh : one-time setup — Python venv (uv), ffmpeg, whisper model, LUTs, sound kit, Remotion deps.
set -euo pipefail
source "$(dirname "$0")/paths.sh"
mkdir -p "$CACHE"
[ -x "$PY" ] || uv venv -p 3.12 "$CACHE/venv"
VIRTUAL_ENV="$CACHE/venv" uv pip install -q -r "$ROOT/requirements.txt"
ln -sf "$("$PY" -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" "$FFMPEG"
if [ ! -f "$CACHE/whisper-large-v3/model.bin" ]; then
  "$PY" -c "from huggingface_hub import snapshot_download as d; d('Systran/faster-whisper-large-v3', local_dir='$CACHE/whisper-large-v3')"
fi
cd "$ROOT/pipeline"
"$PY" make_luts.py
"$PY" sound_kit.py 70 100
cd "$ROOT/remotion"
npm install --no-audit --no-fund --loglevel=error
