# Opening sound, made in code (no library files): soft message taps that crowd in, a phone buzz,
# a hush when the advice turns into stars, and one low, soft tone for the guiding star. No dings, no music.
# Timings follow src/World.tsx (Opening) and src/timeline.ts.
import numpy as np, wave, os
SR = 48000; DUR = 12.5
L = np.zeros(int(SR * DUR)); R = np.zeros_like(L)
rng = np.random.default_rng(4)

def put(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); n = min(len(sig), len(L) - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + n] += sig[:n] * gain * l; R[i:i + n] += sig[:n] * gain * r

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def bp(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    f *= np.exp(-0.5 * ((np.log(np.maximum(fr, 1) / np.sqrt(lo * hi))) / (np.log(hi / lo) / 2)) ** 2)
    return np.fft.irfft(f, len(x))

def tap(pitch=1.0):
    """a muted glass-like 'tock': a short click and a small soft body"""
    n = int(0.12 * SR); t = np.arange(n) / SR
    click = bp(rng.standard_normal(n), 2500 * pitch, 6000 * pitch) * env(n, 0.0005, 0.006)
    body = np.sin(2 * np.pi * 740 * pitch * t) * env(n, 0.001, 0.035) + 0.5 * np.sin(2 * np.pi * 1110 * pitch * t) * env(n, 0.001, 0.02)
    s = click * 0.6 + body * 0.5
    return s / np.max(np.abs(s))

def key():
    n = int(0.05 * SR)
    s = bp(rng.standard_normal(n), 1800, 5000) * env(n, 0.0003, 0.004)
    return s / np.max(np.abs(s))

def buzz(d):
    n = int(d * SR); t = np.arange(n) / SR
    am = (np.sin(2 * np.pi * 9 * t) > -0.2).astype(float)
    s = np.sin(2 * np.pi * 172 * t) * am * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)
    return s

def air(d, a, rel):
    n = int(d * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 3000, 11000)
    e = np.minimum(1, t / a) * np.clip((d - t) / rel, 0, 1)
    return s / np.max(np.abs(s)) * e

def star(d=3.2):
    n = int(d * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / 0.5) * np.exp(-np.maximum(0, t - 0.5) / 1.1)
    s = sum(g * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.4 * t)) for f, g in [(196, .5), (293.7, .35), (392, .22), (587.3, .08)])
    s = s + 0.05 * air(d, 0.4, 2.0)
    return s * e

# typing the question (0 -> 1.15 s), then it is sent
q = 'وصلت الرياض، وين أروح؟'
for i in range(5, len(q)):
    put(key(), (i - 5) / (len(q) - 5) * 1.15 + rng.random() * 0.02, pan=0.05, gain=0.10)
put(air(0.35, 0.05, 0.3), 1.32, gain=0.05)
# three clear replies
for tt, pan in [(1.75, 0.35), (2.45, -0.4), (3.1, 0.3)]:
    put(tap(1.0 + 0.04 * rng.standard_normal()), tt, pan, 0.33)
# the crowd: 46 replies, faster and faster, all around
for i in range(46):
    tt = 3.55 + i * 0.026 + rng.random() * 0.05
    put(tap(0.85 + 0.35 * rng.random()), tt, pan=rng.uniform(-0.85, 0.85), gain=0.10 + 0.14 * rng.random())
put(buzz(0.5), 3.75, gain=0.06)
put(buzz(0.45), 4.35, gain=0.07)
# the advice turns into stars: a soft airy breath that fades to silence
put(air(1.6, 0.25, 1.3), 4.6, gain=0.035)
# hush, then the one star
put(star(), 8.75, gain=0.26)

mix = np.stack([L, R], 1)
mix /= max(1e-9, np.max(np.abs(mix))) / 0.5     # peak about -6 dBFS: it sits under the voice
os.makedirs('public/sfx', exist_ok=True)
with wave.open('public/sfx/opening.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print('public/sfx/opening.wav', DUR, 's')
