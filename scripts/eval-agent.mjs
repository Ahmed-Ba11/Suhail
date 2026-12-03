// Live Suhail evals against the real Gemini — manual only, they spend free-tier quota.
import { spawnSync } from "node:child_process";
const r = spawnSync(process.execPath, ["--env-file=.env.local", "node_modules/vitest/vitest.mjs", "run", "tests/evals"], {
  stdio: "inherit",
  env: { ...process.env, SUHAIL_LIVE_EVALS: "1" },
});
process.exit(r.status ?? 1);
