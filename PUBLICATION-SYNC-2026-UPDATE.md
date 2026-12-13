# Publication Sync v1.1 — Missing 2026 Proceedings
Target: the existing v1.0 Publication Sync installation.

## What changes
- Add the three 2026 PME-NA papers recorded in the author's December 2026 CV.
- Keep all 21 previous curated publications. With an empty automatic snapshot, the
  revised index has 24 publications (15 journal/book-review records and 9
  proceedings), with the 2026 papers at the top of featured proceedings.
- Preserve three distinct papers even though they share a proceedings-volume DOI.
- Explicitly label PME-NA volume DOIs and label links to older whole-volume
  proceedings as "View proceedings".
- Leave the 2026 direct publication link and abstract empty because the full
  proceedings PDF could not be opened to confirm those links or abstracts.
  The existing "Find on Scholar" action uses the exact paper title.
- Keep existing CSS, visual design, automated snapshot, configuration, schedules,
  routes and other pages unchanged.

## Installation
1. From the ZIP, copy the `src` and `tests` folders into the project root,
   merging folders and replacing the three matching files.
2. Do not delete or replace `src/data/publicationsAuto.json`. This patch
   intentionally does not include it.
3. Run these commands from the project root in PowerShell:
   ```powershell
   npm run publications:test
   npm run build
   node scripts/verify-production-readiness.mjs
   npm run dev -- --host 0.0.0.0
   ```
4. Open the local Publications page. Confirm the three 2026 featured proceedings,
   all nine proceedings and the 24 curated records (plus any automatic additions).
   Search each title, filter conference proceedings, and check on mobile.
5. When satisfied, use your usual Git commit/push and deploy process. Do not
   publish this correction before verifying the local result.

## Citation details
All appeared in the 48th PME-NA proceedings, Brigham Young University (2026),
edited by K. R. Leatham, B. E. Peterson, D. K. Siebert and D. Teuscher.
Volume DOI: 10.51272/pmena.48.2026.

- Egbedeyi, T. F., & Kosko, K. W. Fifth-sixth grade students' algorithm use,
  responses, and errors in multi-digit multiplication. pp. 609–613.
- Kosko, K. W., Egbedeyi, T., Wang, J., & Gill, S. Students' multiplicative
  reasoning in decimal multiplication. pp. 586–594.
- Zolfaghari, M., Oyewole, P., Miller-Marsh, M., Kratcoski, A., Stoll, J.,
  Olalowo, I., McNeal, T., & Egbedeyi, T. Enhancing kindergarten spatial
  reasoning through robotics integration. pp. 1797–1801.

Source: Temitope_Egbedeyi_Johns_Hopkins_CV_Formatted.docx, p. 4.
Crossref confirms the shared DOI is an edited proceedings volume:
https://api.crossref.org/works/10.51272/pmena.48.2026
Coauthor surname Zolfaghari is normalized from an apparent CV typo using the
Kent State University account of the robotics project:
https://www.kent.edu/today/news/flash-building-skills-bots
Individual author lines/page spans are from the CV; the full publisher PDF
was not accessible during verification. No conference presentation is promoted
to a publication, and no actual paper abstract is invented.

## Checks run
- Publication synchronization tests: 19 passed.
- Production Vite build: passed; four pre-existing missing figure caption warnings.
- Existing production readiness checker: passed.
- Data inspection verified 24 records, nine proceedings and three 2026 featured
  conference papers. No live deployment was made.
