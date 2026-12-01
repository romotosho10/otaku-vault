#!/usr/bin/env bash
# Renders the Doomsday artwork to PNG with headless Chrome.
#   ./render.sh art     -> flyers, banner, ticket  (into public/flyers)
#   ./render.sh sheet   -> the chooser sheet       (into public/flyers/all-flyers.png)
set -euo pipefail
cd "$(dirname "$0")"

CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
OUT="$(pwd)/out"
DEST="$(cd ../.. && pwd)/public/flyers"
mkdir -p "$DEST"

render() {
  local name=$1 w=$2 h=$3 dest=$4
  local win
  win=$(cygpath -w "$dest/$name.png")
  "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
    --force-device-scale-factor=1 --virtual-time-budget=9000 \
    --window-size="$w,$h" --user-data-dir="$TEMP/flyer-chrome" \
    --screenshot="$win" "file://$(cygpath -m "$OUT/$name.html")" >/dev/null 2>&1
  echo "  $name.png  ${w}x${h}"
}

case "${1:-art}" in
  art)
    node build.mjs
    echo "rendering:"
    render flyer-01-marquee 1080 1350 "$DEST"
    render flyer-02-boarding-pass 1080 1350 "$DEST"
    render flyer-03-editorial 1080 1350 "$DEST"
    render flyer-04-poster 1080 1350 "$DEST"
    render banner 1600 700 "$DEST"
    render ticket 1600 760 "$DEST"
    # feed the renders back into the chooser sheet
    cp "$DEST/flyer-01-marquee.png" assets/sheet-1.png
    cp "$DEST/flyer-02-boarding-pass.png" assets/sheet-2.png
    cp "$DEST/flyer-03-editorial.png" assets/sheet-3.png
    cp "$DEST/flyer-04-poster.png" assets/sheet-4.png
    cp "$DEST/banner.png" assets/sheet-banner.png
    cp "$DEST/ticket.png" assets/sheet-ticket.png
    ;;
  sheet)
    node build.mjs
    render contact-sheet 1240 2900 "$DEST"
    mv "$DEST/contact-sheet.png" "$DEST/all-flyers.png"
    ;;
  *)
    echo "usage: ./render.sh [art|sheet]" >&2
    exit 1
    ;;
esac
