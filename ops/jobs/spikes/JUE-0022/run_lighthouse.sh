#!/bin/bash
# JUE-0022: Lighthouse mobile (default config: simulated mobile, slow 4G), 3 runs per URL, JSON reports.
# Needs: `yarn build` done, `npx serve@14 -l 4173 out` running, `npm i lighthouse@13` somewhere on PATH,
# Chromium at $CHROME_PATH. Usage: run_lighthouse.sh <reports_dir>; then summarize_lighthouse.py <reports_dir>.
OUT_DIR=${1:?reports dir}
mkdir -p "$OUT_DIR"
for p in / /juegos/ /juegos/abeja-deletreadora/ /juegos/crucigramas/ /juegos/lluvia-de-palabras/ /en/games/spelling-bee/; do
  name=$(echo "$p" | tr '/' '_')
  for i in 1 2 3; do
    CHROME_PATH=${CHROME_PATH:-/usr/bin/chromium} lighthouse "http://localhost:4173$p" \
      --quiet --output=json --output-path="$OUT_DIR/${name}_$i.json" \
      --chrome-flags="--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage" >/dev/null 2>&1 || echo "fail $p $i"
  done
done
