import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.join(here, "promo.html");
const outDir = path.join(here, "out");

const logoPath = path.join(here, "..", "..", "public", "partners", "weebs-mart.png");

let logoBytes;
try {
  logoBytes = await readFile(logoPath);
} catch {
  console.error(`Missing logo: ${logoPath}`);
  console.error("Add the weebs mart logo there, then rerun this script.");
  process.exit(1);
}

const logoSrc = `data:image/png;base64,${logoBytes.toString("base64")}`;

const sizes = [
  { suffix: "", width: 1080, height: 1080 },
  { suffix: "-story", width: 1080, height: 1920 },
  { suffix: "-print", width: 2480, height: 3508 },
];

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("Playwright is required: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const template = await readFile(templatePath, "utf8");
await mkdir(outDir, { recursive: true });
const tempDir = await mkdtemp(path.join(tmpdir(), "ov-promo-"));
const browser = await chromium.launch();

try {
  const html = template.replaceAll("{{LOGO_SRC}}", logoSrc);
  const htmlPath = path.join(tempDir, "promo.html");
  await writeFile(htmlPath, html);

  for (const size of sizes) {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: 1,
    });

    try {
      await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.screenshot({
        path: path.join(outDir, `promo${size.suffix}.png`),
        fullPage: false,
      });
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
  await rm(tempDir, { recursive: true, force: true });
}

console.log(`Generated promo flyers in ${outDir}`);
