THE RAVEN'S NOOK — STAGE 34
Individual Item Favorites

Changes:
- Added favorite controls to supported content cards across app pages.
- Individual favorites are stored in ravensNook.favorites.v1 alongside page favorites.
- The Quick Access Favorites list shows both page favorites and individual item favorites.
- Removing a favorite from its card updates the shared favorites collection.
- Favorites remain included in cloud sync and full JSON backup.

Implementation notes:
- Favorite buttons are added to rendered article cards when a stable item identifier and title can be detected from existing card controls.
- This is intentionally non-destructive and does not change existing record schemas or edit/delete behavior.
- Some content views that do not render identifiable article cards may not expose an item favorite button.

Validation:
- JavaScript syntax checked.
- ZIP integrity checked.
- No live browser or iPhone deployment testing performed.
