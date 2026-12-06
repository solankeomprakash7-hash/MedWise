#!/bin/sh
# One command: timeline -> footage frames + voice -> picture -> score and mix -> master -> subtitles.
# Needs the Lemo-Opuscar library (core + music tiers) and ffmpeg 7+; raw/take.mp4, raw/audio.wav and
# raw/transcript.json are the user's recording and its word timings (not in git).
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
PY="$LIB/.venv/bin/python"
cd "$HERE"
python3 tools/timeline.py
"$PY" tools/prep.py
"$PY" "$LIB/core/audio/sampler.py" --need audio/mix.py
"$PY" audio/mix.py
cd "$LIB"
node core/render/readcheck.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 7
python3 -c "import json;t=json.load(open('$HERE/timeline.json'));json.dump([{'t0':c['t0'],'t1':c['t1'],'text':c['text']} for c in t['cues']],open('$HERE/out/cues.json','w'))"
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 57.5 --size 1080x1920 --q nosub=1 --out "$HERE/out" && cp "$HERE/out/t_57.5.jpg" "$HERE/poster.jpg"
cd "$HERE"
ffmpeg -v error -y -i out/master.mp4 -c:v libx264 -preset slow -crf 22 -tune grain -pix_fmt yuv420p -c:a copy -movflags +faststart wellens-newsreel.mp4
ffmpeg -v error -y -i out/master.mp4 -vf scale=540:960 -c:v libx264 -crf 28 -c:a aac -b:a 128k -movflags +faststart wellens-newsreel-draft.mp4
