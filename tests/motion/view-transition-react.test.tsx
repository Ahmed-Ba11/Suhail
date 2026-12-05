// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";
import { withViewTransition } from "@/lib/motion";

afterEach(() => { cleanup(); delete (document as { startViewTransition?: unknown }).startViewTransition; });

/** The browser takes the "new" snapshot as soon as the callback returns, so React must have committed by then. */
it("commits a React state update inside the transition callback (the morph has a new state to snapshot)", () => {
  let seenInCallback = "";
  (document as unknown as { startViewTransition: (cb: () => void) => object }).startViewTransition = (cb) => {
    cb();
    seenInCallback = screen.getByTestId("v").textContent ?? "";
    return {};
  };
  let open: () => void = () => {};
  function View() {
    const [s, set] = useState("list");
    open = () => withViewTransition(() => set("details"));
    return <p data-testid="v">{s}</p>;
  }
  render(<View />);
  act(() => open());
  expect(seenInCallback).toBe("details");
});
