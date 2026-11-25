#!/usr/bin/env bash
# Installs the video toolkit: FFmpeg check, Whisper (faster-whisper), Remotion, Hyperframes.
set -e
cd "$(dirname "$0")/.."
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
command -v node >/dev/null || { echo "node missing"; exit 1; }
pip install --user faster-whisper
npm install --no-fund --no-audit remotion @remotion/cli @remotion/captions @remotion/fonts react react-dom
npx remotion browser ensure || echo "remotion browser: run 'npx remotion browser ensure' manually"
npx --yes hyperframes --help >/dev/null 2>&1 || echo "hyperframes: run 'npx hyperframes' manually"
echo "toolkit ready"
