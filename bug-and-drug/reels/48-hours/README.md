# "48 hours" reel (32 s, 1080x1920, loops)
Drawn in code: `index.html` draws any moment, `render.cjs` saves frames, `sound.py` makes the original music and effects. `d.js` holds the drug names and coverage ratings from `data/`.

`sound.py` needs `fluidsynth`, the MIT-licensed FluidR3 GM soundfont (`apt install fluidsynth fluid-soundfont-gm`) and Python `mido numpy scipy`.

    node render.cjs frames 0 960 out
    python sound.py mix.wav
    ffmpeg -framerate 30 -i out/%04d.jpg -i mix.wav -af volume=-1.8dB -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -c:a aac -b:a 256k -shortest reel.mp4

Structure inspired by a reel by Tohid Golkar; no artwork, footage or music from it is used.
