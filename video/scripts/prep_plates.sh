#!/usr/bin/env bash
# Trim, scale, crop and grade the AI background clips for JitoCoreTeam.
#
#   scripts/prep_plates.sh [public-dir]
#
# Reads   public/plates/s1_keyboard.mp4 … s4_laptop.mp4  (any that exist)
# Writes  public/plates/s*_prepped.mp4  at 1080x1920, 30fps, with one shared warm orange grade.
# A clip shorter than its scene is extended by playing it forward then backward (boomerang),
# which is invisible on locked-off shots.
#
# Optional per-clip start offsets in seconds, e.g.  S3_START=1.2 scripts/prep_plates.sh
set -euo pipefail

ROOT="${1:-$(cd "$(dirname "$0")/.." && pwd)/public}"
DIR="$ROOT/plates"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# One grade for every clip: warm the mids and highlights, cool nothing, deepen the blacks.
GRADE="colorbalance=rs=0.06:gs=0.01:bs=-0.08:rm=0.10:gm=0.02:bm=-0.12:rh=0.06:gh=0.00:bh=-0.10,\
eq=contrast=1.08:saturation=0.92:gamma=0.95,\
curves=r='0/0 0.5/0.54 1/1':g='0/0 0.5/0.47 1/0.96':b='0/0.02 0.5/0.40 1/0.86'"

FRAME="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"

# name:frames-needed (scene length plus a little headroom)
CLIPS="s1_keyboard:85 s2_glasses:75 s3_desk:420 s4_laptop:130"

for entry in $CLIPS; do
  name="${entry%%:*}"
  need="${entry##*:}"
  src="$DIR/$name.mp4"
  out="$DIR/${name}_prepped.mp4"
  if [[ ! -f "$src" ]]; then
    echo "skip   $name (no $src, the video will use its code-built fallback)"
    continue
  fi
  var="$(echo "${name%%_*}" | tr '[:lower:]' '[:upper:]')_START"
  start="${!var:-0}"

  ffmpeg -v error -y -ss "$start" -i "$src" -an -vf "$FRAME,$GRADE" \
    -c:v libx264 -preset fast -crf 14 -pix_fmt yuv420p "$TMP/$name.mp4"

  have="$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$TMP/$name.mp4")"
  if (( have < need )); then
    echo "extend $name ($have < $need frames, boomerang)"
    ffmpeg -v error -y -i "$TMP/$name.mp4" \
      -filter_complex "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[bb]" -map "[bb]" \
      -c:v libx264 -preset fast -crf 14 -pix_fmt yuv420p "$TMP/${name}_bb.mp4"
    mv "$TMP/${name}_bb.mp4" "$TMP/$name.mp4"
  fi

  ffmpeg -v error -y -stream_loop -1 -i "$TMP/$name.mp4" -frames:v "$need" \
    -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart "$out"
  echo "ok     $out ($need frames)"
done

echo
echo "Next: python scripts/make_matte.py   (cut-out of the man in s3)"
echo "      python scripts/find_screen.py  (laptop screen corners in s4)"
echo "      python scripts/beats.py        (beat times from public/audio/music.mp3)"
