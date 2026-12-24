THE RAVEN'S NOOK — STAGE 39.2: SYNC DIAGNOSTICS & STORAGE PROTECTION

Purpose
- Adds a read-only storage diagnostic to the existing Cloud Sync panel.
- Lists total localStorage use and the largest ravensNook.* entries.
- Shows navigator.storage.estimate() when the browser supports it.
- Preflights estimated local growth before beginning sync writes.
- Applies local collection merges before cloud upserts and rolls back applied
  collection writes if a local write fails, where browser storage permits.
- Keeps existing collection IDs, payloads, tombstones, and account settings.

Important limitations
- Safari may not expose a reliable quota estimate. The preflight is advisory.
- This patch does not delete, compact, or migrate user data.
- A browser quota error may still require diagnosis using the read-only report.
- Do not clear website data or sign out as a troubleshooting step.

Installation
1. Export a fresh JSON backup if possible.
2. Extract this ZIP.
3. Upload the contents of the extracted folder to the existing GitHub repository,
   replacing matching files.
4. Wait for GitHub Pages to deploy, then reopen the Nook.
5. Open the Cloud Sync panel and choose Check storage. The report is read-only.

Cache version: v19.
