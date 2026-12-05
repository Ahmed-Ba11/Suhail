// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Glass } from "glisse";

describe("glisse in jsdom", () => {
  it("renders Glass", () => {
    const { container } = render(<Glass data-x="1">hi</Glass>);
    expect(container.textContent).toBe("hi");
  });
});
