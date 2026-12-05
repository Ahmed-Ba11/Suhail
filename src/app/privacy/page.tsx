import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BackLink } from "@/components/screens/settings/BackLink";
import { parsePrivacy, type Run } from "@/lib/view/privacy";
import "@/components/blocks/settings/doc.css";

export const metadata = { title: "خصوصيتك — سهيل" };
export const dynamic = "force-static";

const Runs = ({ r }: { r: Run[] }) => <>{r.map((x, i) => (x.b ? <b key={i}>{x.t}</b> : <span key={i}>{x.t}</span>))}</>;

// The approved text itself (content/privacy-ar.md), read at build: the page can't drift from what the code does.
export default function Page() {
  const p = parsePrivacy(readFileSync(join(process.cwd(), "content", "privacy-ar.md"), "utf8"));
  return (
    <main className="doc">
      <div className="doc-top"><BackLink /></div>
      <h1>خصوصيتك</h1>
      <ul className="doc-three" aria-label="خصوصيتك في ٣ أسطر">
        {p.three.map((r, i) => <li key={i}><Runs r={r} /></li>)}
      </ul>
      {p.qa.map((x) => (
        <section key={x.q} aria-labelledby={"q" + x.q.length + x.q.charCodeAt(0)}>
          <h2 id={"q" + x.q.length + x.q.charCodeAt(0)}>{x.q}</h2>
          {x.a.map((r, i) => <p key={i}><Runs r={r} /></p>)}
        </section>
      ))}
      <p className="doc-promise">{p.promise}</p>
    </main>
  );
}
