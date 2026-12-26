THE RAVEN'S NOOK — STAGE 49
SUPABASE CLOUD SYNC STATEMENT-TIMEOUT FIX
========================================

WHY THIS PATCH EXISTS
The Stage 47 diagnostic identified the failure phase as:
“Saving changed collections to the cloud”
with a Supabase/Postgres error:
“canceling statement due to statement timeout”.

WHAT CHANGED
- Replaces one large Supabase upsert containing every changed collection with small sequential upsert batches (3 collections per statement).
- If a batch is cancelled by a statement/query timeout, it automatically splits into smaller batches and retries, down to one collection per statement.
- Each write phase names the collection(s) being saved, making any remaining failure easier to diagnose.
- A single collection that still fails reports its collection name in the error.
- Uses idempotent upserts. If a sync partially succeeds, a later Sync now safely retries the remaining changed collections.
- Advances the service-worker cache to v22 so browsers can fetch the updated cloud.js.

SAFETY
- Does not clear local storage, sign out, delete cloud records, change account credentials, or change the Supabase schema.
- Does not change merge rules, deletion markers, Favorites deduplication, or the list of synced collections.
- A partial cloud save is possible if a later collection fails. The next sync can safely retry because the writes use the existing unique conflict key.
- Keep the existing JSON backup. Do not clear Safari website data while troubleshooting.

INSTALLATION
1. Keep the current Raven's Nook tab open until you have downloaded a fresh JSON backup from Settings & Backup.
2. Extract this ZIP.
3. In your existing GitHub repository, replace cloud.js and service-worker.js at the repository root with the two files from this ZIP.
4. Commit the changes to your existing publishing branch and wait for GitHub Pages to deploy.
5. Reopen Raven's Nook. If the old code is cached, fully close and reopen the home-screen web app/browser, then refresh.
6. Expand The Nook's Cloud Sync and press Sync now ONCE.
7. If it still fails, copy the full new error message. It should identify the exact collection being saved.

TESTING
- JavaScript syntax check passed for cloud.js and service-worker.js.
- ZIP integrity check passed.
- Not yet live-tested against the user's Supabase project or Safari session.
