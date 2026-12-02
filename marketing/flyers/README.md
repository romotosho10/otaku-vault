# Daily flyers (off-site)

These are manually distributed marketing assets. They are **not** imported by the website and are **not** under `public/`.

## Generate

```bash
node marketing/flyers/render-daily.mjs
```

This writes to `marketing/flyers/out/`:

- `flyer-day-16.png` … `flyer-day-00.png` — 1080×1080
- `flyer-day-16-story.png` … — 1080×1920
- `flyer-day-16-print.png` … — 2480×3508

`startDays` and `endDays` are at the top of the script. The default is 16 → 0 (17 flyers, 2–18 December inclusive).

The script reads the weebs mart logo from `public/partners/weebs-mart.png`. Place the logo there before generating.

If Playwright is not installed:

```bash
npm i -D playwright
npx playwright install chromium
```

## Guardrail

Before committing, confirm no website file references the flyers:

```bash
rg -n "flyer-day|marketing/flyers" app components lib public
```

Expected: no matches.
