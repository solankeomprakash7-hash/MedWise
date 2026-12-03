# Getting visuals from this repo

## 1. Heart model and live ECG from the lab

The lab (`public/ecg-lab.html`) draws an animated heart model and a live lead II for each pattern. Record it rather than redrawing it.

```bash
npm run dev   # serves on http://localhost:3000
```

Record a pattern as a clip (run with `node`, output goes to the reel's `assets/`):

```js
// record-lab.cjs  usage: node record-lab.cjs longqt 12 content/reels/<slug>/assets
const { chromium } = require('playwright');
const [,, pattern = 'normal', secs = '10', out = '.'] = process.argv;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1,
    recordVideo: { dir: out, size: { width: 1080, height: 1920 } } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:3000/ecg-lab.html?embed=1#${pattern}`);
  await page.waitForTimeout(+secs * 1000);
  await ctx.close(); await browser.close();
})();
```

Then crop to the heart or the monitor with ffmpeg (`-vf crop=w:h:x:y`) and place it in HyperFrames as a muted `<video>`. Anything from the lab is a **teaching model**: tag it.

Pattern ids: `normal longqt hypok hyperk vt af af_rvr svt chb brugada wellens dewinter stemi_ant stemi_inf pe pericarditis lvh hypothermia lead_rev`. Wave views: `#wave-P #wave-Q #wave-R #wave-S #wave-T #wave-U`. The 18 lab cases (casualty, ward, ICU stories with vitals) are a ready source of hooks: see `C.CASES` in the lab file (ids `c1`-`c18`).

## 2. Real 12-lead ECGs

- Images: `public/ecg/real/*.webp` (PTB-XL, Chapman-Shaoxing, LUDB, MIMIC-IV-ECG; CC BY 4.0).
- Keys and diagnoses: `src/ecg/data/realEcgs.json`. Use only records with `draft: false`.
- Show the dataset credit on screen, small, while the ECG is visible.
- Good use: the "now look at a real one" beat right before the takeaway, with calipers or a band on the key finding.

## 3. Brand

- `public/brand/logo-mark.png`, `logo-word.png`, `logo-full.png`.
- Never put `founder.webp` in a reel without the user asking.

## 4. Drawn assets

Draw in SVG inside HyperFrames only what has no source: channels, ions, the metaphor objects, the comparison strips. Draw ECG strips from a sampled waveform (export from the lab or write a small function), never by hand-wobbling a path.
