THE RAVEN'S NOOK — STAGE 50
RECENT-HISTORY STORAGE QUOTA REPAIR
===================================

DIAGNOSIS
The Stage 49 sync retry exposed a separate local-storage issue:
“Writing local collection: recent (20733546 characters)”
The recent-history collection should contain only a few compact navigation links. A 20.7-million-character value is malformed or oversized and cannot fit in iPhone Safari localStorage.

WHAT THIS PATCH DOES
- Sanitizes both local and Supabase copies of the recent-history collection before merge.
- Keeps only the fields the app uses: url, label, icon, and at.
- Rejects empty URLs and javascript:/data:/vbscript: URLs.
- Trims field lengths and keeps at most the eight newest unique page URLs.
- Writes the compact normalized collection back to local storage and Supabase during the next sync.
- Retains the Stage 49 smaller cloud upsert batches and timeout splitting.
- Leaves every other collection untouched.
- Advances service-worker cache to v23.

DATA SAFETY
This repair affects only “recently opened spaces” navigation history. It does not modify characters, books, writing, lorebooks, familiars, calendar entries, favorites, or other collections.
The recent-history list may be reduced to the eight newest valid page links. This is intentional because the Nook's own quick-access code already limits recent pages to eight.
Do not clear Safari website data, delete Supabase records manually, or sign out as a troubleshooting step.
Keep a fresh Settings & Backup JSON export before installing.

INSTALLATION
1. Download a fresh JSON backup from Settings & Backup if the backup page is accessible.
2. Extract this ZIP.
3. Replace cloud.js and service-worker.js at the root of your existing GitHub repository.
4. Commit the changes to your normal publishing branch and wait for GitHub Pages to deploy.
5. Fully close and reopen the Raven's Nook browser tab/web app, then refresh if needed.
6. Press Sync now once.
7. Check whether the sync completes. If it does not, send the full new error message.

TESTING
- JavaScript syntax checks passed for cloud.js and service-worker.js.
- ZIP integrity check passed.
- Not live-tested against the user's Supabase project or Safari local storage.
