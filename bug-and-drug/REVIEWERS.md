# How to review the Spectrum Matrix

Thank you for checking the MedWise Bug & Drug master sheet. It takes no software beyond Excel or Google Sheets.

## The file
`REVIEW-SHEET.csv` has one row per drug × organism (96 antibiotics × 71 organisms = 6,816 rows). It is sorted by organism group, then organism, then drug class, so you can review one organism at a time.

Each row shows the draft **rating**, a one-line **reason**, an **India note** (when there is one) and the **source**. Rows with text in `note_for_reviewer` are the ones we are least sure about (51 rows): please start with those. In Excel, filter that column to "non-blanks".

## What the ratings mean
| Rating | Meaning |
|---|---|
| Preferred | A first-line choice for this organism |
| Active | Reliably covers it |
| Urinary only | Active only in urine (e.g. nitrofurantoin, oral fosfomycin) |
| Combination only | Use only in combination (e.g. gentamicin synergy for *Enterococcus*) |
| Variable | Depends on local susceptibility |
| Not active | Intrinsically resistant, **or** not a reliable or recommended treatment |

"Not active" is deliberately broad: a drug with some in-vitro activity that nobody should rely on clinically is rated Not active, and its reason says so.

## How to mark a row
Fill in the column **DECISION (APPROVE or CHANGE)**:

- **APPROVE**: the row is correct as written. Nothing else is needed.
- **CHANGE**: fill in only what changes:
  - `new_rating`: one of Preferred, Active, Urinary only, Combination only, Variable, Not active
  - `new_reason`: required if you change the rating (one plain sentence)
  - `new_india_note`: optional; type a single `-` to remove the existing one
  - `new_source`: optional; use a source id from the list below
- Leave DECISION blank for rows you have not reviewed. They stay grey ("Not yet reviewed") on the site.
- Put your name in `reviewer`, and anything else in `comments`.

Source ids: `ncdc-icmr-2025`, `icmr-2019`, `icmr-amrsn`, `who-aware-2023`, `harrison-22`, `sanford`, `eucast-expected`, `idsa-amr-2026`, `idsa-cdi-2021`, `ats-ntm-2020`, `ntep-dr-tb`, `who-leprosy-2018`, `cdc-sti-2021`, `merino-2018`, `balance-2025`, `product-label`. If you need a source that is not listed, write it in `comments` and we will add it.

You can split the sheet between reviewers (for example, one takes Gram-positives and the other Gram-negatives) and send back separate files.

## Sending it back
Save as CSV and return the file. We import it with one command, which reports any row it cannot understand (a mistyped rating, a missing reason) before anything changes. Approved cells then appear in colour on the live site with "Reviewed by specialists".

## Also to confirm
The WHO AWaRe group of 19 drugs is marked "to be confirmed" (for example faropenem, ornidazole, levonadifloxacin and the newest β-lactamase-inhibitor combinations). These are listed in `PROGRESS.md`.
