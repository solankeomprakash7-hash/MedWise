# SEO report: MedWise Bug & Drug (27 December 2026)

Checked by crawling a production build: 284 pages in the sitemap, all open correctly, each with its own title, description, canonical address and one H1. No broken internal links found; every sitemap page is linked from another page.

## Done
| Brief | What changed |
|---|---|
| 1. On-page | Home has the requested title, description and H1 (a small line above the animated question). Every public page has its own title and description. |
| 2. Technical | Canonical and Open Graph addresses on every page. `robots.txt` added at medwisee.in/robots.txt. Sitemap now includes the TB, compare and interaction pages. Unknown addresses return 404. |
| 3. Structured data | Organization, WebSite and WebPage (home); MedicalWebPage (drugs, organisms); Article (free lessons); Course (modules); BreadcrumbList. The code is valid JSON; Google's own test needs the live site. |
| 4. Trust | New page `/editorial`: author, sources with links, education versus prescribing, corrections. Linked in the footer. |
| 5–6. Content | The 117 drug and 71 organism pages already existed; titles and descriptions now use the words doctors search. Organism pages show the main infections to everyone. |
| 7. Links | Drugs to organisms, organisms to lessons, lessons to the drugs and bugs they name, cases to lessons, and all of these to Ward mode. |
| 8. Speed | On a simulated slow phone the main text of a drug page now paints at 2.2 s (was 4.9 s). Logo files are 21 KB (were 84 KB). |

## Left out on purpose
- **SoftwareApplication data:** Google requires a real rating or review for it.
- **"Medically reviewed" name or date:** the content files hold no review date, so none is claimed.
- **Locked lessons and cases, the waitlist and the link page** are kept out of Google: visitors would see mostly a payment card.
- **Bedside cards** (`/ward/drugs/...`) name the full drug page as the main one, so the two do not compete.

## Article topics (brief, section 10)
| Topic | Where it is now | Readable by Google |
|---|---|---|
| Gram-positive vs Gram-negative | Lesson: The Gram stain in one sitting | Yes |
| Empirical therapy | Module: The Bedside Antibiotic Decision | Yes |
| Coverage charts | How to use, "Read the matrix" | Yes |
| Stewardship | Lesson: The 48–72 hour review | Yes |
| Antibiotic spectrum explained | No lesson of its own | Not yet |
| ESBL | Lesson: ESBL | No, paid |
| WHO AWaRe | Lesson: AWaRe in daily practice | No, paid |
| Renal dose adjustment | Lesson: Renal adjustment | No, paid |

## Needs the owner
1. Google Search Console: verify the site and submit `https://medwisee.in/bug-and-drug/sitemap.xml`. For the "HTML tag" method, put Google's code in the Netlify setting `GOOGLE_SITE_VERIFICATION` and redeploy.
2. After it is live, run the home page and one drug page through Google's Rich Results Test and PageSpeed Insights.
3. Confirm the author line (MBBS, DNB Medicine resident) is still right.
4. The home page's moving title and background are the main load on slow phones. Left as they are.
