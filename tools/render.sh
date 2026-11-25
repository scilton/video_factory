#!/usr/bin/env bash
# Usage: tools/render.sh <project>
# Full pipeline: assemble assets, render the silent video with Remotion,
# then mix narration (and work/<project>-ambience.wav when present) onto it.
set -e
cd "$(dirname "$0")/.."
P=projects/$1
[ -f "$P/audio/narration.mp3" ] || { echo "no narration.mp3 in $P/audio"; exit 1; }
[ -f "$P/words.json" ] || { echo "no words.json in $P (run: tools/transcribe.py $P/audio/narration.mp3 $P/words.json)"; exit 1; }
[ -d "$P/remotion" ] || { echo "no remotion app in $P/remotion"; exit 1; }

PUB="$P/remotion/public"
mkdir -p "$PUB/scenes" "$PUB/fonts"
cp "$P"/scenes/* "$PUB/scenes/" 2>/dev/null || true
cp shared/fonts/cairo/*.ttf "$PUB/fonts/" 2>/dev/null || true

npx remotion render "$P/remotion/index.ts" Video "work/$1-video.mp4" --public-dir "$PUB"

# Projects with a cold open carry narration_offset_sec in project.json:
# the narration is delayed by that many seconds so it starts after the intro.
OFFSET=$(python3 -c "import json; print(json.load(open('$P/project.json')).get('narration_offset_sec', 0))")
MS=$(awk "BEGIN{printf \"%d\", $OFFSET*1000}")

if [ -f "work/$1-soundtrack.wav" ]; then
  ffmpeg -y -i "work/$1-video.mp4" -i "$P/audio/narration.mp3" -i "work/$1-soundtrack.wav" \
    -filter_complex "[1:a]adelay=${MS}:all=1,volume=1.0[n];[2:a]volume=0.9[st];[n][st]amix=inputs=2:duration=longest:normalize=0[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -shortest "outputs/$1.mp4"
elif [ -f "work/$1-ambience.wav" ]; then
  ffmpeg -y -i "work/$1-video.mp4" -i "$P/audio/narration.mp3" -i "work/$1-ambience.wav" \
    -filter_complex "[1:a]adelay=${MS}:all=1,volume=1.0[n];[2:a]volume=0.28[amb];[n][amb]amix=inputs=2:duration=longest:normalize=0[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -shortest "outputs/$1.mp4"
else
  ffmpeg -y -i "work/$1-video.mp4" -i "$P/audio/narration.mp3" \
    -filter_complex "[1:a]adelay=${MS}:all=1[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -shortest "outputs/$1.mp4"
fi
echo "outputs/$1.mp4"
