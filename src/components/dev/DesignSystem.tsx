"use client";
/* Internal: every component of src/components/ui in every state (normal, pressed, focus, disabled, loading, error,
   missing data). Used for review and WebKit snapshots (e2e/design-system.spec.ts). Not shipped to production. */
import { Button } from "glisse";
import { useState } from "react";
import {
  AG, CategoryCard, Chip, EmptyState, ErrorState, FactStrip, IconButton, Pill, PlaceCard, SectionHeader, Sheet, Skeleton, StatusBadge,
} from "@/components/ui";
import { tone } from "@/lib/design/adaptive-glass";
import { cssVars } from "@/lib/design/tokens";
import type { LiveVM, PlaceVM } from "@/lib/view/types";
import "./design-system.css";

const NOW = new Date("2026-12-05T19:00:00+03:00");
const LIVE: LiveVM = { etaMin: 12, openNow: true, rating: 4.6 };
const noop = () => {};

export function DesignSystem({ full }: { full: PlaceVM }) {
  const bare: PlaceVM = { ...full, id: full.id + "-bare", spend: null, hours: null, nav: null, gpid: null, img: null, items: [], fit: [], about: "" };
  const long: PlaceVM = { ...full, id: full.id + "-long", name: "مطعم ومقهى البيت النجدي القديم للمأكولات الشعبية والقهوة المختصة", hood: "حي السفارات الدبلوماسي" };
  const [saved, setSaved] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [on, setOn] = useState(true);
  const colours = Object.entries(cssVars).filter(([, v]) => /^#|^rgba/.test(v));
  return (
    <main className="ds">
      <h1>نظام تصميم سهيل</h1>

      <section id="tokens"><h2>الألوان</h2>
        <div className="ds-sw">{colours.map(([k]) => <span key={k}><i style={{ background: `var(--${k})` }} />{k}</span>)}</div>
      </section>

      <section id="type"><h2>الخطوط</h2>
        <p className="ds-hero">نوّرت الريـاض</p>
        <h3 className="sh-t">عنوان قسم<small>ملاحظة القسم</small></h3>
        <p>نص أساسي بخط ثمانية، ١٦ بكسل للحقول حتى لا يكبّر سفاري الصفحة.</p>
      </section>

      <section id="buttons"><h2>الأزرار</h2>
        <div className="ds-row">
          <Button variant="filled" size="lg">زر أساسي</Button>
          <Button size="lg">زر ثانوي</Button>
          <Button variant="filled" size="lg" disabled>معطّل</Button>
          <Button variant="filled" size="lg" loading>يحمّل</Button>
          <IconButton label="رجوع" icon="back" onClick={noop} />
          <IconButton label="إغلاق" icon="close" onClick={noop} />
          <button type="button" className="ds-focus press" data-testid="focus-demo">تركيز</button>
        </div>
        <div className="ds-row">
          <Chip on={on} tick onClick={() => setOn((v) => !v)}>مفتوح الحين</Chip>
          <Chip onClick={noop}>أقل من ١٠٠ ر.س</Chip>
          <Pill>فعالية</Pill>
          <StatusBadge state="open">مفتوح</StatusBadge>
          <StatusBadge state="closed">مغلق</StatusBadge>
          <StatusBadge state="unknown">غير معروف</StatusBadge>
        </div>
        <div className="ds-photo" data-ag-host="ds">
          {full.img && <img data-glisse-backdrop="" src={full.img.full} alt="" onLoad={tone} />}
          <div className="ds-row">
            <IconButton kind="photo" label="رجوع" icon="back" onClick={noop} />
            <AG kind="photo" className="go2 ds-static"><a href="#buttons">دلّني</a></AG>
          </div>
        </div>
        <div className="ds-row"><AG kind="primary" className="ctag"><button type="button" className="ds-cta">دلّني</button></AG></div>
      </section>

      <section id="facts"><h2>شريط الحقائق</h2>
        <div className="ds-facts"><FactStrip d={full} live={LIVE} now={NOW} /></div>
        <div className="ds-facts"><FactStrip d={full} live={null} now={NOW} /></div>
      </section>

      <section id="cards"><h2>البطاقات</h2>
        <SectionHeader title="rail" note="الرئيسية وأماكن تشبهه" />
        <div className="hrail">
          <PlaceCard size="rail" d={full} live={LIVE} now={NOW} onOpen={noop} why="مثله: الشغل" priority />
          <PlaceCard size="rail" d={bare} now={NOW} onOpen={noop} />
          <PlaceCard size="compact" d={long} live={LIVE} now={NOW} onOpen={noop} />
        </div>
        <SectionHeader title="list" note="قائمة التصنيف" />
        <div className="ds-col">
          <PlaceCard size="list" d={full} live={LIVE} now={NOW} onOpen={noop} saved={saved} onToggleSave={() => setSaved((v) => !v)} />
          <PlaceCard size="list" d={bare} now={NOW} onOpen={noop} onToggleSave={noop} />
          <PlaceCard size="list" d={long} live={LIVE} now={NOW} onOpen={noop} onToggleSave={noop} />
        </div>
        <SectionHeader title="result" note="نتائج سهيل" />
        <div className="ds-col">
          <PlaceCard size="result" d={full} live={LIVE} now={NOW} onOpen={noop} label="الأنسب" why="هادئ ويناسب الشغل، والقهوة يمدحونها." />
          <PlaceCard size="result" d={bare} now={NOW} onOpen={noop} label="الأقرب" />
          <Skeleton />
        </div>
        <SectionHeader title="الفئات" />
        <div className="rail">
          <CategoryCard word="قهوة" small="وحلا" label="قهوة وحلا" img="/img/ratio-latte.jpg" onOpen={noop} />
          <CategoryCard word="مطاعم" small="وجلسات" label="مطاعم" img="/img/christo-corner.jpg" onOpen={noop} />
        </div>
      </section>

      <section id="states"><h2>الحالات</h2>
        <EmptyState title="ما فيه أماكن بهالتصفية" body="خفّف الاختيارات وتطلع لك أماكن أكثر." />
        <ErrorState title="انقطع الاتصال" body="طلبك محفوظ، وتقدر تعيد المحاولة." onRetry={noop} />
      </section>

      <section id="sheet"><h2>الورقة</h2>
        <Button size="lg" onClick={() => setSheet(true)}>افتح الورقة</Button>
        <Sheet open={sheet} onOpenChange={setSheet} title="تصفية">
          <div className="ds-sheet"><Chip on tick onClick={noop}>قهوة مختصة</Chip><Chip onClick={noop}>حلويات</Chip></div>
        </Sheet>
      </section>
    </main>
  );
}
