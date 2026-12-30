import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { WORK_ITEMS } from "../src/content/work.js";
import { workDetailPath } from "../src/routes/paths.js";

const dist = "dist";
const routes = new Set([
  ...WORK_ITEMS.map(({ id }) => `/work/${id}`),
  ...WORK_ITEMS.map(({ id }) => workDetailPath(id)),
  workDetailPath("asan-insurance"),
  "/case-studies/bitpin-deposit",
  "/case-studies/bitpin-motion",
  workDetailPath("bitpin-motion"),
  "/case-studies/pindo-secure-purchase",
  "/case-studies/wallgold-bnpl",
  "/games/wander",
  "/games/mote",
  "/games/lana",
]);

for (const route of routes) {
  const directory = join(dist, route.slice(1));
  await mkdir(directory, { recursive: true });
  await copyFile(join(dist, "index.html"), join(directory, "index.html"));
}

await copyFile(join(dist, "index.html"), join(dist, "error.html"));
await copyFile(join(dist, "Ali-Yousefi-CV.pdf"), join(dist, "cv.pdf"));
