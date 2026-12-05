// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { _reset, getLocation, probeLocation, requestLocation } from "@/lib/client/location";

type Geo = Pick<Geolocation, "getCurrentPosition">;
function setGeo(geo: Geo | undefined, perm?: PermissionState) {
  Object.defineProperty(navigator, "geolocation", { value: geo, configurable: true });
  Object.defineProperty(navigator, "permissions", {
    value: perm ? { query: vi.fn(async () => ({ state: perm })) } : undefined, configurable: true,
  });
}
const ok: Geo = { getCurrentPosition: (s) => s({ coords: { latitude: 21.42, longitude: 39.82 } } as GeolocationPosition) };
const denied: Geo = { getCurrentPosition: (_s, e) => e!({ code: 1 } as GeolocationPositionError) };
const fails: Geo = { getCurrentPosition: (_s, e) => e!({ code: 3 } as GeolocationPositionError) };

afterEach(() => { _reset(); localStorage.clear(); vi.restoreAllMocks(); });

describe("location (in memory only)", () => {
  it("granted → origin in memory, nothing written to storage or cookies", async () => {
    const set = vi.spyOn(Storage.prototype, "setItem");
    setGeo(ok);
    await requestLocation();
    expect(getLocation()).toEqual({ status: "granted", origin: { lat: 21.42, lng: 39.82 } });
    expect(set).not.toHaveBeenCalled();
    expect(document.cookie).toBe("");
  });
  it("refused → denied, no origin (the chosen city is the fallback)", async () => {
    setGeo(denied);
    await requestLocation();
    expect(getLocation()).toEqual({ status: "denied", origin: null });
  });
  it("timeout or no GPS → unavailable", async () => {
    setGeo(fails);
    await requestLocation();
    expect(getLocation().status).toBe("unavailable");
    setGeo(undefined);
    await requestLocation();
    expect(getLocation().status).toBe("unavailable");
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
