# Bug & Drug: how user-friendly is it? (22 Dec 2026)

**How this was checked:** every main page was opened in a real browser on a phone screen (390 × 844, an iPhone-sized screen) and a laptop screen (1280 × 800). On each page I measured:
- its length in phone screens;
- the number of buttons and links;
- tap targets smaller than a fingertip (under 36 px);
- text smaller than 12 px;
- sideways overflow and page errors.

The menus and flows were read from the code. No page overflowed sideways and no page threw an error.

---

## 1. The short answer

The app is rich, accurate-looking and well built, but **it asks the user to do too much finding**. Most of the content is excellent once you reach it; the problems are:
- **getting to it:** menus that don't agree with each other, and a home page 14 screens long;
- **pages that are far too long on a phone:** Specialties is 72 screens; drug and organism pages are 13.

The fixes are mostly about **cutting and re-ordering**, not building new things.

| Area | Score /10 | One line |
|---|---|---|
| Look and feel | 9 | Distinct, premium, consistent dark/violet brand |
| Content quality | 9 | Deep, sourced, India-specific |
| Navigation (menus) | 5 | Three menus, different names and orders for the same places |
| First visit (Instagram → app) | 5 | Home is 14 phone screens and 13 sections; the "what do I do now" moment is unclear |
| Bedside look-up | 7 | Search and the new bedside card work; reaching them takes too many taps from outside Ward |
| Phone reading comfort | 5 | Specialties 72 screens, Drugs list 14, drug pages 13; small text and small tap targets on lists |
| Learning flow | 7 | "Continue where you left off" exists, but only on the Learn page |
| Paying | 6 | The path from a locked item works; the footer still says "Join the waitlist" while paid plans are on |

---

## 2. What already works well

- **Brand and polish:** the dark bench and violet accent are distinctive. Bricolage headings, motion and React Bits touches make it feel premium, not like a student project.
- **Bottom tab bar on phones** (Home, Learn, Matrix, Practice, Ward): this is the right pattern for an Instagram audience.
- **Reference starts with "Pick a bug"** and common ward bugs as chips: the best first step in the app.
- **Search understands brands** (Monocef, Meronem) and short forms in Ward.
- **The new Ward bedside card and drug finder:** the fastest answer in the app.
- **Drug pages:** an "at a glance" block, a sticky section bar on phones, and now the side menu on laptops.
- **Learn:** "Continue where you left off", progress ticks and lesson-complete screens.
- **The interaction checker** is simple and fits on two screens.

---

## 3. Navigation: the biggest fix

### 3.1 Today there are four menus, and they disagree

| Menu | Items |
|---|---|
| **Top bar (laptop)** | Home · Learn · Practice · Reference · Ward · Specialties · About me + search, install, help, Sign in, "Get full access" |
| **Bottom tabs (phone)** | Home · Learn · **Matrix** · Practice · Ward |
| **≡ menu (phone)** | Home · Learn · Practice · Reference · Ward · Specialties · About me · Search · How to use · Install · Interaction checker · Your account · Paediatrics · Ward (medicine) · Interactions |
| **Footer** | Learn · Practice · Reference · How to use · **Join the waitlist** · About me · Contact · legal pages |

Problems:
1. **Same place, different names:** "Reference" in the top bar and ≡ menu is "Matrix" in the bottom tabs, and "Ward" is also "Ward (medicine)".
2. **Different order:** Practice comes before Reference at the top, but after Matrix at the bottom.
3. **Specialties** (surgery, obs, paediatrics), one of the most useful bedside sections, is **not in the bottom tabs**, so on a phone it's hidden in the ≡ menu.
4. **The ≡ menu has 15 items**, including duplicates (Interaction checker *and* Interactions; Ward *and* Ward (medicine)).
5. **The footer CTA says "Join the waitlist"** while the header says "Unlock" and pricing is live: mixed message.
6. **There's no search button on the phone header.** Search lives inside the home page, so from a drug page you must go Home and scroll.
7. **The Reference sub-tabs are cut off on phones** ("SPECTRUM MATRIX · DRUGS · ORGANISMS · TB D…"): people may not know TB exists.

### 3.2 Recommended structure: one map, used everywhere

