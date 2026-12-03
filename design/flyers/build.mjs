import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "assets");
const partners = join(here, "..", "..", "public", "partners");
const out = join(here, "out");

mkdirSync(out, { recursive: true });

// flyer.css carries the system, weebs-mart.css adds the third brand plate.
const sheets = ["flyer.css", "weebs-mart.css"]
  .filter((file) => existsSync(join(here, file)))
  .map((file) => readFileSync(join(here, file), "utf8"))
  .join("\n");

const mime = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
};

const roots = { assets, partners };
const cache = new Map();

function dataUri(dir, name) {
  // The chooser sheet points at renders that may not exist on the first pass.
  const file = join(roots[dir], name);
  if (!existsSync(file)) return `${dir}/${name}`;
  const key = `${dir}/${name}`;
  if (!cache.has(key)) {
    const ext = name.split(".").pop().toLowerCase();
    const base64 = readFileSync(file).toString("base64");
    cache.set(key, `data:${mime[ext]};base64,${base64}`);
  }
  return cache.get(key);
}

// View-only: shrink the fixed canvas to fit the browser window, so the whole
// piece can be seen while working. At the render size the scale is exactly 1,
// so render.sh screenshots stay pixel-identical.
const fitScript = `<script>
  (function () {
    function fit() {
      var stage = document.querySelector(".stage");
      if (!stage) return;
      var k = Math.min(
        1,
        window.innerWidth / stage.offsetWidth,
        window.innerHeight / stage.offsetHeight
      );
      stage.style.transformOrigin = "top center";
      stage.style.transform = k < 0.999 ? "scale(" + k + ")" : "";
    }
    fit();
    addEventListener("resize", fit);
  })();
</script>`;

const pages = readdirSync(here).filter((file) => file.endsWith(".html"));

for (const page of pages) {
  const html = readFileSync(join(here, page), "utf8")
    .replace("<!--STYLE-->", `<style>\n${sheets}\n</style>`)
    .replace(/(assets|partners)\/([A-Za-z0-9._-]+)/g, (_, dir, name) => dataUri(dir, name))
    .replace(/<\/body>/i, `${fitScript}\n</body>`);

  writeFileSync(join(out, page), html);
  console.log(`${page} -> out/${page} (${Math.round(html.length / 1024)} KB)`);
}
