import { BackLink } from "@/components/screens/settings/BackLink";
import { CITY_IDS } from "@/lib/data/raw-schema";
import { dataset } from "@/lib/data/places";
import { cityMeta } from "@/lib/view/cities";
import { checked, placeSources, sourceType, spendTrust } from "@/lib/view/sources";
import "@/components/blocks/settings/doc.css";

export const metadata = { title: "مصادر المعلومات — سهيل" };
export const dynamic = "force-static";

// Our own reviewed data only. Google's live details (rating, open now, arrival time) are never stored, so they are
// credited where they appear, not listed here.
export default function Page() {
  const places = dataset().places;
  return (
    <main className="doc">
      <div className="doc-top"><BackLink /></div>
      <h1>من وين نجيب المعلومات؟</h1>
      <p className="lead">لكل مكان: مصدر معلوماته وآخر مرة تحققنا منها. نعرض المؤكد مثل ما هو، والتقديري بعلامة «≈»، واللي ما نقدر نثبته ما نعرضه.</p>
      <p className="lead">التقييم وحالة الدوام ووقت الوصول تجي من خرائط Google لحظة العرض، وما نحفظها.</p>
      <div className="doc-key"><span>مؤكد: منشور من المكان نفسه</span><span>تقديري ≈: من مراجعات أو قوائم أسعار</span><span>غير مؤكد: ما يظهر في التطبيق</span></div>
      {CITY_IDS.map((c) => {
        const list = places.filter((p) => p.city === c);
        if (!list.length) return null;
        return (
          <section key={c} className="doc-city" aria-labelledby={"c-" + c}>
            <h2 id={"c-" + c}>{cityMeta(c).name}</h2>
            {list.map((p) => {
              const src = placeSources(p);
              const photo = p.photos[0];
              return (
                <article key={p.id} id={p.id} className="doc-place" aria-labelledby={"t-" + p.id}>
                  <h3 id={"t-" + p.id}>{p.nameAr}</h3>
                  <dl>
                    <dt>التكلفة</dt><dd>{spendTrust(p.spend)}</dd>
                    {photo?.creditAr && <><dt>الصورة</dt><dd>{photo.creditAr}</dd></>}
                    <dt>المصادر</dt>
                    <dd>
                      {src.length ? (
                        <ul>
                          {src.map((s) => (
                            <li key={s.id}>
                              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.host}</a> · {sourceType(s.type)}
                              {checked(s.checkedAt) && <small> · تحققنا {checked(s.checkedAt)}</small>}
                            </li>
                          ))}
                        </ul>
                      ) : "مراجعتنا للمكان"}
                    </dd>
                  </dl>
                </article>
              );
            })}
          </section>
        );
      })}
    </main>
  );
}
