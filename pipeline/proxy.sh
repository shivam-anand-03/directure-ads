#!/usr/bin/env bash
# proxy.sh <in.MOV> <out.mp4>
# Color-managed 1080p30 H.264 edit proxy:
#   - HLG HEVC (iPhone HDR) or Apple Log ProRes -> Rec.709 via generated 3D LUTs
#   - multichannel interview audio (mic on front-left only) -> centered stereo
set -euo pipefail
source "$(dirname "$0")/paths.sh"
info=$("$FFMPEG" -hide_banner -i "$1" 2>&1 || true)
if grep -q "arib-std-b67" <<<"$info"; then lut="$LUTS/hlg.cube"; else lut="$LUTS/applelog.cube"; fi
astream=$(grep -E "Stream #0:[0-9]+.*Audio" <<<"$info" | grep -v apac | head -1 || true)
amap=()
if [ -n "$astream" ]; then
  aidx=$(sed -E 's/.*Stream #0:([0-9]+).*/\1/' <<<"$astream")
  if grep -qE "3\.1|4\.0|5\.0|5\.1" <<<"$astream"; then pan=(-af "pan=stereo|c0=c0|c1=c0"); else pan=(-ac 2); fi
  amap=(-map "0:$aidx" "${pan[@]}" -c:a aac -b:a 256k -ar 48000)
fi
"$FFMPEG" -hide_banner -loglevel error -y -threads 6 -i "$1" -map 0:v:0 "${amap[@]}" \
  -vf "scale=in_color_matrix=bt2020:in_range=tv:out_range=pc:w='if(gt(iw,ih),1920,1080)':h=-2:flags=bicubic,format=rgb48le,lut3d=$lut:interp=tetrahedral,fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -preset fast -crf 17 -g 15 -movflags +faststart "$2" </dev/null
