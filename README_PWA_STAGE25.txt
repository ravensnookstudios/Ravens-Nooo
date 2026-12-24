THE RAVEN'S NOOK — PWA CONVERSION (FOUNDATION)

This package adds installable Progressive Web App support to the existing Raven's Nook website.

Included:
- Web app manifest and app display metadata.
- Custom Raven's Nook app icons (192px, 512px, and Apple touch icon).
- Service worker for caching the app shell and previously visited same-origin pages/assets.
- Offline fallback page.
- PWA metadata and service-worker registration on all existing pages.
- Character Atelier Lorebook notebook update merged into this baseline, including the loreNotebooks cloud collection mapping.

Publishing:
1. Keep a copy of your current live repository and export a fresh in-app data backup before replacing files.
2. Extract this ZIP.
3. Upload the CONTENTS of the included the_ravens_nook_stage23_home_household folder to the ROOT of the existing GitHub Pages repository, replacing matching files and adding new files/folders.
4. Keep GitHub Pages configured for main / (root).
5. Open the site in Safari on iPhone, allow it to finish loading once while online, then use Share > Add to Home Screen.
6. Launch from the new Home Screen icon.

Important:
- This is still a web app/PWA, not a native App Store application.
- The service worker caches the app shell and same-origin files. Supabase authentication and cloud sync still require a network connection.
- Offline support is best-effort: pages/assets already cached can open, but cloud sync and external CDN resources cannot be guaranteed offline.
- This package does not yet add the College Planner or expand the Witch's Corner with Folklore & Cryptids; those are planned as subsequent feature stages.
- No live GitHub Pages or iPhone installation test was performed in this build. JavaScript syntax, required local precache files, manifest icon paths, and ZIP integrity were checked.
