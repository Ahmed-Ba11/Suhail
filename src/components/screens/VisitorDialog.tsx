"use client";
/** Visitor or resident: asked once, only after the location is allowed (decision 02 §157). «أحدده بعدين» or Escape = later. */
import { Button, Dialog } from "glisse";

export function VisitorDialog({ open, city, onAnswer }: { open: boolean; city: string; onAnswer: (who: "visitor" | "local" | null) => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onAnswer(null); }}
      title={"نوّرت " + city}
      description="عشان أقترح لك صح، أنت زائر ولا من أهلها؟"
      actions={<>
        <Button onClick={() => onAnswer("local")}>من أهلها</Button>
        <Button variant="filled" onClick={() => onAnswer("visitor")}>زائر</Button>
      </>}>
      <button type="button" className="dlg-later" onClick={() => onAnswer(null)}>أحدده بعدين</button>
    </Dialog>
  );
}
