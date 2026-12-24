THE RAVEN'S NOOK — STAGE 15 CLOUD SYNC

WHAT THIS UPDATE ADDS
- Supabase email/password sign-in, account creation, password reset, and sign-out UI on all five app pages.
- A cloud sync action that merges this browser's local entries with the signed-in user's cloud entries.
- Existing localStorage remains in place as the working copy and as an offline fallback.
- Cloud data is stored in public.ravens_nook_data using the existing per-user RLS policies.

INSTALLATION
1. Download and extract this ZIP.
2. In the GitHub repository for The Raven's Nook, replace the existing root files with the extracted files, keeping the same filenames and folder structure.
3. Commit the changes to the main branch and wait for GitHub Pages to publish.
4. Open the live site in Safari. The cloud panel appears below the top navigation on the home, calendar, books, writing, and characters pages.
5. Create an app account with your email and a password. If email confirmation is enabled, confirm the email first, then return and sign in.
6. On first sign-in, the sync process merges the current browser's local entries with cloud entries. For matching item IDs, this browser's copy takes precedence. The process does not clear localStorage.
7. After a successful sync, reload other open Nook pages/tabs to refresh their displayed data.

IMPORTANT
- This integration has passed JavaScript syntax checks and ZIP integrity checks. It has not been runtime-tested against the user's live Supabase project or iPhone Safari; verify sign-up, email confirmation, sign-in, sync, and reload before relying on cloud sync.
- Keep downloading JSON backups. Do not delete browser data during testing.
- The Supabase publishable key is embedded in cloud.js as intended for browser clients. Never put a secret/service_role key in this file.
- The integration expects the existing table public.ravens_nook_data with columns user_id, data_type, item_id, payload, updated_at and RLS policies allowing authenticated users to access only their own rows.
- Cloud sync uses one collection record per data category. Existing data types: books, events, tasks, importantDates, habits, timeFormat, writing, characters, lore.
- If sync reports an error, do not clear local storage or repeatedly retry blindly; capture the error message for diagnosis.
