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
  it("click chooses", () => {
    const onChange = vi.fn();
    render(<OptionList label="المدن" options={opts} value="jeddah" onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "الرياض" }));
    expect(onChange).toHaveBeenCalledWith("riyadh");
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
    act(() => { vi.advanceTimersByTime(4000); });
    expect(region.textContent).toBe("");
  });
});
