THE RAVEN'S NOOK — STAGE 39.3
Favorites Deduplication & Sync Merge Fix

Files:
- nook-hub.js: removes exact duplicate favorites by stable identity on load and before writes.
- cloud.js: merges favorites by stable page/item identity instead of array position.
- service-worker.js: cache version bumped to v19.

Safety:
- Keeps one copy of each distinct page or item favorite.
- Does not touch books, journals, familiars, calendar entries, or other collections.
- Does not clear site data or sign the user out.
- The first load after deployment attempts to compact the Favorites collection locally.
- Existing JSON backup should be retained.

Install:
Upload the three files at the ZIP root to the existing GitHub repository, replacing matching files.
Then reopen the normal Safari tab. Check the Favorites list and Cloud Sync status.
Do not use a Private tab as the replacement for the normal profile.
