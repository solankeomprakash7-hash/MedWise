#!/bin/sh
# One command: events → score and foley → 30 fps render → mix, −14 LUFS → poster and burned-in caption file.
set -e
LIB=${LIB:-/root/lemo-opuscar}
H=$(cd "$(dirname "$0")" && pwd)
node "$H/tools_events.cjs" "$H"
"$LIB/.venv/bin/python" "$H/sound.py"
mkdir -p "$H/out"
[ "$1" = "--mix-only" ] || (cd "$LIB" && node core/render/video.mjs "$H" --fps 30 --size 1080x1920 --workers 2 --out "$H/out/video30.mp4")
J=$(ffmpeg -hide_banner -i "$H/out/mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g() { echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i "$H/out/video30.mp4" -i "$H/out/mix.wav" -map 0:v -map 1:a \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 256k -movflags +faststart -shortest "$H/medwise-ecg-letter-by-letter.mp4"
ffmpeg -v error -y -ss 30.5 -i "$H/medwise-ecg-letter-by-letter.mp4" -frames:v 1 -q:v 2 "$H/poster.jpg"
node -e "
const s=require('fs').readFileSync('$H/film.js','utf8'); const m=s.match(/const CAPS = (\[[\s\S]*?\]\]);/)[1]; const C=eval(m);
const f=x=>{const ms=Math.round(x*1000),h=0,mi=Math.floor(ms/60000),se=Math.floor(ms/1000)%60,r=ms%1000;return '00:'+String(mi).padStart(2,'0')+':'+String(se).padStart(2,'0')+','+String(r).padStart(3,'0')};
require('fs').writeFileSync('$H/subtitles_en.srt', C.map((c,i)=>(i+1)+'\n'+f(c[0])+' --> '+f(c[1])+'\n'+c[2]+(c[3]?'\n'+c[3]:'')+'\n').join('\n'));"
echo "done: $H/medwise-ecg-letter-by-letter.mp4"
