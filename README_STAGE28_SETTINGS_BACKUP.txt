THE RAVEN'S NOOK — STAGE 28: SETTINGS & BACKUP CENTER

Adds a Settings & Backup page with:
- Full local Raven's Nook JSON export (all localStorage keys beginning ravensNook.).
- Validated JSON backup restore. Before restore, the current local data is automatically exported as a safety backup. Restore replaces local Raven's Nook keys on this device; it does not upload the file or restore cloud records directly.
- Six built-in palettes: Enchanted Woodland, Gothic Romance, Classic Academia, Celestial Witch, Fairy Garden, and Midnight Library, plus custom background/accent/text colors.
- Theme preference loader included on all app pages so the selected palette follows the user through the Nook.
- Cloud session and last-successful-sync information, with a link to the existing account controls on the home page.

IMPORTANT: Keep regular exports. The restore tool affects local browser data only. Existing Supabase cloud sync remains separate; sign in and allow its existing sync process to merge cloud data after restoring. Test restore with a copy before relying on it as your only recovery method.

Install: export a backup first, then upload the contents of this folder to the root of the existing GitHub Pages repository, replacing matching files. Service worker cache version is incremented.

No account deletion, cloud deletion, or password changes are performed by this page. Notification settings are not included because native/browser notification support is not yet implemented across the app.
