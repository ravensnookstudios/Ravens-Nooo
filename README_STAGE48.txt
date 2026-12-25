THE RAVEN'S NOOK — STAGE 48
CHARACTER ATELIER EXPANSION
================================

WHAT THIS PATCH ADDS
- Adds Child, Pet, and Familiar profile types to Character Atelier.
- Adds collection filters for Children, Pets, and Familiars.
- Adds child lineage fields: father, mother, parentage/adoption status, birth date/origin, inherited traits, bloodline, and development milestones.
- Adds pet/familiar fields for classification, bond type, natural and alternate forms, innate and magical abilities, evolution stage, evolution history, and next-stage requirements.
- Adds linked profile relationships. A profile can connect to multiple other profiles; connected profiles are displayed from either side of a saved connection.
- Adds searchable profile selectors for father, mother, and primary owner/bonded person, plus a multi-select for other connected profiles.
- Adds compressed image attachments to profiles, with a profile-card thumbnail and image gallery in the detail view.
- Preserves existing independent character, AU version, persona, and lorebook workflows.

IMAGE HANDLING
- Images are resized to a maximum 1000-pixel longest edge and converted to WebP where supported.
- Up to four images are retained per profile, with a combined encoded-data cap of approximately 250 KB per profile.
- Images are stored inside the character record. They are therefore included in the existing full JSON backup and the existing characters cloud-sync collection.
- Image data increases local storage and cloud payload size. Keep images reasonably small. If a profile's image set exceeds the cap, the last-added images are dropped until the profile fits.

DATA & SAFETY
- Existing character data remains in ravensNook.characters.v1; no migration or destructive reset is performed.
- Existing lorebook data and notebook collections are unchanged.
- The existing characters collection remains mapped through cloud.js; no Supabase schema change is required.
- Stage 46 Settings & Backup storage diagnostics and Favorites repair are retained.
- Stage 47 cloud-sync phase diagnostics are retained.
- Service-worker cache advances to v21 so updated files can be fetched.
- Export a fresh JSON backup before installing. Do not clear site data or delete your Supabase project.

INSTALLATION
1. Open your existing GitHub repository.
2. Download/export a fresh Raven's Nook JSON backup from Settings & Backup.
3. Extract this Stage 48 patch ZIP.
4. Upload the files in the ZIP to the ROOT of your existing repository, keeping their filenames and allowing the matching files to be replaced.
5. Commit the changes to your existing publishing branch and wait for GitHub Pages to deploy.
6. Reopen Raven's Nook. If the old page remains cached, fully close and reopen the installed web app or refresh the page after deployment.
7. Open Character Atelier and test creating/editing a child, pet, and familiar, linking profiles, attaching images, and checking the collection filters.
8. Test cloud sync on your device and another browser/device if available. Keep the backup until all checks pass.

FILES IN THIS PATCH
- characters.html
- characters.js
- characters.css
- settings.html
- settings.js
- cloud.js
- service-worker.js
- README_STAGE48.txt

TESTING
- JavaScript syntax checks passed for characters.js, cloud.js, settings.js, and service-worker.js.
- ZIP integrity is checked when packaging.
- This patch has not been deployed to or live-tested against your GitHub Pages repository, iPhone Safari, or your Supabase account. Confirm the app and cloud sync after deployment.
