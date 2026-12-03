import "server-only";
import type { ToolDeps } from "../agent/tools";
import { describePlace } from "../google/grounding-lite";
import { getLivePlace, PAGE_MASK } from "../google/places";
import { buildFeed } from "./feed";
import { riyadhToday } from "./time";
import { limiters } from "./rate-limit";
import type { LatLng } from "../reco/geo";

export const agentDeps = (origin: LatLng | null): ToolDeps => ({
  feed: (i) => buildFeed({ ...i, origin: i.sort === "nearest" || origin ? origin : null }),
  live: (gid) => getLivePlace(gid, PAGE_MASK),
  // Grounding Lite has a project-wide daily quota (~1000): cap our own use below it.
  describe: (q) => (limiters.groundingGlobal.check("project").ok ? describePlace(q) : Promise.resolve(null)),
  todayIso: () => riyadhToday(),
});
