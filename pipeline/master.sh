#!/usr/bin/env bash
# master.sh <render.mov> <final.mp4>
# Two-pass loudnorm to -14 LUFS / -1.2 dBTP + safety limiter, H.264 High + AAC 320k.
set -euo pipefail
source "$(dirname "$0")/paths.sh"
m=$("$FFMPEG" -hide_banner -i "$1" -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { grep "\"$1\"" <<<"$m" | sed -E 's/.*: "([^"]+)".*/\1/'; }
ln="loudnorm=I=-14:TP=-1.2:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
"$FFMPEG" -hide_banner -loglevel error -y -i "$1" -c:v libx264 -preset slow -crf 17 -profile:v high -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart \
  -af "$ln,alimiter=limit=0.87:level=false" -c:a aac -b:a 320k -ar 48000 "$2"
