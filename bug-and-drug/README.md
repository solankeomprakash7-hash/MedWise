# MedWise Bug & Drug

A phone-first learning game on organisms, antibiotics, resistance and stewardship.
**Pick the narrowest drug that works, for the shortest time that works.**

This folder is self-contained: it has its own packages and doesn't touch the rest of the MedWise site.

## Run it on your computer

1. Install Node.js (version 20 or newer) from nodejs.org, if you haven't already.
2. Open a terminal in this `bug-and-drug` folder.
3. The first time only, install the packages:

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open the address it prints (http://localhost:5173) in Chrome. To see it phone-sized,
   press F12, then the phone icon, and pick a phone about 390 × 844.

## Where things live

| What | File |
|---|---|
| Colours and fonts | `src/design/tokens.ts` (and `src/styles/index.css`) |
| Every animation number | `src/design/motion.ts` |
| Content you can edit | `src/data/*.json` |
| Launch animation | `src/launch/PetriLaunch.tsx` |

## Review Mode

Settings (the gear, top right) → tap the version number 7 times. It lists every fact in
`src/data` that still has `"reviewed": false`. Once you've checked one, change it to
`"reviewed": true` in that file.
