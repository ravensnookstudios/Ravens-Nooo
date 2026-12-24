THE RAVEN'S NOOK — STAGE 24: THE WITCH'S CORNER
================================================

This package builds on the Stage 23 Home & Household project and adds The Witch's Corner.

INCLUDED
- Grimoire / Book of Shadows personal entry library
- Rune Library
- Tarot Library
- Mythology Library (Norse, Greek, and dragon mythology categories)
- Herb, Stone & Crystal Encyclopedia
- Deity Library
- Personal Practice & Spiritual Tracking
- Overview dashboard with an estimated current lunar phase
- Search, category filters, add, edit, and delete for library entries
- Cloud sync mappings for the two new collections

DATA & SAFETY
- Existing app files and localStorage keys are retained.
- New data is stored in:
  ravensNook.witch.entries.v1
  ravensNook.witch.practice.v1
- The new collections are added to cloud.js using the existing sync pattern.
- Back up your repository and app data before replacing files.
- Do not clear browser storage during installation.

INSTALLATION
1. Download and extract this ZIP.
2. Upload the contents of the project folder to the existing GitHub Pages repository.
3. Allow matching files to be replaced and add the new witch.html, witch.css, and witch.js files.
4. Wait for GitHub Pages to deploy, then refresh the site.
5. Open The Witch's Corner from the home page.

NOTES / LIMITATIONS
- The moon phase is a general astronomical estimate based on a standard synodic-month calculation; it is not a live observatory feed and may differ slightly from local almanacs.
- This build provides flexible personal reference entries rather than a pre-filled authoritative encyclopedia. Add and curate meanings and correspondences according to the traditions and sources you follow.
- Recipe import and other Stage 23 limitations remain as documented in README_STAGE23.txt.
- Browser/device notification scheduling is not added in this stage.
- JavaScript syntax and ZIP integrity are checked during packaging; this is not a live GitHub Pages deployment or a test on your device.


CHARACTER ATELIER LOREBOOK UPDATE
- Lorebooks are now user-created notebooks. Create a notebook before adding entries.
- Each notebook supports custom folders/categories and entries assigned to a notebook and optional folder.
- Existing lore entries are preserved and grouped in a notebook named Previously saved lore when no notebooks existed.
- Notebook metadata is stored in ravensNook.lore.notebooks.v1; lore entries remain in ravensNook.lore.v1 with notebookId/folderId fields.
