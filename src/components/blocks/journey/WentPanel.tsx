"use client";
/**
 * After «دلّني»: «رحت لـ{name}؟». Recording is the user's choice (privacy: خطاك holds only what you record: the place
 * and the time). Then «كمّل مشوارك» to the next stop. One live region stays mounted so the change is announced, and
 * focus moves to the new action so keyboard and VoiceOver users don't fall back to the page start.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { AG } from "@/components/ui";
import { pushInApp } from "@/lib/client/nav";
import { hasVisit, recordVisit } from "@/lib/client/visits";
import "./went.css";

export type Went = null | "ask" | "done";
/** what «دلّني» opens: «done» when this outing already holds the place */
export const wentOnNav = (id: string): Went => (hasVisit(id) ? "done" : "ask");

export function WentPanel({ id, name, went, setWent }: { id: string; name: string; went: Went; setWent: (w: Went) => void }) {
  const router = useRouter();
  const next = useRef<HTMLAnchorElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (went === "done" && moved.current) { moved.current = false; next.current?.focus(); } }, [went]);
  const href = "/journey?from=" + id;

  return (
    <>
      <p className="sr-only" aria-live="polite">{went === "done" ? `سجّلت ${name} في خطاك.` : ""}</p>
      {went && (
        <AG className="went" still>
          <div role="group" aria-labelledby="wentT">
            {went === "ask" ? (
              <>
                <p id="wentT">رحت لـ{name}؟</p>
                <div className="went-b">
                  <button type="button" className="wb pri" onClick={() => { recordVisit(id); moved.current = true; setWent("done"); }}>سجّله في خطاك</button>
                  <button type="button" className="wb" onClick={() => setWent(null)}>ما رحت</button>
                </div>
              </>
            ) : (
              <>
                <p id="wentT">في خطاك. وش بعده؟</p>
                <div className="went-b">
                  <a ref={next} className="wb pri" href={href} onClick={(e) => { e.preventDefault(); setWent(null); pushInApp(router, href); }}>كمّل مشوارك</a>
                  <button type="button" className="wb" onClick={() => setWent(null)}>لاحقًا</button>
                </div>
              </>
            )}
          </div>
        </AG>
      )}
    </>
  );
}
