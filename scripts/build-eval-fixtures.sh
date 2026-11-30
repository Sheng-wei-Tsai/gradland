#!/bin/sh
# Rebuild the resume-analyser eval PDFs from their HTML sources.
# Needs Google Chrome (or set CHROME=/path/to/chrome). Run from the repo root.
set -eu
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
SRC=evals/resume-analyser/fixtures/src
OUT=evals/resume-analyser/fixtures
for f in "$SRC"/*.html; do
  name=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --print-to-pdf="$OUT/$name.pdf" "file://$PWD/$f" >/dev/null 2>&1
  echo "built $OUT/$name.pdf"
done
