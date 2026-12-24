THE RAVEN'S NOOK — STAGE 30: LAYOUT CUSTOMIZATION

Adds per-page section arrangement controls. Supported areas in this build:
- Home screen app cards
- College Planner dashboard panels and tab order
- Character Atelier main sections
- Witch's Corner view tabs (where the existing tab navigation selector is present)
- Personal Calendar major sections
- Household dashboard cards and major areas
- Writing Studio workspace panels

Use the up/down buttons or drag and drop. Orders are stored locally under ravensNook.layout.order.v1. Settings includes a reset-all action that removes only layout preferences and leaves content intact. Individual groups also have a reset control.

Note: Layout preferences are currently device-local and are not included in Supabase sync. Some dynamically generated internal lists (e.g. books/characters/individual entries) are data collections rather than page sections and are not reordered by this stage.

Install: export a backup first, then upload the contents of this folder to the root of the existing GitHub Pages repository. Service worker cache version incremented.
