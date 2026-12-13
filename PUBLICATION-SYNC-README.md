# Automated publication synchronization

Target: Temitope F. Egbedeyi's academic website (React/Vite).
Prepared against main commit f2d8189976a40e0830fe7ec26f28e720cf671805.

The upgrade preserves the existing publication page, categories, search, themes,
featured cards, design, all 21 curated records, blog workflow, and gh-pages hosting.
No database, paid scholarly API, new npm dependency, browser-side API call, or
site redesign is required. The existing Home featured items and Research Impact
statistics are not automatically changed.

## 1. Install and test locally (PowerShell)

Extract the replacement files directly into your existing
Egbedeyi-Temitope-React folder. Keep the directory paths, including the hidden
.github/workflows folder. Back up your project first and check git status.
If you have changed these files since the base commit, compare them before
replacing anything. Do not overwrite an already populated publicationsAuto.json
or your later config decisions on a future update.

Use Node 24 LTS (or a compatible installed Node version supporting JSON import
attributes and Vite 8). The existing package-lock.json remains valid.

```powershell
npm run publications:test
npm run publications:check
npm run build
node scripts/verify-production-readiness.mjs
npm run dev -- --host 0.0.0.0
```

Open http://localhost:5173/#publications (use the port printed by Vite).
For mobile devices on the same network, use the Network address printed by Vite.
Check counts, featured journals and proceedings, search, filters, DOI links,
and the existing abstract buttons. Press Ctrl+C to stop the dev server.

The check is a dry run. Inspect .publication-sync/report.json and
.publication-sync/proposed.json (hidden directory; ignored by Git).
To apply verified discoveries locally, run:

```powershell
npm run publications:sync
npm run build
```

Neither check nor sync pushes or deploys anything. If all sources find no new
high-confidence records, the count remains unchanged. The generated snapshot
is empty in this initial package because the live test found no qualifying
new record. A synthetic test item is never part of the packaged data.

## 2. What the system actually does

- Crossref: looks up the exact ORCID, searches the author's name for candidate
  publications, and retrieves publisher-deposited bibliographic metadata by DOI.
- ORCID: reads public works for 0000-0002-7300-2387.
- OpenAlex: reads works linked to this ORCID, checks metadata and retraction flags.
- A candidate needs a paper-level DOI, article or proceedings-paper type,
  available published date, venue, authors and a matching author. It must have
  either an exact publisher ORCID or corroborating ORCID + OpenAlex evidence
  for the same title and identifier. Similar titles, conflicting identifiers,
  ambiguous authorship and possible corrections/retractions go to review.
- Only generated records are refreshed. Curated citations remain the overriding
  source. Existing records are never deleted due to a source outage or absence.
  Reused proceedings-volume DOIs are not interpreted as unique paper identifiers.
- Existing article and proceedings display remains the same; new entries use
  publisher title, ordered surnames and APA-style initials, year, venue, pages
  or article number, DOI and a matching research-theme filter where the title
  supports it. No abstract or peer-review claim is fabricated. There is no
  abstract button when the generated article has no curated summary.
- The index and featured sections share one combined list. A small update date
  appears only after the automated snapshot changes; it is not a claim that
  the entire bibliography was verified on that date.
- A failed required Crossref ORCID query blocks changing the snapshot.
  Other source outages appear in the report; publisher-ORCID-verified entries
  can still qualify. The system checks available metadata, not the full text.

The APIs may miss conference papers that do not have unique DOIs, local journals,
books, or articles still in press. Accepted manuscripts can be listed manually
only with accurate status. Never describe under-review work as published.
The existing page covers journals and proceedings; books, reports, and other
types are not automatically placed under those categories.

Report fields: added, updated, existing, review, excluded, metadataNotes.
The metadata notes flag potential corrections to existing citations, not
automatic changes. To approve uncertain authorship only, edit
scripts/publications/config.json: put the exact title and DOI from the report
in the approved array. To stop a recurring irrelevant suggestion, put its exact
title and DOI in excluded. For example, using fictional data:

