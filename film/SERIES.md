# Ward 2050: the film series

**One line.** Every episode opens in a hospital in 2050 where nothing works any more, then goes back to the small, ordinary moment today where it could have gone differently.

**Why this shape.** A warning about the future is easy to scroll past. A future that began at the chemist's counter you visited last week is not. Each film ends on that moment, still open, so the viewer leaves with something to do.

- **Format:** 6 episodes, about 65 seconds each, upright for Reels. Spoken line plus on-screen text, so it works without sound.
- **Who we follow:** Dr. Meera and Dr. Kabir from the carousels. Meera is 26 in 2027 and 49 in 2050.
- **Look:** 2050 is cold blue-violet and nearly empty. Today is warm and crowded. Bacteria are filmed like wildlife, never as cartoons.

## The six episodes

| # | Title | The moment today | The fact on screen | Where the app appears |
|---|---|---|---|---|
| 1 | **Mr. X** | A man with a sore throat buys half a strip at the chemist | An antibiotic was handed over in 37% of visits (221 of 599) by actors with TB symptoms, in Delhi, Mumbai and Patna [1]; Fleming's 1945 warning [2] | Violet light on Meera's face as she reads; end card |
| 2 | **Just to be safe** | A viral fever, and an antibiotic drip "to be safe" | Dengue is a virus; an antibiotic does nothing to it | Meera checks what the drug covers |
| 3 | **Bed 7** | A culture that was never sent before the first dose | Meropenem worked on 26.3% of ICU *Klebsiella* samples in ICMR's 2025 network report [3] | The culture report beside the bug's page |
| 4 | **Three days old** | A labour room, and hands that were not washed | 54% of *Klebsiella* from sick newborns in three Delhi hospitals were multidrug-resistant, 2011–14 [4] | End card only |
| 5 | **Routine** | An operation everyone calls routine, and antibiotics continued for days after it | Forecast: 1.91 million deaths a year caused by resistance in 2050, up from 1.14 million in 2021 [5] | The surgery page on the theatre desk |
| 6 | **The other 2050** | The same ward, full of people going home | Better care and access to the right antibiotics could avert 92 million deaths between 2025 and 2050 [5] | The reveal: Meera has been teaching from it all along |

Episodes 1 to 5 show the app for a few seconds and never explain it. Episode 6 is the launch.

**Release:** one a week. Episode 6 on launch day, with a carousel the day after each film.

## Rules for every script

1. Every number is on screen with its source and year. Forecasts are called forecasts.
2. Stories are labelled "Dramatised". Nobody is presented as a real patient.
3. Never say "always finish the course". Many courses are now shorter. Say: only when prescribed, exactly as prescribed.
4. No doses, no brand names, no drug recommended for a symptom. The app is for learning, not for treating yourself, and the public will see these films.
5. No blame on pharmacists or patients. The villain is the habit.
6. Fleming is quoted, never recreated with AI. Sick babies are never shown in distress.
7. Use Instagram's "AI info" label on each film.

## Sources

Papers 1, 4 and 5 found through PubMed and read as abstracts.

1. Satyanarayana S et al. Lancet Infect Dis 2016;16:1261–8. https://doi.org/10.1016/S1473-3099(16)30215-8
2. Fleming A. Penicillin. Nobel Lecture, 11 December 1945. https://www.nobelprize.org/uploads/2018/06/fleming-lecture.pdf
3. ICMR AMRSN Annual Report 2025, table 2.3 (`bug-and-drug/data/amrsn-2025.json`). Network hospitals, not all of India.
4. DeNIS Collaboration. Lancet Glob Health 2016;4:e752–60. https://doi.org/10.1016/S2214-109X(16)30148-6
5. GBD 2021 AMR Collaborators. Lancet 2024;404:1199–226. https://doi.org/10.1016/S0140-6736(24)01867-1

Episode 2's fact needs a guideline reference before its script is final.

## How a film gets made (for Claude)

`film/ep1/episode.json` holds the script, shots and prompts. Each step prints its price and stops unless `--yes` is added:

    film/studio.sh                                 # leave running in the background
    python3 film/make.py film/ep1 estimate
    python3 film/make.py film/ep1 stills --yes     # cast portraits, then one picture per shot
    python3 film/make.py film/ep1 clips --yes      # each picture becomes a moving shot
    python3 film/make.py film/ep1 voice --yes
    python3 film/make.py film/ep1 cut              # free; missing shots show as text

- Pictures and clips go through the Open-Higgsfield studio the owner chose (github.com/TechBeme/open-higgsfield, MIT), pinned to one version. It is not part of this repo.
- Inside it, Google AI Studio is used: Gemini 3 Pro Image for stills, Gemini Omni Flash for clips (720p). It takes our pictures as files. The studio normally sends them through an outside image host first; `studio-local-references.patch` removes that step, for Google only.
- The studio cannot set a clip's length with Google, so `cut` trims each clip to its shot. Google bills the full clip.
- The "public-apis" list is a directory, not a key. PubMed and openFDA are free; no key from it is needed.
- This workspace is temporary: send finished files to the owner the same day.
- Tested against a stand-in for Google, not yet Google itself. The stand-in returned each video inside its reply; Google may return a download link instead, and that route is untested.
