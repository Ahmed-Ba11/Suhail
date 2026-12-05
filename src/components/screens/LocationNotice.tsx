"use client";
/**
 * Location notice: a small glass sheet, once, on the first home visit after the welcome, before the system prompt.
 * «تمام» asks the system; «مو الحين» keeps the chosen city. Either answer is final: it never shows again.
 */
import { Button } from "glisse";
import Link from "next/link";
import { Icon, Sheet } from "@/components/ui";

export function LocationNotice({ open, onAllow, onLater }: { open: boolean; onAllow: () => void; onLater: () => void }) {
  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onLater(); }} label="إذن الموقع">
      <div className="sheet-body notice">
        <span className="sheet-icon" aria-hidden="true"><Icon name="nav" /></span>
        <p className="sheet-lead">نحتاج موقعك عشان نحسب لك المسافة والوقت. يبقى على جوالك وما نحفظه</p>
        <div className="sheet-actions">
          <Button variant="filled" onClick={onAllow}>تمام</Button>
          <Button onClick={onLater}>مو الحين</Button>
        </div>
        <Link className="sheet-link" href="/privacy">كيف نحمي خصوصيتك</Link>
      </div>
    </Sheet>
  );
}
