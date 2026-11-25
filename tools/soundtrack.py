#!/usr/bin/env python3
"""
soundtrack.py — code-synthesized soundtrack builder (music + sound effects).

Usage: tools/soundtrack.py <cues.json> <out.wav>

No samples, no libraries: every sound is synthesized from math (sines, noise,
envelopes, feedback delay). A project's cue sheet (JSON) describes the bed
(drone + motif) and the timed effects, in VIDEO time seconds:

{
  "seconds": 27,
  "drone":  {"sines": [[55, 0.22], [82.41, 0.1]], "noise": 0.35, "lp": 0.06, "lfo_hz": 0.12},
  "motif":  {"start": 3.2, "every": 2.7, "vol": 0.16,
             "notes": [220.0, 261.63, 329.63, 293.66, 246.94, 196.0, 220.0, 174.61]},
  "events": [{"t": 2.3, "type": "boom", "vol": 0.8, "dur": 0.9}, ...]
}

Event types: boom, slam, wind, whoosh, riser, heart, tick, knock, blowout, rumble.
"""
import json
import math
import random
import struct
import sys
import wave

SR = 44100
random.seed(313)


def seconds_of(cues):
    return float(cues.get("seconds", 20))


# ---------------- sources ----------------

def music_box(freq, dur, decay=3.2):
    """Bell/music-box tone: fundamental + partials, exponential decay."""
    n = int(dur * SR)
    out = []
    for i in range(n):
        t = i / SR
        e = math.exp(-t * decay)
        s = (
            math.sin(2 * math.pi * freq * t)
            + 0.32 * math.sin(2 * math.pi * freq * 3.01 * t)
            + 0.12 * math.sin(2 * math.pi * freq * 5.93 * t)
        )
        out.append(s * e * 0.6)
    return out


def drone_layer(total, sines, noise_vol, lp_alpha, lfo_hz):
    n = len(total)
    out = [0.0] * n
    brown = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SR
        brown += random.uniform(-1, 1) * 0.09
        brown *= 0.998
        lp += lp_alpha * (brown - lp)
        lfo = 0.72 + 0.28 * math.sin(2 * math.pi * lfo_hz * t)
        s = lp * noise_vol
        for f, v in sines:
            s += v * math.sin(2 * math.pi * f * t) * 0.5
        out[i] = s * lfo
    # gentle fades
    fade = int(2.0 * SR)
    for i in range(fade):
        out[i] *= i / fade
        out[n - 1 - i] *= i / fade
    return out


def shaped_noise(dur, c0, c1, attack, release, lp0=0.5, lp1=None, highpass=False):
    """White noise through a sweeping one-pole filter with an AR envelope."""
    n = int(dur * SR)
    lp1 = lp0 if lp1 is None else lp1
    out = []
    y = 0.0
    lpv = 0.0
    for i in range(n):
        t = i / SR
        frac = i / max(1, n - 1)
        env = min(t / attack, 1.0) if t < attack else math.exp(-(t - attack) * release)
        a = lp0 + (lp1 - lp0) * frac
        x = random.uniform(-1, 1)
        lpv += a * (x - lpv)
        s = (x - lpv) if highpass else lpv
        out.append(s * (c0 + (c1 - c0) * frac) * env)
    return out


def pitch_drop(f0, f1, dur, decay=5.0):
    n = int(dur * SR)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        frac = i / max(1, n - 1)
        f = f0 + (f1 - f0) * frac
        phase += 2 * math.pi * f / SR
        out.append(math.sin(phase) * math.exp(-t * decay))
    return out


def tone_burst(freq, dur, decay=28.0):
    n = int(dur * SR)
    return [math.sin(2 * math.pi * freq * i / SR) * math.exp(-i / SR * decay) for i in range(n)]


def make_event(ev):
    typ = ev["type"]
    dur = float(ev.get("dur", 0.8))
    if typ == "boom":
        s = pitch_drop(52, 30, dur, 4.2)
        n = shaped_noise(min(dur, 0.4), 0.8, 0.2, 0.004, 18, lp0=0.25)
        return [a + 0.7 * b for a, b in zip(s, n + [0.0] * (len(s) - len(n)))]
    if typ == "slam":
        s = pitch_drop(95, 42, dur, 7.0)
        n = shaped_noise(0.12, 1.0, 0.1, 0.002, 40, lp0=0.6)
        return [a + 0.9 * b for a, b in zip(s, n + [0.0] * (len(s) - len(n)))]
    if typ == "wind":
        return shaped_noise(dur, 0.5, 0.9, dur * 0.45, 1.2, lp0=0.05, lp1=0.30)
    if typ == "whoosh":
        return shaped_noise(dur, 0.9, 0.3, dur * 0.35, 3.0, lp0=0.5, lp1=0.05)
    if typ == "riser":
        return shaped_noise(dur, 0.15, 0.9, dur * 0.8, 6.0, lp0=0.03, lp1=0.6)
    if typ == "heart":
        lub = tone_burst(58, 0.16, 26)
        dub = tone_burst(52, 0.14, 30)
        gap = int(0.16 * SR)
        return lub + [0.0] * gap + [x * 0.8 for x in dub]
    if typ == "tick":
        n = int(0.03 * SR)
        return [(1.0 if (i // 6) % 2 == 0 else -1.0) * math.exp(-i / SR * 240) for i in range(n)]
    if typ == "knock":
        s = tone_burst(150, 0.14, 30)
        n = shaped_noise(0.03, 0.8, 0.2, 0.001, 60, lp0=0.8)
        return [a + b for a, b in zip(s, n + [0.0] * (len(s) - len(n)))]
    if typ == "blowout":
        return shaped_noise(dur, 0.9, 0.1, 0.01, 5.0, lp0=0.9, highpass=True)
    if typ == "rumble":
        return shaped_noise(dur, 0.8, 0.6, dur * 0.3, 0.8, lp0=0.04)
    raise ValueError(f"unknown event type: {typ}")


# ---------------- mix ----------------

def add(buf, start_s, samples, vol):
    off = int(start_s * SR)
    for i, s in enumerate(samples):
        j = off + i
        if 0 <= j < len(buf):
            buf[j] += s * vol


def main():
    cues = json.load(open(sys.argv[1]))
    out_path = sys.argv[2]
    total_s = seconds_of(cues)
    n = int(total_s * SR)
    buf = [0.0] * n

    d = cues.get("drone")
    if d:
        bed = drone_layer(buf, d.get("sines", [[55, 0.2]]), d.get("noise", 0.3),
                          d.get("lp", 0.06), d.get("lfo_hz", 0.12))
        add(buf, 0.0, bed, float(d.get("vol", 0.5)))

    m = cues.get("motif")
    if m:
        notes = m["notes"]
        k = 0
        t = float(m.get("start", 0.0))
        while t < total_s - 0.5:
            add(buf, t, music_box(notes[k % len(notes)], 1.8), float(m.get("vol", 0.15)))
            k += 1
            t += float(m.get("every", 2.7))

    for ev in cues.get("events", []):
        add(buf, float(ev["t"]), make_event(ev), float(ev.get("vol", 0.7)))

    # space: two feedback delays (cheap reverb)
    for delay_s, g in ((0.29, 0.16), (0.47, 0.10)):
        dly = int(delay_s * SR)
        for i in range(dly, n):
            buf[i] += buf[i - dly] * g

    peak = max(1e-9, max(abs(x) for x in buf))
    scale = 0.89 / peak
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x * scale)) * 32767)) for x in buf))
    print(out_path)


if __name__ == "__main__":
    main()
