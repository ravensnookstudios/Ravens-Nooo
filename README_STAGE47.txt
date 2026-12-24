THE RAVEN'S NOOK — STAGE 47
Cloud Sync Failure Diagnostics

This is a narrow diagnostic patch built directly from the Stage 46 cloud.js and service-worker.js files.

WHAT CHANGED
- Cloud sync now identifies the exact phase where a failure occurs: reading cloud records, saving cloud collections, writing a local collection, writing deletion markers, or writing the successful-sync timestamp.
- The on-screen error includes the JavaScript error type (for example, QuotaExceededError).
- Sync no longer creates empty deletion-marker localStorage keys. Non-empty deletion markers are preserved and written as before.
- Service worker cache version advances from v19 to v20.

SAFETY
- Does not sign out, clear local data, delete collections, change the Supabase schema, or change account credentials.
- Does not overwrite any collection with an empty value as a quota workaround.
- Cloud upsert behavior and Favorites deduplication remain unchanged.

INSTALLATION
Replace only cloud.js and service-worker.js in the repository root. Then reopen Settings and use Sync now once. Send the complete on-screen error text. Do not clear site data or sign out.

TESTING
JavaScript syntax and ZIP integrity checks passed. This patch is diagnostic; it does not claim to resolve the underlying quota error until the exact failing phase is known.
