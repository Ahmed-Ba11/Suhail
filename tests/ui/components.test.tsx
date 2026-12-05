// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AG, CategoryCard, Chip, EmptyState, ErrorState, FactStrip, IconButton, PlaceCard, SectionHeader, Skeleton, StatusBadge,
} from "@/components/ui";
import { vm } from "./fixtures";

afterEach(cleanup);
const NOW = new Date("2026-12-05T18:00:00+03:00");

describe("AG", () => {
  it("marks its kind for the AG material rules", () => {
    const { container } = render(<AG kind="photo" className="x"><span>a</span></AG>);
    expect(container.querySelector("[data-ag=photo].x")).not.toBeNull();
  });
});

describe("FactStrip", () => {
  it("shows only facts we can back, in order eta → spend → hours", () => {
    const { container } = render(<FactStrip d={vm()} live={{ etaMin: 12, openNow: true, rating: 4.5 }} now={NOW} />);
    const cells = container.querySelectorAll(".info > span");
    expect(cells).toHaveLength(3);
    expect(cells[0]!.textContent).toContain("١٢");
    expect(container.querySelector(".info b.st.open")).not.toBeNull();
  });
  it("renders nothing when no fact is known", () => {
    const { container } = render(<FactStrip d={vm({ spend: null })} live={null} now={NOW} />);
    expect(container.querySelector(".info")).toBeNull();
  });
});

describe("PlaceCard size=list", () => {
  it("expands and collapses its extra info without leaving the list", () => {
    render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} />);
    const more = screen.getByRole("button", { name: "عرض المزيد" });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(screen.getByRole("button", { name: "عرض أقل" }).getAttribute("aria-expanded")).toBe("true");
  });
  it("opens details from «التفاصيل»", () => {
    const onOpen = vi.fn();
    render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "التفاصيل، كافيه التجربة" }));
    expect(onOpen.mock.calls[0]![0]).toBe("riyadh_test_cafe");
  });
  it("shows type, neighbourhood and first fit in the subtitle", () => {
    render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} />);
    expect(screen.getByText("كافيه · العليا · يناسب الشغل")).toBeTruthy();
  });
  it("save toggles through the callback with an honest label", () => {
    const toggle = vi.fn();
    render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} saved={false} onToggleSave={toggle} />);
    fireEvent.click(screen.getByRole("button", { name: "احفظ كافيه التجربة" }));
    expect(toggle).toHaveBeenCalledWith("riyadh_test_cafe");
  });
  it("saved state is aria-pressed with the same name (no double announcement)", () => {
    render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} saved onToggleSave={() => {}} />);
    expect(screen.getByRole("button", { name: "احفظ كافيه التجربة" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("Google Maps icon only with a place_id", () => {
    const { rerender } = render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} />);
    expect(screen.queryByRole("link", { name: "افتح كافيه التجربة في خرائط قوقل" })).not.toBeNull();
    rerender(<PlaceCard size="list" d={vm({ gpid: null })} now={NOW} onOpen={() => {}} />);
    expect(screen.queryByRole("link", { name: "افتح كافيه التجربة في خرائط قوقل" })).toBeNull();
  });
  it("rating capsule only when a live rating exists", () => {
    const { rerender } = render(<PlaceCard size="list" d={vm()} now={NOW} onOpen={() => {}} />);
    expect(screen.queryByText(/^التقييم/)).toBeNull();
    rerender(<PlaceCard size="list" d={vm()} live={{ etaMin: null, openNow: null, rating: 4.6 }} now={NOW} onOpen={() => {}} />);
    expect(screen.getByText("التقييم ٤٫٦ من ٥").className).toBe("sr-only");
  });
});

