#!/usr/bin/env bash
# Usage: tools/render.sh <project> : mixes narration + sfx onto the project's video track
set -e
cd "$(dirname "$0")/.."
P=projects/$1
[ -f "$P/audio/narration.mp3" ] || { echo "no narration.mp3 in $P/audio"; exit 1; }
[ -f "work/$1-video.mp4" ] || { echo "put the silent render at work/$1-video.mp4 first"; exit 1; }
ffmpeg -y -i work/$1-video.mp4 -i $P/audio/narration.mp3 -c:v copy -c:a aac -shortest outputs/$1.mp4
echo outputs/$1.mp4
