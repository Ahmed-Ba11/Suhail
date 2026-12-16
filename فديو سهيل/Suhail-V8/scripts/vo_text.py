import re
L = re.findall(r"at: ([\d.]+), dur: ([\d.]+), until: [\d.]+, pos: '\w+', text: '(.*?)'", open('src/timeline.ts', encoding='utf8').read())
L = [(float(a), float(d), t or 'سهيل.') for a, d, t in L]
ts = lambda x: f"00:00:{int(x):02d},{round(x % 1 * 1000):03d}"
open('out/voiceover.srt', 'w', encoding='utf-8-sig').write('\n'.join(f"{i}\n{ts(a)} --> {ts(min(a + d, 59.9))}\n{t}\n" for i, (a, d, t) in enumerate(L, 1)))
rows = ''
for i, (a, d, t) in enumerate(L):
    lim = (L[i + 1][0] if i + 1 < len(L) else 60) - a
    rows += f"| {i+1} | {a:.1f} | {lim - .15:.1f} ث | {t} |\n"
open('out/voiceover.md', 'w', encoding='utf8').write("# نص التعليق الصوتي لـ ElevenLabs\n\nولّد كل سطر لحاله باسم رقمه (01.mp3، 02.mp3…). صوت هادي ودافي، لهجة سعودية، بلا حماس إعلاني.\n\n| # | يبدأ عند (ث) | أقصى مدة | النص |\n|---|---|---|---|\n" + rows)
print(rows)
