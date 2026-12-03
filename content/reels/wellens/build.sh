#!/bin/sh
# Regenerates compositions/*.html from src/*.html, inlining src/shared.css (each scene needs its own @font-face).
cd "$(dirname "$0")"
for f in src/*.html; do
  python3 -c "import sys;s=open(sys.argv[1]).read();c=open('src/shared.css').read();open(sys.argv[2],'w').write(s.replace('/*SHARED*/',c))" "$f" "compositions/$(basename "$f")"
done