**Bottom tabs (phone), five items, matching the app's three jobs:**

| Tab | Holds | Why |
|---|---|---|
| **Home** | Search box first, "continue", shortcuts | Starting point |
| **Learn** | Modules, lessons, paths, plus Practice inside it (quiz, flashcards, cases, labs) | Learning and practising are one job for a student |
| **Look up** | Matrix, Drugs, Organisms, TB, Interactions | Everything you check |
| **Ward** | Bedside cards, ICMR conditions, Specialties (Surgery, Obs & Gynae, Paediatrics) | Everything you use on duty |
| **Me** | Account, saved items, progress, install, help, about, pricing | Personal things, out of the way |

- **Top bar on laptop:** the same five, the same names, the same order, plus a **search icon on every page** (also on phones).
- **≡ menu:** removed on phones (the "Me" tab replaces it), or cut to the five plus Help.
- **Footer:** "Get full access" instead of "Join the waitlist"; Contact and legal pages only.
- **Reference sub-tabs on phone:** a segmented control that fits (Matrix · Drugs · Bugs · TB · Interactions), or a sideways-scroll row with a fade and arrow so the hidden items are obvious.

**One rule for every page:** a person should reach any drug or bug in **two taps from anywhere** (search icon, type, tap).

---

## 4. Page by page (phone)

| Page | Length (phone screens) | Finding | Fix |
|---|---|---|---|
| **Home** | **14.4** (13 sections) | Too long. The particle animation runs behind the subtitle and makes it hard to read. Search is the 4th thing on screen. | Cut to 5 blocks: 1) one-line promise + search; 2) "Pick your path" (student / clinician); 3) three big doors (Learn, Look up, Ward); 4) proof (sources, India); 5) pricing. Move the rest to /guide. Keep the particles away from body text. |
| **Learn** | 6.6 | The stats block (11 modules, 84 lessons, 15.5 h, 9 tools) and the offer banner come before the modules. | Show "Continue where you left off" first, then modules; move stats lower. |
| **Lesson** | 9.9 | Long but expected for a lesson. | A thin reading-progress bar and "Next lesson" sticky at the bottom. |
| **Practice** | 3.2 | Good. | Fold into Learn (section 3.2). |
| **Matrix (Reference)** | 1.9 | Good: "Pick a bug" first. | Keep. |
| **Drugs list** | **14.0** | 96 long cards; 96 bits of text under 12 px; 107 small tap targets (the class chips and cards). | A compact list (name, class, AWaRe dot) with a sticky search and class filter, in A–Z order; tap opens the bedside card first, then the full page. |
| **Drug page** | **12.8** | Thorough but long; the section bar helps. | Lead with the bedside card (it now exists) as the top of the page; fold long tiles (Mechanism, Synergy, Pairings, Sources) shut by default on phones. |
| **Organism page** | **13.3** | Long; drug lists repeat what the matrix shows. | Same pattern: a short "bug bedside card" on top (Gram stain, where it lives, drugs of choice, never use), details folded. |
| **Interactions** | 1.8 | Good. | Add it to "Look up" so it can be found. |
| **Ward** | 4.4 | Good start: drug finder first. | Add Specialties as a third block ("Operations, pregnancy, children"). |
| **Bedside card** | **4.1** | Called "one screen" but is four phone screens. | Make the first screen hold: doesn't cover / covers / dose / kidney; fold the rest into tap-to-open rows. |
| **Specialties** | **72.3** | The biggest problem in the app: 102 paediatric results shown at once, 590 bits of tiny text, 277 small tap targets. | Show **no results until the user searches or taps a filter**; show results as one-line rows that open into a card; group by condition; at most 10 results, then "show more". |
| **Pricing** | 4.7 | Clear. | Add a 3-line "What you get" comparison at the top. |
| **Sign in** | 2.0 | Fine. | Add "Why sign in? Save progress across phones" in one line. |
| **How to use (guide)** | 9.2 | Too long to be a quick guide. | A 4-card swipe (Search, Learn, Look up, Ward) plus install. |
| **About me** | 3.7 | Fine. | No change. |

