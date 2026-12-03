// Copies data/images → public/places so curated photos are served same-origin (glass backdrops need same-origin pixels).
import { cpSync, rmSync } from "node:fs";
rmSync("public/places", { recursive: true, force: true });
cpSync("data/images", "public/places", { recursive: true });
console.log("synced data/images → public/places");
