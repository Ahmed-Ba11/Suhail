import { describe, expect, it } from "vitest";
import { ToolLedger } from "@/lib/agent/ledger";
import { runTool } from "@/lib/agent/tools";
import { dataset } from "@/lib/data/places";
import { eventStatus } from "@/lib/data/transform";
import { fakeDeps } from "./fake-deps";
import { directionsUrl } from "@/lib/view/facts";

describe("agent tools (read-only, deterministic)", () => {
  it("get_events never returns ended events", async () => {
    const today = "2027-01-10"; // after several events end
    const ledger = new ToolLedger();
    for (const city of ["jeddah", "riyadh", "makkah"] as const) {
      const evs = (await runTool("get_events", { city }, ledger, fakeDeps(today))) as { id: string; status: string }[];
      expect(evs.every((e) => e.status !== "ended")).toBe(true);
    }
    const endedIds = dataset().places.filter((p) => p.event && eventStatus(p.event, today) === "ended").map((p) => p.id);
    expect(endedIds.length).toBeGreaterThan(0);
    endedIds.forEach((id) => expect(ledger.placeIds.has(id)).toBe(false));
  });

  it("get_place_links registers only safe links and formats tel:", async () => {
    const ledger = new ToolLedger();
    const links = (await runTool("get_place_links", { id: "jeddah_kuuru_01" }, ledger, fakeDeps())) as Record<string, string | null>;
    expect(links.booking).toMatch(/^https:/);
    expect(links.call).toBe("tel:0120000000");
    expect(ledger.urls.has(links.booking!)).toBe(true);
  });

  it("get_place_links directions is the same Google directions link as «دلّني» in the app", async () => {
    const ledger = new ToolLedger();
    const p = dataset().places.find((x) => x.googlePlaceId)!;
    const links = (await runTool("get_place_links", { id: p.id }, ledger, fakeDeps())) as Record<string, string | null>;
    expect(links.directions).toBe(directionsUrl({ name: p.nameAr, gpid: p.googlePlaceId, fallback: p.navigationUrl }));
    expect(links.directions).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&.*destination_place_id=/);
    expect(ledger.urls.has(links.directions!)).toBe(true);
  });

  it("uncertain cost is reported as text, never a number", async () => {
    const p = dataset().places.find((x) => x.spend.mode === "uncertain")!;
    const r = (await runTool("get_place", { id: p.id }, new ToolLedger(), fakeDeps())) as { cost: string };
    expect(r.cost).toBe("التكلفة غير مؤكدة");
  });

  it("conflicting event dates are not exposed", async () => {
    const r = (await runTool("get_place", { id: "jeddah_event_magic" }, new ToolLedger(), fakeDeps())) as { event: { status: string; start: string | null } };
    expect(r.event).toMatchObject({ status: "unconfirmed", start: null });
  });

  it("similar_places marks candidates as not approved", async () => {
    const r = (await runTool("similar_places", { id: "jeddah_kuuru_01" }, new ToolLedger(), fakeDeps())) as { status: string }[];
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.status === "candidate_not_approved")).toBe(true);
  });

  it("unknown place and bad args are handled", async () => {
    expect(await runTool("get_place", { id: "nope" }, new ToolLedger(), fakeDeps())).toEqual({ error: "not_found" });
    await expect(runTool("search_places", { city: "dammam" }, new ToolLedger(), fakeDeps())).rejects.toThrow();
  });

  it("describe_place returns the live Grounding Lite summary with Google attribution", async () => {
    const ledger = new ToolLedger();
    const deps = { ...fakeDeps(), describe: async (q: string) => ({ text: `ملخص حي عن ${q}`, attributions: [{ title: "Kuuru", uri: "https://maps.google.com/?cid=9" }] }) };
    const r = (await runTool("describe_place", { id: "jeddah_kuuru_01" }, ledger, deps)) as { summary: string; source: string };
    expect(r.summary).toContain("كورو");
    expect(r.source).toBe("Google Maps");
    expect(ledger.googleUsed).toBe(true);
    expect([...ledger.googleUris]).toContain("https://maps.google.com/?cid=9");
  });

  it("describe_place says so when no live summary is available", async () => {
    const r = (await runTool("describe_place", { id: "jeddah_kuuru_01" }, new ToolLedger(), fakeDeps())) as { summary: string | null };
    expect(r.summary).toBeNull();
  });
});