**Small tap targets:** the "← back" links, breadcrumbs (REFERENCE / DRUGS), "see coverage" and "why" links and carousel dots are under 36 px. Give each a 44 px tap area (Apple and Google both recommend about 44–48 px).

---

## 5. Flows

### 5.1 First visit from Instagram
*Today:* the link opens Home, which is 14 screens and 13 sections, with two audience switches, many buttons, and Sign in and Unlock both visible.
*Problem:* a new user from a reel wants **one thing** (the thing the reel showed). They have to find it.
*Fix:*
- **Deep links from posts:** every reel links to its exact page (for example `/ward/drugs/meropenem` or `/reference?bug=klebsiella`), not Home.
- **First-visit card on Home:** "What brings you here? Learn antibiotics · Look up a drug · On duty now", which takes them to Learn, Look up or Ward and remembers the choice (it can replace the Student/Clinician switch).
- **Install prompt after the second visit**, not the first.

### 5.2 Bedside doubt ("what's the kidney dose of pip-taz?")
*Today:* Ward tab → type → bedside card: **3 taps**, good. From any other page it's Home → scroll to search → type → full drug page → scroll to Adjustment: about **6 actions**.
*Fix:* a search icon on every page that opens the bedside card first (section 3.2): **3 taps from anywhere**.

### 5.3 Learning
*Today:* Learn → module → lesson → quiz → next. "Continue" is on the Learn page only.
*Fix:* put "Continue: <lesson name>" on **Home** for returning users, and a daily nudge ("Today's Bug Challenge") as the second item.

### 5.4 Practice
*Today:* six tools on one page.
*Fix:* inside Learn, show "Practise this module" at the end of each module, so practice follows learning instead of living in a separate tab.

### 5.5 Paying
*Today:* tap a locked item → "Unlock" → Pricing → sign in → Razorpay. The footer says "Join the waitlist" and the header says "Unlock" / "Get full access".
*Fix:*
- One word everywhere: **"Get full access"**.
- On the locked screen itself, show what's inside ("12 more lessons in this module, 40 cases…") and the price, with the pay button **on the same screen** (sign-in inside the same sheet).

### 5.6 Install
*Today:* the menu and the guide have an install item, and the carousel explains it.
*Fix:* after the second visit, show a small banner, "Add Bug & Drug to your home screen", with the right steps for iPhone or Android (the app already knows which phone it is).

### 5.7 Returning user
*Today:* Home looks the same every time.
*Fix:* for a returning or signed-in user, Home starts with **Continue**, **Recently viewed** (the last 5 drugs or bugs), and **Saved** (starred items; the star button already exists on drug pages).

---

## 6. Things that would add the most friendliness for least effort

1. Rename and re-order the menus to one map; put a search icon on every page. *(1–2 days)*
2. Specialties: hide results until a search or filter; one-line rows. *(1 day)*
3. Bedside card first screen: four key lines, the rest folded. *(half a day)*
4. Drugs list: compact A–Z list with sticky search. *(1 day)*
5. Home: cut to 5 blocks; Continue, Recent and Saved for returning users. *(2 days)*
6. Fold long drug and organism tiles on phones; a short "bug card" on top of organism pages. *(2 days)*
7. Tap targets to 44 px; no text under 12 px. *(half a day)*
8. One CTA word ("Get full access"); pay sheet on the locked screen. *(1 day)*
9. Deep links in every Instagram post. *(no code: use the right link per post)*
10. A first-visit "What brings you here?" card. *(1 day)*

---

## 7. Things to measure after the changes

The analytics events already in the app can track:
- the share of new visitors who reach a drug, bug or lesson page in their first visit;
- searches with no result (what to add next);
- taps per bedside look-up;
- locked-item → pricing → payment conversion;
- returning users within 7 days.

---

## 8. Not checked here
- **Offline use** on the ward: Bug & Drug has no offline cache of its own, so whether it works with no signal depends on the main site's installer. This needs a test on a real phone in airplane mode.
- **Slow networks:** pages were measured on a fast connection.
- **Real users:** five students and five residents doing three tasks each ("find the kidney dose of vancomycin", "learn what covers Pseudomonas", "what to give before an LSCS") would confirm these findings in an afternoon.
