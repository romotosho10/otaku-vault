import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.join(here, "template.html");
const outDir = path.join(here, "out");
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const dateLabel = "Friday, December 18, 2026";
const startDays = 13;
const endDays = 0;

const sizes = [
  { suffix: "", width: 1080, height: 1080 },
  { suffix: "-story", width: 1080, height: 1920 },
  { suffix: "-print", width: 2480, height: 3508 },
];

const template = await readFile(templatePath, "utf8");
await mkdir(outDir, { recursive: true });
const tempDir = await mkdtemp(path.join(process.env.TEMP || "C:/Temp", "ov-flyers-"));

try {
  for (let days = startDays; days >= endDays; days -= 1) {
    const padded = String(days).padStart(2, "0");
    const label = days === 0 ? "Movie day" : `Day${days === 1 ? "" : "s"} to movie day`;
    const headline = days === 0 ? "The countdown ends" : "The countdown continues";

    const html = template
      .replaceAll("{{DAYS_PADDED}}", padded)
      .replaceAll("{{LABEL}}", label.toUpperCase())
      .replaceAll("{{HEADLINE}}", headline)
      .replaceAll("{{DATE}}", dateLabel)
      .replaceAll("{{LOGO_SRC}}", "");

    const htmlPath = path.join(tempDir, `flyer-day-${padded}.html`);
    await writeFile(htmlPath, html);
    const fileUrl = pathToFileURL(htmlPath).href;

    for (const size of sizes) {
      const outPath = path.join(outDir, `flyer-day-${padded}${size.suffix}.png`);
      execFileSync(
        chrome,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-sandbox",
          "--hide-scrollbars",
          "--force-device-scale-factor=1",
          `--virtual-time-budget=9000`,
          `--window-size=${size.width},${size.height}`,
          `--screenshot=${outPath}`,
          fileUrl,
        ],
        { stdio: "ignore" },
      );
      console.log(`flyer-day-${padded}${size.suffix}.png  ${size.width}x${size.height}`);
    }
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

console.log(`Generated daily flyers in ${outDir}`);
