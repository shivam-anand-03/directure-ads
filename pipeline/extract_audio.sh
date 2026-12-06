#!/usr/bin/env bash
# extract_audio.sh <in.MOV> <out.wav>
# 16 kHz mono wav for transcription. Skips Apple spatial audio (APAC), which ffmpeg can't decode.
set -euo pipefail
source "$(dirname "$0")/paths.sh"
idx=$("$FFMPEG" -hide_banner -i "$1" 2>&1 | grep -E "Stream #0:[0-9]+.*Audio" | grep -v apac | head -1 | sed -E 's/.*Stream #0:([0-9]+).*/\1/')
[ -z "$idx" ] && { echo "no decodable audio in $1" >&2; exit 1; }
"$FFMPEG" -hide_banner -loglevel error -y -i "$1" -map "0:$idx" -af "pan=mono|c0=c0" -ar 16000 "$2" </dev/null
