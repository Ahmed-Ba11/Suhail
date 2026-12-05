// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { goBack, pushInApp } from "@/lib/client/nav";

const router = () => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn() });

describe("in-app back", () => {
  it("opened directly (no in-app step before it): back goes to the fallback, never out of the app", () => {
    const r = router();
    goBack(r, "/");
    expect(r.replace).toHaveBeenCalledWith("/");
    expect(r.back).not.toHaveBeenCalled();
  });

  it("after an in-app push: back is the browser's back", () => {
    const r = router();
    pushInApp(r, "/place/x");
    expect(r.push).toHaveBeenCalledWith("/place/x");
    goBack(r, "/");
    expect(r.back).toHaveBeenCalled();
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

  it("each history step back (our button or the system gesture) spends one in-app step", () => {
    const r = router();
    pushInApp(r, "/a");
    goBack(r, "/");
    window.dispatchEvent(new PopStateEvent("popstate")); // what the browser fires for that back
    goBack(r, "/");
    expect(r.back).toHaveBeenCalledTimes(1);
    expect(r.replace).toHaveBeenCalledWith("/");
  });
});
