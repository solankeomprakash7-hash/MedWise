# "How to use Bug & Drug" reel (32 s, 1080×1920)

Three doubts, each asked, tapped and answered on real screens of the live site, captured signed out (31 Dec 2026).

- `index.html` draws it (`render(t)`), `render.cjs` takes the pictures, `blur.py` merges them, `sound.py` makes the audio.
- Render 3840 pictures (`node render.cjs frames 0 3840 out4`), then `python blur.py out4 out1`, then encode `out1/%04d.jpg` at 30 fps with the audio at volume=-1.6dB.
- Music: "Voxel Revolution" by Kevin MacLeod (incompetech.com), CC BY 4.0, edited. Every post must carry this credit. The song file is not in the repo.
