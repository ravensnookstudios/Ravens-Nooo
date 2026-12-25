THE RAVEN'S NOOK — STAGE 48
Recent Activity Deduplication

Based on the repository ZIP supplied from the current main branch.

WHAT CHANGED
- Cloud sync now merges Recently opened entries by URL rather than synthetic IDs.
- When a URL appears more than once, the newest visit is retained.
- The merged Recent collection is capped at eight entries, matching the Quick Access display.
- The Nook menu also normalizes local Recent entries by URL before saving a new visit.
- Favorites logic, reminders, familiars, and all other collections are left unchanged.
- Service-worker cache advances to v21.

INSTALLATION
Replace only cloud.js, nook-hub.js, and service-worker.js in the repository root. Do not delete other files or change Supabase. Commit the changes to main and allow GitHub Pages to publish. Then open Settings > Storage tools and choose Check storage. If Favorites duplicates are reported, download the safety backup before using Repair duplicate favorites. After that, use Sync now once.

SAFETY / TESTING
This patch does not clear site data, sign out, change the Supabase schema, or remove any collection. It only deduplicates Recent entries by URL and retains the newest visit. JavaScript syntax and ZIP integrity should be checked before installation. It has not been live-tested in Safari or against the Supabase account. Keep the existing JSON backup.
