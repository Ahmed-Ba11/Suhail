# Soft sound effects over the whole film, from four ElevenLabs Sound Effects takes (eleven/*.wav):
# a glassy whoosh when a card lifts, a tiny tap under each star tap, a shimmer for the guiding star
# and the trip's stars, and a warm swell into the logo. All far under the voice. Times follow src/timeline.ts.
import numpy as np, subprocess, wave
SR = 48000; DUR = 60.0
out = np.zeros((int(SR * DUR), 2))

def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'eleven/{name}.wav', '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(float).reshape(-1, 2) / 32768
    return x / np.max(np.abs(x))

def env_peak(x):
    e = np.convolve(np.abs(x).mean(1), np.ones(480) / 480, 'same'); return int(np.argmax(e))

W, T, S, G = load('whoosh'), load('tap'), load('shimmer'), load('swell')
def put(x, t, db, align=0, pan=0.0):
    i = int(t * SR) - align; x = x * 10 ** (db / 20)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(out) - i)
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2); r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    out[i:i + n, 0] += x[:n, 0] * l; out[i:i + n, 1] += x[:n, 1] * r

wp = env_peak(W)
# the phone rises out of the star, the three results, the guide pages, the phone leaves
for t in [11.6, 22.05, 49.85, 53.3]: put(W, t, -24, wp)
# each card lifts out of the screen (its peak lands as the card is halfway up)
for t0, pan in [(18.4, .3), (27.1, .3), (29.95, .3), (33.75, .3), (35.85, .3), (38.1, .3), (40.2, .3), (43.9, .3)]:
    put(W, t0 + 0.3, -26, wp, pan)
# a tiny tap under each star tap
for t in [14.35, 16.1, 17.4, 35.25, 39.75, 41.85, 43.35, 45.5, 49.45]: put(T, t, -27, 0, -.15)
# the guiding star, and the trip turning into stars
put(S, 9.25, -27); put(S, 46.05, -29, 0, .25)
# a warm swell into the logo, cresting as the navy opens from it
put(G, 56.95, -21, env_peak(G))

print('fx peak dBFS', round(20 * np.log10(np.max(np.abs(out)) + 1e-9), 1))
with wave.open('public/sfx/fx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
