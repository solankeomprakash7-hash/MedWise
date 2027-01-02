#!/bin/sh
# Starts the Open-Higgsfield studio (TechBeme, MIT) on this machine only: http://127.0.0.1:3111
# The Google key is added to requests by the cloud environment; the value below is a stand-in.
set -e
PATCH="$(cd "$(dirname "$0")" && pwd)/studio-local-references.patch"  # hands our pictures to Google as files, not through an outside image host
DIR="${STUDIO_DIR:-$HOME/open-higgsfield-studio}"
REV=4444c7fcd9e7e8df2a2261be148813ee90313cab
if [ ! -d "$DIR/node_modules" ]; then
  [ -d "$DIR/.git" ] || git clone -q https://github.com/TechBeme/open-higgsfield "$DIR"
  git -C "$DIR" checkout -q "$REV"
  (cd "$DIR" && npm ci --no-audit --no-fund)
fi
cd "$DIR"
git apply --reverse --check "$PATCH" 2>/dev/null || git apply "$PATCH"
export FILM_LOCAL_REFERENCES=true NEXT_TELEMETRY_DISABLED=1 NODE_USE_ENV_PROXY=1 GEMINI_API_KEY="${GEMINI_API_KEY:-placeholder}"
export OPEN_HIGGSFIELD_STORAGE_DIR="${OPEN_HIGGSFIELD_STORAGE_DIR:-$DIR/media}"
mkdir -p "$OPEN_HIGGSFIELD_STORAGE_DIR"
exec npm run dev -- --port 3111
