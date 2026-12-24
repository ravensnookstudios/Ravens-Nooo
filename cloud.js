/* The Raven's Nook — optional Supabase cloud sync.
   Local storage remains the working copy. Cloud records are private per authenticated user via RLS. */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://xfxxuekfoewcsgumwnym.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_dG9lOVDIcyw8LWUVZRsGZw_QBUmUMV4';
  const TABLE = 'ravens_nook_data';
  const LAST_SYNC_KEY = 'ravensNook.cloud.lastSuccessfulSync.v1';
  const DATA_KEYS = {
    books: 'ravensNook.books.v1',
    events: 'ravensNook.calendar.events.v1',
    tasks: 'ravensNook.calendar.tasks.v1',
    importantDates: 'ravensNook.calendar.importantDates.v1',
    habits: 'ravensNook.calendar.habits.v1',
    timeFormat: 'ravensNook.calendar.timeFormat.v1',
    writing: 'ravensNook.writing.projects.v1',
    characters: 'ravensNook.characters.v1',
    lore: 'ravensNook.lore.v1'
  };
  if (!window.supabase || !window.supabase.createClient) {
    console.error('Raven\'s Nook cloud: Supabase library did not load.');
    return;
  }
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.ravensNookSupabase = client;

  const style = document.createElement('style');
  style.textContent = `
    #rn-cloud{position:relative;z-index:20;margin:12px auto 0;width:min(100% - 32px,1120px);font:14px/1.45 system-ui,sans-serif;color:#eee8d8}
    #rn-cloud details{background:#172820;border:1px solid #756746;border-radius:14px;padding:10px 13px;box-shadow:0 8px 28px #0003}
    #rn-cloud summary{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:600;list-style:none}
    #rn-cloud summary::-webkit-details-marker{display:none}#rn-cloud .rn-state{color:#c9ad70;font-size:12px;font-weight:500}
    #rn-cloud .rn-body{padding-top:12px;display:grid;gap:9px}#rn-cloud input{box-sizing:border-box;width:100%;min-height:42px;padding:10px 12px;border:1px solid #655b43;border-radius:9px;background:#101b16;color:#fff;font:inherit}
    #rn-cloud button{min-height:40px;padding:8px 13px;border:1px solid #9b8658;border-radius:9px;background:#29382e;color:#f3ead7;font:inherit;cursor:pointer}
    #rn-cloud button:disabled{opacity:.55;cursor:wait}#rn-cloud .rn-actions{display:flex;flex-wrap:wrap;gap:8px}#rn-cloud .rn-note{font-size:12px;color:#c1c1b5;margin:0}#rn-cloud .rn-msg{font-size:13px;color:#e2c987;margin:0;overflow-wrap:anywhere}
    #rn-cloud .rn-user{font-size:12px;color:#c8c4b8;overflow-wrap:anywhere}
    #rn-cloud .rn-meta{font-size:12px;color:#bdb9aa;margin:0}#rn-cloud .rn-counts{font-size:12px;color:#d6c9a8;margin:0;overflow-wrap:anywhere}
  `;
  document.head.appendChild(style);
  const host = document.createElement('section');
  host.id = 'rn-cloud';
  host.innerHTML = `<details><summary><span>☁ The Nook's Cloud Sync</span><span class="rn-state" id="rn-cloud-state">Not signed in</span></summary>
    <div class="rn-body"><p class="rn-note">Sign in to sync this browser with your private Raven's Nook cloud account. Your existing local data is kept.</p>
    <div id="rn-auth"><input id="rn-email" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address"><input id="rn-password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><div class="rn-actions"><button id="rn-signin" type="button">Sign in</button><button id="rn-signup" type="button">Create account</button><button id="rn-reset" type="button">Reset password</button></div></div>
    <div id="rn-account" hidden><div class="rn-user" id="rn-user"></div><div class="rn-actions"><button id="rn-sync" type="button">Sync now</button><button id="rn-signout" type="button">Sign out</button></div></div>
    <p class="rn-msg" id="rn-cloud-message" role="status" aria-live="polite"></p>
    <p class="rn-meta" id="rn-cloud-last-sync">Last successful sync: Not recorded in this browser</p>
    <p class="rn-counts" id="rn-cloud-counts"></p>
    <p class="rn-note">First sign-in merges this browser's entries with cloud entries. Matching IDs use this browser's version. Keep your JSON backup as an additional safeguard.</p></div></details>`;
  const insert = () => {
    const bar = document.querySelector('.topbar');
    if (bar && bar.parentNode) bar.insertAdjacentElement('afterend', host);
    else document.body.prepend(host);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', insert, { once: true }); else insert();
  const $ = id => host.querySelector('#' + id);
  const state = text => { $('rn-cloud-state').textContent = text; };
  const message = text => { $('rn-cloud-message').textContent = text; };
  function showLastSync() {
    const raw = localStorage.getItem(LAST_SYNC_KEY);
    const date = raw ? new Date(raw) : null;
    $('rn-cloud-last-sync').textContent = date && !Number.isNaN(date.getTime())
      ? `Last successful sync on this browser: ${date.toLocaleString()}`
      : 'Last successful sync: Not recorded in this browser';
  }
  showLastSync();
  const setBusy = busy => host.querySelectorAll('button').forEach(b => b.disabled = busy);
  let currentUser = null, syncing = false, queued = false, timer = null, suppress = false;
  const originalSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function(key, value) {
    originalSetItem.call(this, key, value);
    if (this === localStorage && !suppress && currentUser && Object.values(DATA_KEYS).includes(String(key))) scheduleSync();
  };
  function readLocal(name) {
    const raw = localStorage.getItem(DATA_KEYS[name]);
    if (name === 'timeFormat') return raw === '24' ? '24' : '12';
    try { const parsed = JSON.parse(raw || '[]'); return Array.isArray(parsed) ? parsed : []; }
    catch { return []; }
  }
  function mergeById(local, cloud) {
    if (!Array.isArray(local) || !Array.isArray(cloud)) return local;
    const map = new Map();
    cloud.forEach((item, i) => map.set(item && item.id != null ? String(item.id) : `cloud-${i}`, item));
    local.forEach((item, i) => map.set(item && item.id != null ? String(item.id) : `local-${i}`, item));
    return [...map.values()];
  }
  async function syncAll() {
    if (!currentUser || syncing) { queued = true; return; }
    syncing = true; setBusy(true); state('Syncing…'); message('Checking cloud data and merging this browser safely…');
    try {
      const { data: rows, error: readError } = await client.from(TABLE).select('data_type,item_id,payload').eq('user_id', currentUser.id);
      if (readError) throw readError;
      const cloudMap = new Map((rows || []).map(row => [row.data_type, row.payload]));
      const merged = {};
      for (const name of Object.keys(DATA_KEYS)) {
        const local = readLocal(name), remotePayload = cloudMap.get(name);
        const remote = name === 'timeFormat' ? (remotePayload && remotePayload.value === '24' ? '24' : '12') : (remotePayload && Array.isArray(remotePayload.items) ? remotePayload.items : []);
        merged[name] = name === 'timeFormat' ? (local === '24' ? '24' : remote) : mergeById(local, remote);
      }
      const records = Object.entries(merged).map(([name, value]) => ({
        user_id: currentUser.id, data_type: name, item_id: 'collection',
        payload: name === 'timeFormat' ? { value } : { items: value }
      }));
      const { error: writeError } = await client.from(TABLE).upsert(records, { onConflict: 'user_id,data_type,item_id' });
      if (writeError) throw writeError;
      suppress = true;
      try {
        for (const [name, value] of Object.entries(merged)) originalSetItem.call(localStorage, DATA_KEYS[name], name === 'timeFormat' ? value : JSON.stringify(value));
        originalSetItem.call(localStorage, LAST_SYNC_KEY, new Date().toISOString());
      } finally { suppress = false; }
      showLastSync();
      const itemCount = Object.entries(merged).reduce((sum, [name, value]) => sum + (name === 'timeFormat' ? 0 : value.length), 0);
      $('rn-cloud-counts').textContent = `Cloud collections checked: ${Object.keys(DATA_KEYS).length} · Saved entries merged: ${itemCount}`;
      state('Synced'); message('Cloud sync complete. Your local copy has been kept and merged. Reload any other open Nook tabs to show the latest data.');
      host.dispatchEvent(new CustomEvent('ravens-nook-cloud-synced'));
    } catch (err) {
      console.error('Raven\'s Nook cloud sync failed:', err);
      state('Sync needs attention'); message(`Sync could not complete: ${err.message || 'Unknown error'}. Your local data has not been intentionally cleared.`);
    } finally {
      syncing = false; setBusy(false);
      if (queued) { queued = false; scheduleSync(1200); }
    }
  }
  function scheduleSync(delay = 1800) {
    if (!currentUser) return;
    state('Changes waiting…'); clearTimeout(timer); timer = setTimeout(syncAll, delay);
  }
  async function refreshSession() {
    const { data: { session } } = await client.auth.getSession();
    updateSession(session);
    if (session) await syncAll();
  }
  function updateSession(session) {
    currentUser = session && session.user ? session.user : null;
    $('rn-auth').hidden = !!currentUser; $('rn-account').hidden = !currentUser;
    if (currentUser) { $('rn-user').textContent = `Signed in as ${currentUser.email || 'your account'}`; state('Signed in'); }
    else { $('rn-user').textContent = ''; state('Not signed in'); }
  }
  $('rn-signin').addEventListener('click', async () => {
    const email = $('rn-email').value.trim(), password = $('rn-password').value;
    if (!email || !password) return message('Enter your email address and password first.');
    setBusy(true); message('Signing in…');
    const { data, error } = await client.auth.signInWithPassword({ email, password }); setBusy(false);
    if (error) return message(error.message);
    updateSession(data.session); await syncAll();
  });
  $('rn-signup').addEventListener('click', async () => {
    const email = $('rn-email').value.trim(), password = $('rn-password').value;
    if (!email || password.length < 8) return message('Enter your email and a password with at least 8 characters.');
    setBusy(true); message('Creating your account…');
    const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } }); setBusy(false);
    if (error) return message(error.message);
    if (data.session) { updateSession(data.session); await syncAll(); }
    else message('Account created. Check your email to confirm your address, then return here and sign in.');
  });
  $('rn-reset').addEventListener('click', async () => {
    const email = $('rn-email').value.trim(); if (!email) return message('Enter your email address first.');
    setBusy(true); const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); setBusy(false);
    message(error ? error.message : 'If an account exists for that address, a password reset email has been sent.');
  });
  $('rn-sync').addEventListener('click', syncAll);
  $('rn-signout').addEventListener('click', async () => { setBusy(true); const { error } = await client.auth.signOut(); setBusy(false); if (error) return message(error.message); updateSession(null); message('Signed out. Your local data remains on this device.'); });
  client.auth.onAuthStateChange((_event, session) => { updateSession(session); });
  // Recheck after reconnecting or returning to an open tab. This is safe to repeat: syncAll merges by ID.
  window.addEventListener('online', () => { if (currentUser) scheduleSync(500); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && currentUser) scheduleSync(500); });
  window.addEventListener('storage', event => {
    if (currentUser && Object.values(DATA_KEYS).includes(event.key)) scheduleSync(700);
  });
  refreshSession();
})();
