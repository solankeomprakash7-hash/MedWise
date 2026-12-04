#!/bin/bash
# Renders the reel in 120-frame chunks (a fresh browser each, which keeps software WebGL fast) and joins them.
# Usage: ./render-all.sh out/name.mp4   (needs the page served: python3 -m http.server 8123 --bind 127.0.0.1)
# FAST=1 ./render-all.sh ... draws at 720x1280 and upscales to 1080x1920 (about twice as fast).
set -e
out=${1:-out/medwise-ecg-reel_no-audio.mp4}; dir=$(mktemp -d); : > $dir/list.txt
for ((a=0; a<1434; a+=120)); do b=$((a+120 > 1434 ? 1434 : a+120))
  node render.cjs $dir/c_$a.mp4 "" $a $b > /dev/null; echo "file '$dir/c_$a.mp4'" >> $dir/list.txt; echo "frames $a-$b done"; done
ffmpeg -v error -y -f concat -safe 0 -i $dir/list.txt -c copy "$out"; rm -rf $dir; echo "wrote $out"
