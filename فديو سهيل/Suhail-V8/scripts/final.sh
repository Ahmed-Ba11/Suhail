# V9: 4K master with the guide voice and the opening sound, then 1080p, and a version with the opening sound only (for ElevenLabs)
set -e
npx remotion render src/index.ts Suhail16x9 out/Suhail-V9-4K.mp4 --scale=2 --gl=angle --concurrency=5 --crf=17 --jpeg-quality=95 --color-space=bt709 --log=error
ffmpeg -v error -y -i out/Suhail-V9-4K.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/Suhail-V9-1080p.mp4
ffmpeg -v error -y -i out/Suhail-V9-4K.mp4 -i public/sfx/opening.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -af apad -t 60 -movflags +faststart out/Suhail-V9-4K-no-voice.mp4
python scripts/flicker.py out/Suhail-V9-1080p.mp4 > out/flicker-v9.txt
python scripts/vo_text.py > /dev/null
ls -la out/*.mp4
