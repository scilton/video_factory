#!/usr/bin/env python3
"""Word-level timestamps with Whisper. Usage: transcribe.py audio.mp3 out.json [lang] [model]"""
import sys, json
from faster_whisper import WhisperModel
audio, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "ar"
model = sys.argv[4] if len(sys.argv) > 4 else "small"
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, _ = m.transcribe(audio, language=lang, word_timestamps=True)
words = [{"word": w.word.strip(), "start": w.start, "end": w.end} for s in segs for w in s.words]
json.dump(words, open(out, "w"), ensure_ascii=False, indent=1)
print(len(words), "words ->", out)
