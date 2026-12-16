# finds stale frames: areas that jump away and come straight back (A B A) within 1-6 frames
import subprocess, sys
import numpy as np
W, H = 240, 135
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, H, W).astype(np.int16)
off = float(sys.argv[2]) if len(sys.argv) > 2 else 0
hits = {}
for i in range(1, len(a) - 6):
    jump = np.abs(a[i] - a[i - 1]) > 22
    for g in range(1, 7):
        n = int((jump & (np.abs(a[i + g] - a[i - 1]) < 4) & (np.abs(a[i + g] - a[i + g - 1]) > 22)).sum())
        if n > 25:
            hits[i] = max(n, hits.get(i, 0))
print('frames', len(a), 'stale:', [(round(off + i / 60, 2), n) for i, n in hits.items()] or 'none')