describe("PlaceCard size=rail", () => {
  it("«دلّني» goes to directions, the body opens details", () => {
    const onOpen = vi.fn();
    render(<PlaceCard size="rail" d={vm()} now={NOW} onOpen={onOpen} why="نفس الحي" />);
    const go = screen.getByRole("link", { name: "دلّني على كافيه التجربة" });
    expect(go.getAttribute("href")).toContain("google.com/maps");
    fireEvent.click(screen.getByRole("button", { name: "تفاصيل كافيه التجربة" }));
    expect(onOpen.mock.calls[0]![0]).toBe("riyadh_test_cafe");
    expect(screen.getByText("نفس الحي")).toBeTruthy();
  });
  it("no «دلّني» without a navigation link", () => {
    render(<PlaceCard size="rail" d={vm({ nav: null })} now={NOW} onOpen={() => {}} />);
    expect(screen.queryByText("دلّني")).toBeNull();
  });
});

describe("PlaceCard size=result", () => {
  it("shows its label and marks estimates", () => {
    render(<PlaceCard size="result" d={vm()} live={{ etaMin: 9, openNow: null, rating: null }} now={NOW} onOpen={() => {}} label="الأنسب" why="هادئ ويناسب الشغل" />);
    expect(screen.getByRole("button", { name: "الأنسب: كافيه التجربة" })).toBeTruthy();
    expect(screen.getAllByText("تقديري").length).toBeGreaterThan(0);
  });
  it("screen readers also hear the reason and the facts (a button's children are not announced past its label)", () => {
    render(<PlaceCard size="result" d={vm()} live={{ etaMin: 9, openNow: null, rating: null }} now={NOW} onOpen={() => {}} label="الأنسب" why="هادئ ويناسب الشغل" />);
    const btn = screen.getByRole("button", { name: "الأنسب: كافيه التجربة" });
    const desc = (btn.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
    expect(desc).toContain("هادئ ويناسب الشغل");
    expect(desc).toContain("تقديري");
  });
  it("hides arrival time when it is unknown (no invented ETA)", () => {
    const { container } = render(<PlaceCard size="result" d={vm()} live={null} now={NOW} onOpen={() => {}} />);
    expect(container.textContent).not.toMatch(/د تقديري/);
  });
});

describe("small pieces", () => {
  it("CategoryCard names the category", () => {
    const fn = vi.fn();
    render(<CategoryCard word="قهـوة وحلا" label="قهوة وحلا" img="/img/ratio-latte.jpg" onOpen={fn} />);
    fireEvent.click(screen.getByRole("button", { name: "قهوة وحلا" }));
    expect(fn).toHaveBeenCalled();
  });
  it("Chip reports its pressed state", () => {
    render(<Chip on onClick={() => {}}>مفتوح الحين</Chip>);
    expect(screen.getByRole("button", { name: "مفتوح الحين" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("IconButton is named", () => {
    render(<IconButton label="رجوع" icon="back" onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "رجوع" })).toBeTruthy();
  });
  it("EmptyState is a status, ErrorState an alert with retry", () => {
    const retry = vi.fn();
    render(<><EmptyState title="ما فيه أماكن" body="خفّف الاختيارات" /><ErrorState title="انقطع الاتصال" body="طلبك محفوظ" onRetry={retry} /></>);
    expect(screen.getByRole("status").textContent).toContain("ما فيه أماكن");
    fireEvent.click(screen.getByRole("button", { name: "حاول مرة ثانية" }));
    expect(retry).toHaveBeenCalled();
  });
  it("Skeleton is hidden from assistive tech", () => {
    const { container } = render(<Skeleton />);
    expect(container.firstElementChild!.getAttribute("aria-hidden")).toBe("true");
  });
  it("StatusBadge carries text, not colour alone", () => {
    render(<StatusBadge state="closed">مغلق الحين</StatusBadge>);
    expect(screen.getByText("مغلق الحين").className).toContain("closed");
  });
  it("SectionHeader renders a heading with its note", () => {
    render(<SectionHeader title="قريب منك" note="الأقرب أولًا" />);
    expect(screen.getByRole("heading", { name: /قريب منك/ })).toBeTruthy();
  });
});
