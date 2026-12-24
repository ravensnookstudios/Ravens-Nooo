THE RAVEN'S NOOK — STAGE 41: THEME-MATCHED ICON LIBRARY

This update adds a built-in icon collection coordinated with each of the 13 Nook themes. The library includes woodland, gothic, academia, celestial, fairy, midnight-library, cryptid, Cait Sidhe, dragon, dark-romance, Halloween, Night Court, and cozy-cabin icon sets.

Open Settings & Backup > Appearance & themes > Theme-matched icon library. Choose a Nook area, preview an icon, and save it. Each area can have its own icon. Use Restore area's default to return that area to its theme-selected default.

Saved icon choices are stored in localStorage under ravensNook.themeIcons.v1. The existing full JSON backup includes this setting automatically because it exports all ravensNook.* keys. No cloud-sync mapping or existing content collections were changed.

On each app area, the selected icon decorates the page's main heading and matching navigation links. The icon collection follows the currently selected theme; saved choices remain until reset.

INSTALLATION
1. Keep a current JSON backup before updating.
2. Extract this ZIP.
3. Upload/replace the included files in the root of the existing GitHub Pages repository, preserving the existing folder structure (including icons/).
4. Allow the service worker to update, then close and reopen the Nook or refresh after the new files deploy.

This stage does not change Supabase schema, cloud sync logic, reminders, or existing user content.
