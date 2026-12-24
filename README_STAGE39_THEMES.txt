THE RAVEN'S NOOK — STAGE 39: EXPANDED THEME COLLECTION

This update expands Settings > Appearance & themes from six palettes to thirteen:
- Enchanted Woodland
- Gothic Romance
- Classic Academia
- Celestial Witch
- Fairy Garden
- Midnight Library
- Cryptid — The Forgotten Wilds
- Cait Sidhe — The Moonlit Familiar
- Dragon — The Ancient Dominion
- Dark Romance — The Velvet Thorn
- Halloween — The Witching Hour
- Night Court — The Court of Starlight
- Cozy Cabin — The Quiet Hollow

The seven new themes each have a dedicated color palette and atmospheric background treatment. The background picker also includes matching new atmospheric options.

Custom background support:
- Upload PNG, JPG, or WebP images (up to 5 MB source file).
- Images are resized to a maximum 2000px edge and compressed to WebP before being saved.
- Adjust image position, scale, image opacity, overlay color, and overlay strength.
- Remove the uploaded image or reset adjustments.
- The custom background applies across pages that load theme-loader.js.
- Theme settings and uploaded background data are included in the full local JSON backup because they use the existing ravensNook.settings.theme.v1 local-storage key.

Storage note: uploaded background images are stored in this browser's local storage. They are included in local JSON backups, but this Stage 39 update does not add a new cloud-sync collection for theme settings. Keep a backup if you use a custom uploaded image. Browser storage limits may vary.

No audio or music features were added. Existing app data collections and the reminder system were not intentionally changed.

Installation:
1. Extract this ZIP.
2. Upload/replace the files and folders inside it directly in the root of the existing GitHub Pages repository.
3. Do not upload the ZIP itself or create an extra nested folder.
4. Open Settings > Appearance & themes. If an older cached page appears, fully close and reopen the site once so the new service-worker cache can install.

Validation performed: JavaScript syntax checks passed for settings.js and theme-loader.js; archive structure checked. This package has not been live-tested in Safari or against the deployed GitHub Pages site.
