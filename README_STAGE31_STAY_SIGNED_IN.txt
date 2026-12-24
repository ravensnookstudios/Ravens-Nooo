THE RAVEN'S NOOK — STAGE 31: STAY SIGNED IN

Adds a “Stay signed in on this device” checkbox to the Supabase sign-in panel.
- Checked by default: Supabase stores the authentication session in localStorage so it survives browser/Home Screen app restarts until the user signs out or the session is invalidated.
- Unchecked: the next sign-in uses sessionStorage, so the session ends with the browser session.
- The preference is stored locally under ravensNook.cloud.rememberDevice.v1.
- Changing the checkbox reloads the current page so the Supabase client initializes with the selected storage backend. The control is in the signed-out form; changing the preference does not sign out an existing active session.
- No passwords are stored by this feature. Supabase manages the authentication token/session.

Existing cloud data and collection sync logic are unchanged. Export a JSON backup before deployment as usual.
