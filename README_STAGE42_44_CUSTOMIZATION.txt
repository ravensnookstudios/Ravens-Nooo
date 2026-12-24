THE RAVEN'S NOOK — STAGES 42–44
Section-Specific Themes • Customization Profiles • Atmospheric Effects

This package builds Stages 42, 43, and 44 on the Stage 45 Familiar Collection package. It retains the Familiar Collection and its existing data/cloud-sync code.

STAGE 42 — SECTION-SPECIFIC THEMES
- Assign any of the 13 built-in themes to each Nook area independently.
- Areas without an override continue to use the global theme.
- Each assigned theme uses its existing coordinated palette and background design.
- Theme-matched icons now follow the theme assigned to the current section.
- Reset an individual section to the global theme at any time.

STAGE 43 — CUSTOMIZATION PROFILES & PRESETS
- Save the current global theme, section assignments, icon selections, and atmosphere setting as an appearance profile.
- Apply, update, rename, duplicate, and delete saved profiles.
- Includes Enchanted Academia, Witchy Woodland, Moonlit Library, Gothic Romance, and Quiet Cabin presets.
- Profiles affect appearance only. They do not edit books, characters, writing, journals, calendars, household records, or other content.

STAGE 44 — ATMOSPHERIC EFFECTS & ANIMATIONS
- Moderate, silent, theme-matched drifting effects.
- Themes select suitable motifs such as stars, leaves, petals, dust motes, moon motifs, or embers.
- Respects the device's prefers-reduced-motion setting.
- Master toggle in Settings turns effects on or off.

INSTALLATION
1. Export a fresh JSON backup from Settings & Backup before replacing files.
2. Extract this ZIP.
3. Upload the contents inside the extracted folder to the root of the existing GitHub repository, replacing matching files.
4. Allow GitHub Pages to deploy, then close/reopen or refresh the Nook.
5. Open Settings & Backup → Section themes, profiles & atmosphere.

The service worker cache is v18. No Supabase schema or cloud-sync mapping changes were made. New appearance settings are stored under ravensNook.* keys and are therefore included in the existing JSON backup export. They are local browser preferences and are not added to the cloud-sync collections by this stage.

Validation performed: JavaScript syntax checks and service-worker asset existence checks. Live Safari/GitHub Pages behavior has not been tested in this build environment.
