// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OptionList, Toaster, toast } from "@/components/ui";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const opts = [
  { value: "riyadh", label: "الرياض", img: "/img/welcome-riyadh.webp" },
  { value: "jeddah", label: "جدة", img: "/img/welcome-jeddah.webp" },
  { value: "makkah", label: "مكة", img: "/img/welcome-makkah.webp" },
];

describe("OptionList", () => {
  it("is a named radio group with one checked option", () => {
    render(<OptionList label="المدن" options={opts} value="jeddah" onChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "المدن" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "جدة" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "الرياض" }).getAttribute("aria-checked")).toBe("false");
  });
  it("only the checked option is in the tab order; arrows move and choose (APG radio group)", () => {
    const onChange = vi.fn();
    render(<OptionList label="المدن" options={opts} value="jeddah" onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "جدة" }).tabIndex).toBe(0);
    expect(screen.getByRole("radio", { name: "مكة" }).tabIndex).toBe(-1);
    fireEvent.keyDown(screen.getByRole("radio", { name: "جدة" }), { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledWith("makkah");
    fireEvent.keyDown(screen.getByRole("radio", { name: "الرياض" }), { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("makkah");
  });
  it("click (and Enter/Space, which click a button) chooses and commits", () => {
    const onChange = vi.fn(), onCommit = vi.fn();
    render(<OptionList label="المدن" options={opts} value="jeddah" onChange={onChange} onCommit={onCommit} />);
    fireEvent.click(screen.getByRole("radio", { name: "الرياض" }));
    expect(onChange).toHaveBeenCalledWith("riyadh");
    expect(onCommit).toHaveBeenCalledWith("riyadh");
  });
  it("arrows browse without committing (a sheet stays open while you look)", () => {
    const onCommit = vi.fn();
    render(<OptionList label="المدن" options={opts} value="jeddah" onChange={() => {}} onCommit={onCommit} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "جدة" }), { key: "ArrowDown" });
    expect(onCommit).not.toHaveBeenCalled();
  });
});

describe("Toast", () => {
  it("announces through a status region that exists before the message, then clears", () => {
    vi.useFakeTimers();
    render(<Toaster />);
    const region = screen.getByRole("status");
    expect(region.textContent).toBe("");
    act(() => toast("صار مشوارك في جدة"));
    expect(region.textContent).toBe("صار مشوارك في جدة");
    act(() => { vi.advanceTimersByTime(3000); });
    expect(region.textContent).toBe("صار مشوارك في جدة"); // long enough to read (≥4s)
    act(() => { vi.advanceTimersByTime(1500); });
    expect(region.textContent).toBe("");
  });
});
