THE RAVEN'S NOOK — STAGE 46
Storage Diagnostics & Safe Favorites Repair

This is a targeted patch based on the Stage 42–45 working app files present in this build. It updates only:
- settings.html
- settings.js
- cloud.js
- service-worker.js

WHAT IT ADDS
1. A visible Storage diagnostics & Favorites repair panel in Settings.
2. A localStorage size estimate, total key count, Favorites count, unique count, duplicate count, and approximate Favorites size.
3. A full JSON safety-backup download action before repair.
4. A manual repair action that keeps the first copy of each unique favorite and removes repeated identities only from ravensNook.favorites.v1.
5. Favorites deduplication during cloud merge, preventing repeated identical favorites from being reintroduced by a cloud payload.
6. Service-worker cache version v19 so updated app files can be fetched.

SAFETY
- The diagnostic scan is read-only.
- Repair does not touch any collection except Favorites.
- Repair is disabled until a safety backup download is requested.
- The Favorites replacement is a single localStorage setItem operation. If that write fails, the old Favorites value is not deliberately removed.
- No site data, account, session, or other collection is cleared.

INSTALLATION
Upload/replace the four updated files at the repository root, preserving the existing folder structure. Then open Settings and use Storage diagnostics & Favorites repair. First choose Check storage, then Download safety backup, save the downloaded JSON somewhere safe, and only then choose Repair duplicate favorites.

After repair, reload the Nook and retry cloud sync. Keep the safety backup until sync succeeds and the Favorites list looks correct.

TESTING
JavaScript syntax checks and ZIP integrity checks passed in the build environment. This package has not been live-tested in the user's Safari session or against their Supabase account. Browser storage quota reporting is approximate because Safari does not expose a consistent origin quota API.
