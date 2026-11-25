#!/usr/bin/env python3
"""Correct Whisper word text against a trusted transcript, keeping timings.

Usage: align.py words.json corrected.txt out.json
Normalization handles Arabic alef/hamza/taa-marbuta variants so matching
is forgiving; output words carry the trusted text and Whisper's timing.
"""
import json, re, sys, unicodedata, difflib

def norm(w):
    w = unicodedata.normalize('NFKD', w)
    w = ''.join(c for c in w if not unicodedata.combining(c))
    w = re.sub(r'[أإآٱ]', 'ا', w)
    w = w.replace('ى', 'ي').replace('ة', 'ه')
    w = re.sub(r'[^\w\s]', '', w, flags=re.UNICODE)
    return w.strip()

words_path, truth_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
ww = json.load(open(words_path))
truth = open(truth_path, encoding='utf-8').read().split()

wn = [norm(w['word']) for w in ww]
tn = [norm(t) for t in truth]

sm = difflib.SequenceMatcher(a=wn, b=tn, autojunk=False)
out = []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            out.append({'word': truth[j1 + k], 'start': ww[i1 + k]['start'], 'end': ww[i1 + k]['end']})
    else:
        span = max(1e-6, ww[i2 - 1]['end'] - ww[i1]['start']) if i2 > i1 else 0.3
        start = ww[i1]['start'] if i2 > i1 else (out[-1]['end'] if out else 0.0)
        n = j2 - j1
        step = span / n
        for k in range(n):
            out.append({'word': truth[j1 + k], 'start': round(start + k * step, 3), 'end': round(start + (k + 1) * step, 3)})

# monotonic tidy
for k in range(1, len(out)):
    if out[k]['start'] < out[k - 1]['end']:
        mid = out[k - 1]['end']
        out[k]['start'], out[k]['end'] = mid, max(mid + 0.05, out[k]['end'])
json.dump(out, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
report = sm.ratio()
print(f'{len(out)} words, similarity {report:.2f} ->', out_path)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag != 'equal':
        print(f'  {tag}: whisper[{i1}:{i2}]={wn[i1:i2]} truth[{j1}:{j2}]={tn[j1:j2]}')
