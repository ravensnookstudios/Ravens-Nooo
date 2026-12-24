THE RAVEN'S NOOK — STAGE 39.1 CLOUD SYNC STORAGE-WRITE FIX

This update retains the Stage 39 expanded theme collection and custom background controls.
It changes cloud sync to:
- Compare each merged collection with its cloud payload.
- Upsert only collections whose payload actually changed.
- Skip localStorage writes for collections whose serialized contents are already identical.
- Skip unchanged tombstone writes.
- Report storage quota errors more clearly.

This is a non-destructive optimization. It does not delete user records, clear browser storage,
sign out the user, change the Supabase schema, or remove existing collections.

Important: This reduces unnecessary writes, but cannot increase Safari's storage quota or
guarantee that a genuinely oversized merged collection will fit. Keep a JSON backup before
installing and do not clear Safari website data while diagnosing sync.
