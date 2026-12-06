#!/usr/bin/env bash
# prep_footage.sh : grade every clip referenced by ads/*.py into remotion/public/footage (skips existing).
set -euo pipefail
source "$(dirname "$0")/paths.sh"
mkdir -p "$ROOT/remotion/public/footage"
for clip in $(grep -ohE "IMG_[0-9]{4}" "$ROOT"/ads/*.py | sort -u); do
  out="$ROOT/remotion/public/footage/$clip.mp4"
  [ -f "$out" ] && continue
  src=$(ls "$ROOT"/footage/{raw,drive}/"$clip".MOV 2>/dev/null | head -1 || true)
  [ -z "$src" ] && { echo "missing $clip.MOV (run: make fetch CLIPS=$clip)" >&2; exit 1; }
  echo "grading $clip"
  "$(dirname "$0")/proxy.sh" "$src" "$out"
done
