# 4K master with the guide voice, then the 1080p and silent versions, voice text and timings
set -e
npx remotion render src/index.ts Suhail16x9 out/Suhail-V8-4K.mp4 --scale=2 --gl=angle --concurrency=5 --crf=17 --jpeg-quality=95 --color-space=bt709 --log=error
ffmpeg -v error -y -i out/Suhail-V8-4K.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/Suhail-V8-1080p.mp4
ffmpeg -v error -y -i out/Suhail-V8-4K.mp4 -an -c:v copy -movflags +faststart out/Suhail-V8-4K-silent.mp4
python scripts/flicker.py out/Suhail-V8-1080p.mp4 > out/flicker.txt
ls -la out/*.mp4
