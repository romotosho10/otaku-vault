import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "assets");
const out = join(here, "out");

mkdirSync(out, { recursive: true });

const css = readFileSync(join(here, "flyer.css"), "utf8");
const mime = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
};
const cache = new Map();

function dataUri(name) {
  // The chooser sheet points at renders that may not exist on the first pass.
  if (!existsSync(join(assets, name))) return `assets/${name}`;
  if (!cache.has(name)) {
    const ext = name.split(".").pop().toLowerCase();
    const base64 = readFileSync(join(assets, name)).toString("base64");
    cache.set(name, `data:${mime[ext]};base64,${base64}`);
  }
  return cache.get(name);
}

const pages = readdirSync(here).filter((file) => file.endsWith(".html"));

for (const page of pages) {
  const html = readFileSync(join(here, page), "utf8")
    .replace("<!--STYLE-->", `<style>\n${css}\n</style>`)
    .replace(/assets\/([A-Za-z0-9._-]+)/g, (_, name) => dataUri(name));

  writeFileSync(join(out, page), html);
  console.log(`${page} -> out/${page} (${Math.round(html.length / 1024)} KB)`);
}
