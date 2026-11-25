# Video toolkit
Build videos with Remotion, Hyperframes, Whisper and FFmpeg.

- tools/    setup and helper scripts (setup.sh, transcribe.py, new-project.sh, render.sh)
- shared/   reusable parts: captions, fonts, sound effects, templates
- projects/ one folder per video (copy _template with tools/new-project.sh)
- outputs/  finished videos (git-ignored)
- work/     scratch and drafts (git-ignored)
- .env      secrets, never committed; see .env.example
- docs/     notes

Start: `tools/setup.sh`, then `tools/new-project.sh my-video`.