```json
{
  "doi": "10.12345/example",
  "title": "An example publication title"
}
```

Approval does not override missing metadata, publication type, conflicting
ORCID, title conflicts or duplicates. For a work with no individual DOI
enter a verified citation manually in curatedPublications in
src/data/publicationsData.js. To withdraw an incorrectly generated record,
remove that record from publicationsAuto.json and add its exact title/DOI to
excluded; commit both changes and deploy. Retraction and correction signals
are flagged rather than silently removing published records.

## 3. First verification with real sources

Live checks ran December 12, 2026 (evening, Eastern Time): Crossref ORCID,
Crossref author search, ORCID and OpenAlex all responded successfully without
keys. There were 21 existing curated records, zero automatically qualifying
new records, five review items and three curated metadata notes. The report
from the initial check is available in .publication-sync/initial-audit.json.

For example, the DOI 10.1016/j.jmathb.2026.101352 has a fuller indexed title
than the current curated title. The DOI 10.70725/362466wnjyzt is a candidate
metadata addition for the existing embodied-noticing paper. Verify against the
publisher before editing those curated references. The discovery sources do not
provide a comprehensive alternative to your CV.

## 4. Only after local testing: install the workflow in GitHub

GitHub Actions is configured to check at 12:23 UTC daily (7:23 a.m. EST or
8:23 a.m. EDT, scheduling delays are possible). By default the workflow builds
and produces an artifact, but does NOT write to main or gh-pages.

When you are ready to make the initial upgrade live:

```powershell
git status
git add -- .gitignore .github/workflows/publications-sync.yml package.json PUBLICATION-SYNC-README.md scripts/sync-publications.mjs scripts/publications/ src/data/publicationIdentity.js src/data/publicationsData.js src/data/publicationsAuto.json src/pages/Publications.jsx tests/publications-sync.test.mjs
git commit -m "feat: automate verified publication synchronization"
git push origin main
npm run deploy
```

The last command is your existing manual deployment. Keep the existing GitHub
Pages source set to Deploy from a branch, gh-pages / (root). It is essential
to retain public/CNAME (egbedeyitemitope.com). Do not reconfigure DNS.

In GitHub, go to Actions -> Publication synchronization -> Run workflow.
Select main and keep dry_run checked. After it finishes, open the workflow
summary and download the publication-review artifact. No live deployment
will occur in dry-run mode.

If a clean checkout or local build changes tracked node_modules or dist,
do not use git add -A for this upgrade. Stage only the named files above.
The workflow commits only the generated publication JSON, not node_modules
or the main-branch distribution files.

## 5. Enable daily automatic deployment (one-time configuration)

This step is OPTIONAL until you approve the preview and initial Actions run.

Branch-based GitHub Pages does not publish when its branch receives a push
made using the automatic GITHUB_TOKEN. To keep your existing gh-pages setup,
a repository-scoped, fine-grained GitHub personal access token is used only
for the gh-pages publishing push. It must belong to an account with access
to the repo and a verified email address.

1. Create a fine-grained personal access token at
   https://github.com/settings/personal-access-tokens/new.
   Select only Silachim/Egbedeyi-Temitope (resource owner Silachim).
   Grant repository Contents: Read and write (Metadata: Read is automatic).
   Choose a suitable expiration. No other repository permissions are needed.
2. Open the repository Settings -> Secrets and variables -> Actions ->
   Secrets -> New repository secret. Name it PAGES_DEPLOY_TOKEN. Paste the
   token there only. Never put it in code, the ZIP, a public repository
   variable, or a chat message.
3. In Settings -> Secrets and variables -> Actions -> Variables, create
   PUBLICATIONS_AUTO_DEPLOY with the value true.
