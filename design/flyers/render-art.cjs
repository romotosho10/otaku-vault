// One-off renderer: screenshots the built artwork with the Chrome already on
// this machine, through puppeteer-core installed in %TEMP%\shotter.
const path = require("node:path");
const fs = require("node:fs");

const here = __dirname;
const out = path.join(here, "out");
const dest = path.join(here, "..", "..", "public", "flyers");
const shotter = path.join(process.env.TEMP, "shotter");
const puppeteer = require(path.join(shotter, "node_modules", "puppeteer-core"));

const chrome =
  process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const jobs = [
  { name: "flyer-01-marquee", width: 1080, height: 1350 },
  { name: "flyer-02-boarding-pass", width: 1080, height: 1350 },
  { name: "flyer-03-editorial", width: 1080, height: 1350 },
  { name: "flyer-04-poster", width: 1080, height: 1350 },
  { name: "banner", width: 1600, height: 700 },
  { name: "ticket", width: 1600, height: 760 },
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  });

  try {
    for (const job of jobs) {
      const page = await browser.newPage();
      await page.setViewport({ width: job.width, height: job.height, deviceScaleFactor: 1 });
      await page.goto(`file:///${path.join(out, `${job.name}.html`).replace(/\\/g, "/")}`, {
        waitUntil: "load",
        timeout: 60_000,
      });
      await page.evaluateHandle("document.fonts.ready");
      await new Promise((resolve) => setTimeout(resolve, 900));
      const target = path.join(dest, job.name === "contact-sheet" ? "all-flyers.png" : `${job.name}.png`);
      await page.screenshot({ path: target, type: "png" });
      console.log(`${job.name} -> ${path.relative(here, target)} (${job.width}x${job.height})`);
      await page.close();
    }
  } finally {
    await browser.close();
  }

  // Feed the renders back into the chooser sheet.
  const pairs = [
    ["flyer-01-marquee.png", "sheet-1.png"],
    ["flyer-02-boarding-pass.png", "sheet-2.png"],
    ["flyer-03-editorial.png", "sheet-3.png"],
    ["flyer-04-poster.png", "sheet-4.png"],
    ["banner.png", "sheet-banner.png"],
    ["ticket.png", "sheet-ticket.png"],
  ];
  for (const [from, to] of pairs) {
    const src = path.join(dest, from);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(here, "assets", to));
  }
  console.log("sheet copies refreshed");

  // The chooser sheet embeds those copies, so rebuild and shoot it last.
  require("node:child_process").execFileSync(process.execPath, [path.join(here, "build.mjs")], {
    cwd: here,
    stdio: "ignore",
  });

  const browser2 = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  });
  try {
    const page = await browser2.newPage();
    await page.setViewport({ width: 1240, height: 2900, deviceScaleFactor: 1 });
    await page.goto(`file:///${path.join(out, "contact-sheet.html").replace(/\\/g, "/")}`, {
      waitUntil: "load",
      timeout: 60_000,
    });
    await page.evaluateHandle("document.fonts.ready");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const target = path.join(dest, "all-flyers.png");
    await page.screenshot({ path: target, type: "png" });
    console.log("contact-sheet -> public/flyers/all-flyers.png (1240x2900)");
  } finally {
    await browser2.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
