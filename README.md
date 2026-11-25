# Video toolkit
Build videos with Remotion, Hyperframes, Whisper and FFmpeg.

- tools/    setup and helper scripts (setup.sh, transcribe.py, align.py, new-project.sh, render.sh, ambience.sh)
- shared/   reusable parts: captions, fonts, sound effects, templates
- projects/ one folder per video (copy _template with tools/new-project.sh)
- outputs/  finished videos (git-ignored)
- work/     scratch and drafts (git-ignored)
- .env      secrets, never committed; see .env.example
- docs/     notes

Start: `tools/setup.sh`, then `tools/new-project.sh my-video`.

## Project pipeline (see projects/hinterkaifeck for a working example)

1. `tools/new-project.sh my-video`
2. Drop the narration in `projects/my-video/audio/narration.mp3`, write the script in `projects/my-video/script/`.
3. Word timings: `tools/transcribe.py projects/my-video/audio/narration.mp3 projects/my-video/words.json` (faster-whisper, word-level). If the model mishears dialect, put the trusted text in `projects/my-video/script/transcript.txt` and run `tools/align.py` to keep the timings with corrected words.
4. Scenes: background images in `projects/my-video/scenes/` (bg1.jpg, bg2.jpg, ...) and a Remotion app in `projects/my-video/remotion/` (index.ts, Root.tsx, Video.tsx). Captions come from `shared/captions/WordHighlight.tsx` (RTL word-by-word karaoke).
5. Optional ambience bed: `tools/ambience.sh 21 work/my-video-ambience.wav` (dark drone; render.sh mixes it in when present).
6. `tools/render.sh my-video` → `outputs/my-video.mp4` (Remotion silent render + narration + ambience mix).

Notes: Remotion needs its Chrome headless shell (`npx remotion browser ensure`, done by setup.sh). On small machines use the whisper `small` model; `medium` needs more RAM than a 2 GB box has.
