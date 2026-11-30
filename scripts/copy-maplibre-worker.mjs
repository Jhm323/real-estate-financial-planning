// MapLibre loads its tile worker from a URL next to its own script, which a
// bundler moves. We serve the worker from /public instead (see ListingsMap), and
// copy it on install so it always matches the installed maplibre-gl version.
import fs from "node:fs";
import path from "node:path";

const source = path.join("node_modules", "maplibre-gl", "dist", "maplibre-gl-worker.mjs");
const target = path.join("public", "vendor", "maplibre-gl-worker.mjs");

if (!fs.existsSync(source)) {
  console.error(`copy-maplibre-worker: ${source} not found. Is maplibre-gl installed?`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.copyFileSync(source, target);
