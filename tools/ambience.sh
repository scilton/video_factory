#!/usr/bin/env bash
# Usage: tools/ambience.sh <seconds> <out.wav>
# Synthesizes a dark horror drone: brown noise + low sines with a slow swell.
set -e
D=${1:-20}
OUT=${2:-work/ambience.wav}
FADE_OUT_START=$(awk "BEGIN{print $D - 2}")
ffmpeg -y \
  -f lavfi -i "anoisesrc=color=brown:duration=$D:seed=7" \
  -f lavfi -i "sine=frequency=55:duration=$D" \
  -f lavfi -i "sine=frequency=82.41:duration=$D" \
  -filter_complex "[0:a]lowpass=f=220,volume=0.9[n];[1:a]volume=0.5[s1];[2:a]volume=0.25[s2];[n][s1][s2]amix=inputs=3:normalize=0,tremolo=f=0.12:d=0.5,afade=t=in:d=2,afade=t=out:st=$FADE_OUT_START:d=2,volume=0.8" \
  "$OUT"
echo "$OUT"
