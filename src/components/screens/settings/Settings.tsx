"use client";
/**
 * «ملفي» (flows §10): saved places, the city, visitor or local, and «بياناتي»: what is kept on this phone, a backup
 * file of خطاك, restoring one, and «امسح كل بياناتي». No accounts and no sign-in (privacy promise), so the
 * prototype's «احفظ ملفك» becomes the backup file; Google's map is the only map (Google terms), so no maps-app picker.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AG, Icon, Sheet } from "@/components/ui";
import { backupText, restoreBackup } from "@/lib/client/backup";
import { pushInApp } from "@/lib/client/nav";
import { clearAll, update, useHydrated, useStore } from "@/lib/client/store";
import type { CityId } from "@/lib/data/types";
import { CATS } from "@/lib/view/cats";
import { cityMeta } from "@/lib/view/cities";
import { AR, placesCount } from "@/lib/view/format";
import type { PlaceVM } from "@/lib/view/types";
import { CitySheet } from "../CitySheet";
import "@/components/blocks/settings/settings.css";

export function Settings({ places }: { places: PlaceVM[] }) {
  const ready = useHydrated();
  const s = useStore();
  const router = useRouter();
  const [citySheet, setCitySheet] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [said, setSaidRaw] = useState("");
  const setSaid = (t: string) => setSaidRaw((o) => (o === t ? t + "​" : t));
  const file = useRef<HTMLInputElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const cityId: CityId = s.city ?? "riyadh";
  const saved = ready ? s.saved.map((id) => places.find((p) => p.id === id)).filter((p): p is PlaceVM => !!p) : [];

  const setWho = (who: "visitor" | "local") => { update((x) => ({ ...x, who })); setSaid(who === "visitor" ? "صرت زائر." : "صرت من أهلها."); };

  const download = () => {
    const blob = new Blob([backupText()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "suhail-khutak.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setSaid("حفظت نسخة من خطاك في ملف على جوالك.");
  };
  const restore = async (f: File | undefined) => {
    if (!f) return;
    const r = f.size > 2_000_000 ? { ok: false as const } : restoreBackup(await f.text());
    if (file.current) file.current.value = "";
    setSaid(r.ok ? (r.added ? `رجّعت ${placesCount(r.added)} لخطاك.` : "كل اللي في الملف موجود عندك.") : "هذا الملف مو نسخة من سهيل.");
  };
  const wipeAll = async () => {
    await clearAll();
    setWipe(false);
    // nothing is kept now, not even the city: the app starts fresh
    router.replace("/");
  };

  return (
    <section className="st" aria-labelledby="stT" data-ready={ready || undefined}>
      <h1 id="stT" ref={h1} tabIndex={-1}>ملفي</h1>
      <p className="sr-only" aria-live="polite">{said}</p>

      <section aria-labelledby="svT">
        <h2 id="svT">المحفوظات{ready && saved.length > 0 && <small> · {placesCount(saved.length)}</small>}</h2>
        {ready && saved.length === 0 && <p className="st-note">ما حفظت شي للحين. اضغط على العلامة في أي مكان يعجبك.</p>}
        {saved.length > 0 && (
          <ul className="st-list">
            {saved.map((p) => (
              <li key={p.id}>
                <a className="st-row" href={"/place/" + p.id} onClick={(e) => { e.preventDefault(); pushInApp(router, "/place/" + p.id); }}>
                  {p.img && <img src={p.img.card} alt="" width={44} height={44} loading="lazy" decoding="async" />}
                  <span className="grow"><b>{p.name}</b><small>{CATS[p.cat].one} · {cityMeta(p.city).name}</small></span>
                  <Icon name="back" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="meT">
        <h2 id="meT">أنا</h2>
        <ul className="st-list">
          <li>
            <button type="button" className="st-row" onClick={() => setCitySheet(true)}>
              <Icon name="pin" /><span className="grow">المدينة</span><span className="val">{ready ? cityMeta(cityId).name : ""}</span>
            </button>
          </li>
          <li className="st-row st-seg" role="group" aria-label="أنا في المدينة">
            <Icon name="user" /><span className="grow">أنا في {ready ? cityMeta(cityId).name : "المدينة"}</span>
            <span className="seg">
              <button type="button" aria-pressed={ready && s.who === "visitor"} onClick={() => setWho("visitor")}>زائر</button>
              <button type="button" aria-pressed={ready && s.who === "local"} onClick={() => setWho("local")}>من أهلها</button>
            </span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="dtT">
        <h2 id="dtT">بياناتي</h2>
        <AG className="st-card" still>
          <div>
            <p className="st-lead">كل شي محفوظ على جوالك بس. ما فيه حساب، وموقعك ما ينحفظ.</p>
            <dl className="st-dl">
              <div><dt>المدينة</dt><dd>{ready && s.city ? cityMeta(s.city).name : "ما اخترت"}</dd></div>
              <div><dt>زائر أو من أهلها</dt><dd>{ready && s.who ? (s.who === "visitor" ? "زائر" : "من أهلها") : "ما حددت"}</dd></div>
              <div><dt>المحفوظات</dt><dd>{ready ? placesCount(s.saved.length) : ""}</dd></div>
              <div><dt>خطاك</dt><dd>{ready ? placesCount(s.khutak.length) : ""}</dd></div>
              <div><dt>آخر طلباتك من سهيل</dt><dd>{ready ? (s.recent.length ? AR(s.recent.length) + " طلب" : "ولا طلب") : ""}</dd></div>
              <div><dt>موقعك</dt><dd>ما ينحفظ</dd></div>
            </dl>
          </div>
        </AG>
        <ul className="st-list">
          <li><button type="button" className="st-row" onClick={download}><Icon name="bookmark" /><span className="grow">احفظ نسخة من خطاك</span></button></li>
          <li>
            <label className="st-row">
              <Icon name="swap" /><span className="grow">رجّع نسخة محفوظة</span>
              <input ref={file} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void restore(e.target.files?.[0])} />
            </label>
          </li>
          <li><Link className="st-row" href="/privacy" onClick={(e) => { e.preventDefault(); pushInApp(router, "/privacy"); }}><Icon name="globe" /><span className="grow">خصوصيتك</span><Icon name="back" /></Link></li>
          <li><Link className="st-row" href="/sources" onClick={(e) => { e.preventDefault(); pushInApp(router, "/sources"); }}><Icon name="ticket" /><span className="grow">من وين نجيب المعلومات؟</span><Icon name="back" /></Link></li>
          <li><button type="button" className="st-row st-danger" onClick={() => setWipe(true)}><Icon name="trash" /><span className="grow">امسح كل بياناتي</span></button></li>
        </ul>
      </section>

      <CitySheet open={citySheet} onOpenChange={setCitySheet} value={cityId} context="app"
        onPick={(id) => { setCitySheet(false); if (id !== s.city) { update((x) => ({ ...x, city: id })); setSaid("صارت مدينتك " + cityMeta(id).name + "."); } }} />

      <Sheet open={wipe} onOpenChange={setWipe} title="تمسح كل بياناتك؟">
        <div className="st-wipe">
          <p>نمسح من جوالك: مدينتك، و{placesCount(s.saved.length)} في المحفوظات، و{placesCount(s.khutak.length)} في خطاك مع مبالغها، وآخر طلباتك. ما نقدر نرجّعها بعد المسح.</p>
          <p className="st-note">تبي تحتفظ بخطاك؟ احفظ نسخة منه قبل.</p>
          <div className="st-wipe-b">
            <button type="button" className="wb danger" onClick={() => void wipeAll()}>امسح كل بياناتي</button>
            <button type="button" className="wb" onClick={() => setWipe(false)}>إلغاء</button>
          </div>
        </div>
      </Sheet>
    </section>
  );
}
