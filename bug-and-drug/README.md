# MedWise Bug & Drug

A phone-first learning game on organisms, antibiotics, resistance and stewardship.
**Pick the narrowest drug that works, for the shortest time that works.**

This folder is self-contained. It has its own packages and doesn't touch the rest of the MedWise site.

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

5. Open http://localhost:5173 in Chrome. To see it at phone size, press F12, click the phone
   icon, and pick a phone about 390 × 844.

## How to see it (what to tap)

- **Launch:** a petri dish blooms and the colonies fly onto the map. Tap to skip.
- **Map:** tap any antibiotic at the bottom to fire its wave. Covered bugs glow; resistant ones raise a
  shield and name the mechanism. "Compare" fires two drugs at once. In "Guess first" you tap the bugs you
  think a drug covers, then fire it to be scored.
- **Cards:** tap a card to open it, tilt your phone (or move the mouse) for the holographic sheen,
  and tap it to flip. "Drill" runs ten quick "does it cover it?" pairs, spaced by memory.
- **Missions:** the daily case (under 2 minutes) keeps your colony-flame streak alive. "Take the case"
  runs a full mission: triage, choose drugs, fast-forward 48 hours, read the culture, decide, pick a
  duration, then watch the Stewardship Score roll in. "Share" makes an Instagram-sized image.
  Pull the list down to swap the case of the shift.
- **Hospital:** your prescribing changes resistance in Casualty, Ward and ICU. Red auras grow where
  resistance rises. Every 3 missions a new weekly antibiogram arrives.
- **Theatre:** five short animations of how drugs kill and how bugs fight back. Drag the bar to
  scrub through time. Cards link here through "Watch how".
- **Settings (gear, top right):** light or dark theme, reduced motion, low-power mode, sound and haptics.

## Review Mode (for the clinical lead)

Open Settings and tap the version number 7 times. Review Mode lists every fact in `src/data` that still
has `"reviewed": false` or a `TODO_VERIFY` mark. Once you've checked a fact, change it to
`"reviewed": true` in its file.

## Where things live

- Colours and fonts: `src/design/tokens.ts` and `src/styles/index.css`
- Every animation number: `src/design/motion.ts`
- All the facts you can edit: `src/data/*.json` (bugs, drugs, cases, daily cases, hospital model, theatre captions)
- How the Stewardship Score is worked out: `src/missions/model.ts`

## Put it online with Vercel

1. Push this repository to GitHub (it's already there).
2. Go to vercel.com, sign in with GitHub, and click **Add New → Project**.
3. Pick the MedWise repository and click **Import**.
4. Next to **Root Directory**, click **Edit** and choose `bug-and-drug`.
5. Vercel picks Vite on its own: build command `npm run build`, output folder `dist`. Click **Deploy**.
6. When it finishes, open the link on your phone and use "Add to Home Screen" to install it.

Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy.
