// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { _reset, getLocation, needsStartPick, probeLocation, requestLocation, resetStartForCity, setStartHood } from "@/lib/client/location";

type Geo = Pick<Geolocation, "getCurrentPosition">;
function setGeo(geo: Geo | undefined, perm?: PermissionState) {
  Object.defineProperty(navigator, "geolocation", { value: geo, configurable: true });
  Object.defineProperty(navigator, "permissions", {
    value: perm ? { query: vi.fn(async () => ({ state: perm })) } : undefined, configurable: true,
  });
}
const ok: Geo = { getCurrentPosition: (s) => s({ coords: { latitude: 21.42, longitude: 39.82, accuracy: 35.4 } } as GeolocationPosition) };
const noFix: Geo = { getCurrentPosition: (_s, e) => e!({ code: 2 } as GeolocationPositionError) };
const denied: Geo = { getCurrentPosition: (_s, e) => e!({ code: 1 } as GeolocationPositionError) };
const fails: Geo = { getCurrentPosition: (_s, e) => e!({ code: 3 } as GeolocationPositionError) };

afterEach(() => { _reset(); localStorage.clear(); vi.restoreAllMocks(); });

describe("location (in memory only)", () => {
  it("granted → origin in memory, nothing written to storage or cookies", async () => {
    const set = vi.spyOn(Storage.prototype, "setItem");
    setGeo(ok);
    await requestLocation();
    expect(getLocation()).toEqual({ status: "granted", origin: { lat: 21.42, lng: 39.82 }, source: "gps", label: null, accuracyM: 35 });
    expect(set).not.toHaveBeenCalled();
    expect(document.cookie).toBe("");
  });
  it("refused → denied, no origin (the chosen city is the fallback)", async () => {
    setGeo(denied);
    await requestLocation();
    expect(getLocation()).toMatchObject({ status: "denied", origin: null, source: null });
  });
  it("each failure keeps its own kind (§5.2): timeout, no fix, no API, insecure page", async () => {
    setGeo(fails);
    await requestLocation();
    expect(getLocation().status).toBe("timeout");
    setGeo(noFix);
    await requestLocation();
    expect(getLocation().status).toBe("unavailable");
    setGeo(undefined);
    await requestLocation();
    expect(getLocation().status).toBe("unsupported");
    for (const k of ["denied", "timeout", "unavailable", "insecure", "unsupported"] as const) expect(needsStartPick(k)).toBe(true);
    expect(needsStartPick("granted")).toBe(false);
  });
  it("plain http on a LAN address: never calls the API, reports insecure", async () => {
    const spy = vi.fn(ok.getCurrentPosition);
    setGeo({ getCurrentPosition: spy });
    const was = window.isSecureContext;
    Object.defineProperty(window, "isSecureContext", { value: false, configurable: true });
    try {
      await requestLocation();
      expect(spy).not.toHaveBeenCalled();
      expect(getLocation().status).toBe("insecure");
    } finally { Object.defineProperty(window, "isSecureContext", { value: was, configurable: true }); }
  });
  it("a neighbourhood pick is the start point; a later GPS failure does not erase it; a new city does", async () => {
    setStartHood("العليا", { lat: 24.69, lng: 46.68 });
    expect(getLocation()).toMatchObject({ status: "manual", source: "hood", label: "العليا", origin: { lat: 24.69, lng: 46.68 } });
    setGeo(denied);
    const r = await requestLocation();
    expect(r.status).toBe("denied");
    expect(getLocation()).toMatchObject({ source: "hood", label: "العليا" });
    resetStartForCity();
    expect(getLocation()).toMatchObject({ status: "idle", origin: null, label: null });
  });
  it("a neighbourhood we cannot place: label only, no origin (no «منك»)", () => {
    setStartHood("الشاطئ", null);
    expect(getLocation()).toMatchObject({ label: "الشاطئ", origin: null });
  });
  it("probe reads the position silently only when permission was already granted (never prompts)", async () => {
    const spy = vi.fn(ok.getCurrentPosition);
    setGeo({ getCurrentPosition: spy }, "prompt");
    await probeLocation();
    expect(spy).not.toHaveBeenCalled();
    expect(getLocation().status).toBe("idle");
    setGeo({ getCurrentPosition: spy }, "granted");
    await probeLocation();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(getLocation().status).toBe("granted");
  });
});
