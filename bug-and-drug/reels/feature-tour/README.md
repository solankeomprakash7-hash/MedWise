# Feature-tour reel, "Every antibiotic question. One app." (32 s, 1080x1920, loops)
Drawn in code. `img/` holds real screens of the app (captured 24 Dec 2026), `d.js` the 96 x 71 coverage ratings, `index.html` draws any moment, `sound.py` makes the original music (needs what `../48-hours/README.md` lists).

    node render.cjs frames 0 3840 shots
    python blur.py shots frames
    python sound.py mix.wav
    ffmpeg -framerate 30 -i frames/%04d.jpg -i mix.wav -af volume=-1.6dB -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -c:a aac -b:a 256k -t 32 reel.mp4

`sound-suspense.py` is the darker alternative score (same length and cues; mix it at volume=-1dB).

`sound-voxel.py` is the upbeat version (mix at volume=-1.2dB). Music: "Voxel Revolution" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0, slowed slightly and edited. The song file is not in the repo. Every post that uses it must carry the credit.
