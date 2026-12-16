import truststore;truststore.inject_into_ssl()
import asyncio,edge_tts,subprocess,json
L=[("تِسأل وين تروح، والكل عنده رأي."),("ترشيحات كثيرة، ولا واحد يعرف ذوقك."),("بس فيه نجم، يدلّك."),("سهيل."),
("اختر مدينتك، وقل له وش بخاطرك."),("يرشّح لك مكان على ذوقك، ويقول لك ليه."),("الأنسب لك، والأقرب، والأوفر."),
("شوف تفاصيل المكان، واسأله عن اللي يهمّك."),("عجبك؟ قل له يضيفه لمشوارك."),("يجمع محطّاتك، ويدلّك عليها وحدة وحدة."),
("وصلت؟ أكّد زيارتك، وسجّل كم صرفت."),("وفي خطاك، كل رحلاتك ومصروفها."),("وكل مكان زرته، يصير نجمة في رحلتك."),
("سوّ منها دليلك، وشاركه مع غيرك."),("من زمان، وسهيل يدلّ المسافر."),("وين ما تبي تروح، سهيل يدلّك.")]
async def m():
    for i,t in enumerate(L):
        await edge_tts.Communicate(t,"ar-SA-HamedNeural",rate="+0%").save(f"public/vo/r{i+1:02d}.mp3")
asyncio.run(m())
d=[]
for i,t in enumerate(L):
    n=f"{i+1:02d}"
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"public/vo/r{n}.mp3","-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse","-ar","48000",f"public/vo/{n}.wav"],check=True)
    x=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"public/vo/{n}.wav"]));d.append(round(x,2));print(n,d[-1],t)
print(sum(d))
