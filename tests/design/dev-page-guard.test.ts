import { describe, expect, it } from "vitest";
import { devPagesAllowed } from "@/lib/dev-pages";

describe("/dev pages are excluded from production", () => {
  it("allowed in development", () => expect(devPagesAllowed({ NODE_ENV: "development" })).toBe(true));
  it("404 in production by default", () => expect(devPagesAllowed({ NODE_ENV: "production" })).toBe(false));
  it("only an explicit SUHAIL_DEV_PAGES=1 opens them in production (E2E)", () => {
    expect(devPagesAllowed({ NODE_ENV: "production", SUHAIL_DEV_PAGES: "1" })).toBe(true);
    expect(devPagesAllowed({ NODE_ENV: "production", SUHAIL_DEV_PAGES: "true" })).toBe(false);
  });
});