4. In Actions -> Publication synchronization, run on main and uncheck dry_run
   to enable publishing for that run. Verify both that workflow and the
   separate Pages deployment run. The scheduled workflow will use the
   repository variable thereafter. To pause automation set it to false
   (discovery checks continue).

If required by source quotas or changed API rules, add these OPTIONAL
repository Actions secrets:
- OPENALEX_API_KEY: https://openalex.org/settings/api
- ORCID_READ_TOKEN: /read-public token from ORCID public API credentials.
  See https://info.orcid.org/ufaqs/how-do-i-get-read-public-access-token/
A CROSSREF_MAILTO repository variable can optionally be set to a contact
address you are comfortable sharing with Crossref (it is not used by site visitors).

The workflow tests and builds in an isolated checkout; only a successful,
enabled non-dry run can publish. It commits the generated JSON to main using
the job token and applies the tested build to gh-pages without force-pushing.
It checks for concurrent main changes and uses a snapshot checksum to avoid
unnecessary deployments or to retry a previous failed push. The publishing
branch receives the full static site from that tested main revision, not
just the publications section. Only commit public-ready work to main when
automatic deployment is enabled; do not run a manual deploy concurrently.

The workflow does not publish the initial audit or secrets. It preserves
public/CNAME, writes .nojekyll for the automatic deploy, and leaves DNS alone.
If the token expires, repository protections prevent writes, or the branch
push fails, inspect the Actions log; the existing site remains available.
The next successful non-dry run retries if the gh-pages checksum is outdated.
Check the final Pages deployment run as well; a successful branch push is
not proof of a successful Pages deployment.

When editing the website in future, first synchronize your local main branch:

```powershell
git status
git pull --ff-only origin main
```

Do this before beginning edits or deploying. If you have local changes, commit
or safely stash them first, then reconcile any conflict; do not force-push.
Manual deployment from an old local checkout could otherwise undo newer
automatically generated data. Rotate the token before its expiration. GitHub
may disable inactive scheduled workflows in a public repository after 60 days;
re-enable the workflow if necessary.

## 6. Verification completed

- 18 Node regression tests: passed with an empty and populated snapshot.
- Real API discovery: all four API queries succeeded.
- Vite production build and existing production-readiness verification: passed.
- Chromium browser checks at 1440px, 390px and 320px: passed with existing data
  and a temporary synthetic new record. Tested list/featured counts, search,
  type filters, DOI link, abstract toggle and horizontal viewport overflow.
  The temporary test publication was removed; the final generated snapshot is empty.
- Workflow YAML and shell syntax: checked.
- Existing blog validator reports four missing figure captions; these were
  pre-existing warnings, unrelated to this update, and do not block the build.
- The actual GitHub Actions publish job has not been run; no remote repository
  change or live deployment was made. Test in dry-run mode and enable publishing
  only after you approve the initial local preview.

## 7. File-by-file changes

- src/data/publicationsData.js: retains all curated text, combines it with the
  generated data; exports the same API for the publication page.
- src/data/publicationsAuto.json: versioned, generated snapshot.
- src/data/publicationIdentity.js: DOI/title normalization and curated-first merge.
- src/pages/Publications.jsx: keeps layout; suppresses empty abstract controls and
  identifies the generated update date.
- scripts/sync-publications.mjs: API calls, safe dry run / apply, review reports.
- scripts/publications/engine.mjs: verification, citation conversion, deduplication.
- scripts/publications/config.json: identity and explicit review decisions.
- scripts/publications/marker.mjs: build checksum used for deployment retries.
- tests/publications-sync.test.mjs: 18 automated regression tests.
- .github/workflows/publications-sync.yml: daily/manual checks, guarded release.
- package.json: new commands, existing build extended by checksum, no dependencies.
- .gitignore: excludes local reports and common local secrets.
- PUBLICATION-SYNC-README.md: this guide.

References to official service behavior:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/
https://help.openalex.org/api/authentication/
https://help.openalex.org/data/authorships/
https://info.orcid.org/documentation/integration-and-api-faq/
