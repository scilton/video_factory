Reusable caption pieces for Remotion.

- `WordHighlight.tsx` — RTL word-by-word karaoke captions (built for Arabic narration). Feeds on the `{word, start, end}` JSON that `tools/transcribe.py` produces; `paginateWords` splits the stream into caption pages at sentence punctuation, page length, or pauses. The word being spoken lights up, spoken words stay bright, upcoming words stay dim.
