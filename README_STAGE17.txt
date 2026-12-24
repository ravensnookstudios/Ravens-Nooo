THE RAVEN'S NOOK — STAGE 17: DATA INTEGRITY & DELETION PROPAGATION

WHAT THIS UPDATE ADDS
- Tracks deleted item IDs when the app removes an item from its existing localStorage collections.
- Carries deletion tombstones in the existing collection payload, so no Supabase SQL/schema change is required.
- Applies cloud tombstones when another browser syncs, preventing deleted entries from being silently reintroduced by an older local copy.
- For items that already contain updatedAt/updated_at/modifiedAt/modified_at timestamps, chooses the newest timestamp when merging matching IDs.
- For legacy items without explicit timestamps, preserves the Stage 16 behavior: the syncing browser's copy wins.
- Keeps local-first storage and the existing JSON backup/restore workflow.

INSTALLATION
1. Download and extract this ZIP.
2. Replace the repository's root files with the matching files from this ZIP.
3. Commit to the main branch and wait for GitHub Pages to publish.
4. Keep the existing Supabase project and table. No SQL changes are required.
5. Open the app in Safari and Chrome, sign in, and use Sync now once in each browser after deployment.

IMPORTANT LIMITATIONS
- This is safer deletion propagation, not a full transactional conflict-resolution system.
- Existing app records do not consistently carry edit timestamps. For those legacy records, the syncing browser's copy still wins when the same ID exists in both places.
- A deletion tombstone wins over an item with the same ID. Recreating a deleted item should create a new ID.
- Tombstones are retained rather than automatically purged, to avoid old devices resurrecting deleted entries.
- This update cannot guarantee recovery from every interrupted network/database transaction. Keep regular JSON backups.
- Do not edit the same item in two browsers simultaneously until a later revision adds reliable per-item revisioning.

VERIFICATION CHECKLIST
1. Confirm all existing books, calendar entries, writing projects, characters, and lore are still present.
2. In Chrome, create a temporary test book and wait for sync to complete.
3. Refresh Safari and confirm the book appears.
4. Delete that temporary test book in Safari and wait for sync to complete.
5. Refresh Chrome and confirm the deleted test book does not return.
6. Check the cloud panel for the deletion count and confirm the app still reports Synced.

DATA SAFETY
- This update does not clear localStorage.
- It does not change the Supabase table schema.
- It preserves the local copy and backup workflow.
- Keep your JSON backup until the deletion test and broader section checks pass.
