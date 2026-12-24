THE RAVEN'S NOOK — STAGE 35
Backup History & Safekeeping

Changes:
- Added a Backup History section to Settings.
- Records up to 20 recent local JSON backup export timestamps and record counts.
- Shows the most recent export and a simple age indicator.
- Allows clearing the export history without deleting downloaded backup files.
- Export history itself is stored under ravensNook.backup.history.v1 and is included in the full backup.
- Existing restore safety backup and restore behavior are unchanged.
- Reminder system was not modified in this stage.

Important:
- Backup history records export events and metadata only. It does not retain backup file contents in the browser.
- A browser download being initiated is recorded as an export; the app cannot verify that the user kept the downloaded file.
- Existing cloud sync logic is unchanged.

Validation:
- JavaScript syntax checked.
- ZIP integrity checked.
- No live GitHub Pages/iPhone browser testing performed.
