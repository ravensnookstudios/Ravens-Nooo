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
    readingRecords: 'ravensNook.reading.records.v1',
    readingChallenges: 'ravensNook.reading.challenges.v1',
    events: 'ravensNook.calendar.events.v1',
    tasks: 'ravensNook.calendar.tasks.v1',
    importantDates: 'ravensNook.calendar.importantDates.v1',
    habits: 'ravensNook.calendar.habits.v1',
    timeFormat: 'ravensNook.calendar.timeFormat.v1',
    writing: 'ravensNook.writing.projects.v1',
    characters: 'ravensNook.characters.v1',
    lore: 'ravensNook.lore.v1',
    loreNotebooks: 'ravensNook.lore.notebooks.v1',
    mindMoods: 'ravensNook.mind.moods.v1',
    mindJournals: 'ravensNook.mind.journals.v1',
    mindShadows: 'ravensNook.mind.shadows.v1',
    mindNotebooks: 'ravensNook.mind.notebooks.v1',
    mindNotes: 'ravensNook.mind.notes.v1',
    mindMoodLibrary: 'ravensNook.mind.moodLibrary.v1',
    householdProfiles: 'ravensNook.household.profiles.v1',
    householdEvents: 'ravensNook.household.events.v1',
    householdShopping: 'ravensNook.household.shopping.v1',
    householdInventory: 'ravensNook.household.inventory.v1',
    householdRecipes: 'ravensNook.household.recipes.v1',
    householdMeals: 'ravensNook.household.meals.v1',
    householdPrep: 'ravensNook.household.prep.v1',
    witchEntries: 'ravensNook.witch.entries.v1',
    witchPractice: 'ravensNook.witch.practice.v1',
    collegeTerms: 'ravensNook.college.terms.v1',
    collegeCourses: 'ravensNook.college.courses.v1',
    collegeAssignments: 'ravensNook.college.assignments.v1',
    collegeReadings: 'ravensNook.college.readings.v1',
    collegeProjects: 'ravensNook.college.projects.v1',
    collegeGrades: 'ravensNook.college.grades.v1',
    favorites: 'ravensNook.favorites.v1',
    reminders: 'ravensNook.reminders.v1',
    recent: 'ravensNook.recent.v1',
    familiars: 'ravensNook.familiars.v1'
  };
  if (!window.supabase || !window.supabase.createClient) {
    console.error('Raven\'s Nook cloud: Supabase library did not load.');
    return;
  }
  const REMEMBER_KEY = 'ravensNook.cloud.rememberDevice.v1';
  // Remembered sessions use localStorage and survive browser/app restarts.
  // Unchecked sessions use sessionStorage and end when the browser session ends.
  const rememberOnDevice = localStorage.getItem(REMEMBER_KEY) !== 'false';
  const authStorage = rememberOnDevice ? window.localStorage : window.sessionStorage;
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: authStorage }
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
  style.textContent += `
    #rn-cloud .rn-remember{display:flex;align-items:center;gap:8px;color:#d8d0bd;font-size:12px;margin:2px 0}
    #rn-cloud .rn-remember input{width:17px;min-height:17px;accent-color:#b99a65;margin:0}
  `;
  document.head.appendChild(style);
  const host = document.createElement('section');
  host.id = 'rn-cloud';
  host.innerHTML = `<details><summary><span>☁ The Nook's Cloud Sync</span><span class="rn-state" id="rn-cloud-state">Not signed in</span></summary>
    <div class="rn-body"><p class="rn-note">Sign in to sync this browser with your private Raven's Nook cloud account. Your existing local data is kept.</p>
    <div id="rn-auth"><input id="rn-email" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address"><input id="rn-password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><label class="rn-remember"><input id="rn-remember" type="checkbox" checked> <span>Stay signed in on this device</span></label><div class="rn-actions"><button id="rn-signin" type="button">Sign in</button><button id="rn-signup" type="button">Create account</button><button id="rn-reset" type="button">Reset password</button></div></div>
    <div id="rn-account" hidden><div class="rn-user" id="rn-user"></div><div class="rn-actions"><button id="rn-sync" type="button">Sync now</button><button id="rn-signout" type="button">Sign out</button></div></div>
    <p class="rn-msg" id="rn-cloud-message" role="status" aria-live="polite"></p>
    <p class="rn-meta" id="rn-cloud-last-sync">Last successful sync: Not recorded in this browser</p>
    <p class="rn-counts" id="rn-cloud-counts"></p>
    <p class="rn-note">Changes merge by item ID. Only changed collections are written back to reduce unnecessary storage usage. Items with explicit updatedAt/updated_at timestamps use the newest version; older entries without timestamps use this browser's copy. Deletions are tracked and shared across browsers. Keep your JSON backup as an additional safeguard.</p></div></details>`;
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
  const rememberControl = () => {
    const control = $('rn-remember');
    if (!control) return;
    control.checked = localStorage.getItem(REMEMBER_KEY) !== 'false';
    control.addEventListener('change', () => {
      localStorage.setItem(REMEMBER_KEY, control.checked ? 'true' : 'false');
      message(control.checked
        ? 'Stay signed in is enabled for your next sign-in on this device.'
        : 'Stay signed in is off. Your next sign-in will last only for this browser session.');
      // The storage backend is selected when Supabase is initialized. Reload while
      // signed out so the next authentication uses the selected storage safely.
      setTimeout(() => location.reload(), 900);
    });
  };
  rememberControl();
  const setBusy = busy => host.querySelectorAll('button').forEach(b => b.disabled = busy);
  let currentUser = null, syncing = false, queued = false, timer = null, suppress = false;
  // Expose the precise sync phase in the UI when a browser storage write fails.
  let syncStage = 'Preparing sync';
  const originalSetItem = Storage.prototype.setItem;
  const TOMBSTONE_PREFIX = 'ravensNook.cloud.deleted.v1.';
  const previousLocal = new Map();

  function parseCollection(raw) {
    try { const value = JSON.parse(raw || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function idsOf(items) {
    return new Set((Array.isArray(items) ? items : []).filter(x => x && x.id != null).map(x => String(x.id)));
  }
  function readTombstones(name) {
    try {
      const value = JSON.parse(localStorage.getItem(TOMBSTONE_PREFIX + name) || '[]');
      return Array.isArray(value) ? [...new Set(value.map(String))] : [];
    } catch { return []; }
  }
  function writeTombstones(name, ids) {
    originalSetItem.call(localStorage, TOMBSTONE_PREFIX + name, JSON.stringify([...new Set(ids.map(String))]));
  }
  // Track removals made by the app's existing localStorage-based delete flows.
  Object.entries(DATA_KEYS).forEach(([name, key]) => {
    if (name !== 'timeFormat') previousLocal.set(key, parseCollection(localStorage.getItem(key)));
  });
  Storage.prototype.setItem = function(key, value) {
    originalSetItem.call(this, key, value);
    if (this !== localStorage || suppress || !Object.values(DATA_KEYS).includes(String(key))) return;
    const name = Object.keys(DATA_KEYS).find(k => DATA_KEYS[k] === String(key));
    if (name && name !== 'timeFormat') {
      const before = idsOf(previousLocal.get(key) || []);
      const afterItems = parseCollection(String(value));
      const after = idsOf(afterItems);
      const removed = [...before].filter(id => !after.has(id));
      if (removed.length) writeTombstones(name, [...readTombstones(name), ...removed]);
      previousLocal.set(key, afterItems);
    }
    if (currentUser) scheduleSync();
  };

  function readLocal(name) {
    const raw = localStorage.getItem(DATA_KEYS[name]);
    if (name === 'timeFormat') return raw === '24' ? '24' : '12';
    return parseCollection(raw);
  }
  function mergeItems(local, cloud, deletedIds) {
    const map = new Map();
    (Array.isArray(cloud) ? cloud : []).forEach((item, i) => {
      if (item && item.id != null) map.set(String(item.id), item);
      else map.set(`cloud-${i}`, item);
    });
    (Array.isArray(local) ? local : []).forEach((item, i) => {
      if (item && item.id != null) map.set(String(item.id), item);
      else map.set(`local-${i}`, item);
    });
    const deleted = new Set(deletedIds.map(String));
    return [...map.entries()].filter(([id]) => !deleted.has(id)).map(([, item]) => item);
  }
  function itemVersion(item) {
    const value = item && (item.updatedAt || item.updated_at || item.modifiedAt || item.modified_at);
    const time = value ? Date.parse(value) : NaN;
    return Number.isFinite(time) ? time : null;
  }
  function mergeItemsWithVersions(local, cloud, deletedIds) {
    const map = new Map();
    (Array.isArray(cloud) ? cloud : []).forEach((item, i) => {
      const id = item && item.id != null ? String(item.id) : `cloud-${i}`;
      map.set(id, item);
    });
    (Array.isArray(local) ? local : []).forEach((item, i) => {
      const id = item && item.id != null ? String(item.id) : `local-${i}`;
      const prior = map.get(id);
      if (!prior) map.set(id, item);
      else {
        const a = itemVersion(item), b = itemVersion(prior);
        // Prefer the newest explicit item timestamp. Legacy items without timestamps
        // retain the previous Stage 16 rule: the syncing browser's copy wins.
        map.set(id, a !== null && b !== null && b > a ? prior : item);
      }
    });
    const deleted = new Set(deletedIds.map(String));
    return [...map.entries()].filter(([id]) => !deleted.has(id)).map(([, item]) => item);
  }

  function dedupeFavorites(items) {
    const seen = new Set(), result = [];
    for (const item of (Array.isArray(items) ? items : [])) {
      let identity;
      if (item && item.key != null && String(item.key)) identity = `item:${String(item.key)}`;
      else if (item && item.item && item.url && item.itemId != null) identity = `item:${item.url}:${item.itemId}`;
      else if (item && !item.item && item.url) identity = `page:${item.url}`;
      else identity = `raw:${JSON.stringify(item)}`;
      if (seen.has(identity)) continue;
      seen.add(identity); result.push(item);
    }
    return result;
  }

  // Recently opened spaces are navigation metadata, not user-authored records.
  // Keep only the small fields used by the home screen and quick-access menu.
  // This prevents malformed/oversized cloud payloads from exhausting Safari storage.
  function normalizeRecent(items) {
    const byUrl = new Map();
    for (const item of (Array.isArray(items) ? items : [])) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const url = typeof item.url === 'string' ? item.url.trim().slice(0, 500) : '';
      if (!url || /^(?:javascript|data|vbscript):/i.test(url)) continue;
      const clean = {
        url,
        label: typeof item.label === 'string' ? item.label.slice(0, 120) : 'Recently opened space',
        icon: typeof item.icon === 'string' ? item.icon.slice(0, 20) : '✦',
        at: typeof item.at === 'string' ? item.at.slice(0, 50) : ''
      };
      const prior = byUrl.get(url);
      const cleanTime = Date.parse(clean.at);
      const priorTime = prior ? Date.parse(prior.at) : NaN;
      if (!prior || (Number.isFinite(cleanTime) && (!Number.isFinite(priorTime) || cleanTime > priorTime))) {
        byUrl.set(url, clean);
      }
    }
    return [...byUrl.values()]
      .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0))
      .slice(0, 8);
  }


  async function syncAll() {
    if (!currentUser || syncing) { queued = true; return; }
    syncing = true; setBusy(true); state('Syncing…'); message('Checking cloud data and syncing only collections that have changed…');
    syncStage = 'Reading cloud records';
    try {
      const { data: rows, error: readError } = await client.from(TABLE).select('data_type,item_id,payload,updated_at').eq('user_id', currentUser.id);
      if (readError) throw readError;
      const cloudMap = new Map((rows || []).filter(row => row.item_id === 'collection').map(row => [row.data_type, row.payload]));
      const merged = {}, mergedTombstones = {}, changedRecords = [];
      for (const name of Object.keys(DATA_KEYS)) {
        const rawLocal = readLocal(name), remotePayload = cloudMap.get(name);
        const local = name === 'recent' ? normalizeRecent(rawLocal) : rawLocal;
        const rawRemote = name === 'timeFormat'
          ? (remotePayload && remotePayload.value === '24' ? '24' : '12')
          : (remotePayload && Array.isArray(remotePayload.items) ? remotePayload.items : []);
        const remote = name === 'recent' ? normalizeRecent(rawRemote) : rawRemote;
        if (name === 'timeFormat') {
          merged[name] = local === '24' ? '24' : remote;
        } else {
          const deleted = [...new Set([...readTombstones(name), ...(remotePayload && Array.isArray(remotePayload.deletedIds) ? remotePayload.deletedIds.map(String) : [])])];
          mergedTombstones[name] = deleted;
          merged[name] = name === 'favorites'
            ? dedupeFavorites(mergeItemsWithVersions(local, remote, deleted))
            : name === 'recent'
              ? normalizeRecent([...remote, ...local])
              : mergeItemsWithVersions(local, remote, deleted);
        }
        const nextPayload = name === 'timeFormat'
          ? { value: merged[name] }
          : { items: merged[name], deletedIds: mergedTombstones[name] || [] };
        if (JSON.stringify(remotePayload ?? null) !== JSON.stringify(nextPayload)) {
          changedRecords.push({ user_id: currentUser.id, data_type: name, item_id: 'collection', payload: nextPayload });
        }
      }
      syncStage = `Saving changed collections to the cloud (${changedRecords.length} changed)`;
      if (changedRecords.length) {
        // Keep each Postgres statement small. A single large upsert containing
        // every changed collection can exceed Supabase's statement time limit.
        // If a batch still times out, split it further; upserts are idempotent.
        const isTimeout = error => {
          const detail = `${error?.message || ''} ${error?.details || ''} ${error?.hint || ''}`.toLowerCase();
          return error?.code === '57014' || error?.status === 504 ||
            /statement timeout|canceling statement|query timeout|timed out|timeout/i.test(detail);
        };
        const saveBatch = async records => {
          const names = records.map(record => record.data_type).join(', ');
          syncStage = `Saving cloud collection${records.length === 1 ? '' : 's'}: ${names}`;
          const { error: writeError } = await client.from(TABLE).upsert(records, { onConflict: 'user_id,data_type,item_id' });
          if (!writeError) return;
          if (isTimeout(writeError) && records.length > 1) {
            const middle = Math.ceil(records.length / 2);
            await saveBatch(records.slice(0, middle));
            await saveBatch(records.slice(middle));
            return;
          }
          const wrapped = new Error(`${names}: ${writeError.message || 'Cloud write failed'}`);
          wrapped.name = writeError.name || 'CloudWriteError';
          wrapped.code = writeError.code;
          throw wrapped;
        };
        const batchSize = 3;
        for (let i = 0; i < changedRecords.length; i += batchSize) {
          await saveBatch(changedRecords.slice(i, i + batchSize));
        }
      }
      syncStage = 'Preparing local browser updates';
      const localWrites = [];
      for (const [name, value] of Object.entries(merged)) {
        const key = DATA_KEYS[name];
        const next = name === 'timeFormat' ? value : JSON.stringify(value);
        if (localStorage.getItem(key) !== next) localWrites.push({ name, key, next, value });
      }
      suppress = true;
      try {
        for (const entry of localWrites) {
          syncStage = `Writing local collection: ${entry.name} (${entry.next.length} characters)`;
          originalSetItem.call(localStorage, entry.key, entry.next);
          if (entry.name !== 'timeFormat') previousLocal.set(entry.key, entry.value);
        }
        for (const [name, ids] of Object.entries(mergedTombstones)) {
          // Empty tombstone lists need no local key. Avoid creating dozens of
          // unnecessary keys on browsers with unusually restrictive storage.
          if (!ids.length) continue;
          const tombstoneKey = TOMBSTONE_PREFIX + name;
          const tombstoneValue = JSON.stringify(ids);
          if (localStorage.getItem(tombstoneKey) !== tombstoneValue) {
            syncStage = `Writing deletion markers: ${name} (${ids.length} IDs)`;
            originalSetItem.call(localStorage, tombstoneKey, tombstoneValue);
          }
        }
        syncStage = 'Writing the successful-sync timestamp';
        originalSetItem.call(localStorage, LAST_SYNC_KEY, new Date().toISOString());
      } finally { suppress = false; }
      showLastSync();
      const itemCount = Object.entries(merged).reduce((sum, [name, value]) => sum + (name === 'timeFormat' ? 0 : value.length), 0);
      const deletionCount = Object.values(mergedTombstones).reduce((sum, ids) => sum + ids.length, 0);
      $('rn-cloud-counts').textContent = `Cloud collections checked: ${Object.keys(DATA_KEYS).length} · Collections updated: ${changedRecords.length} · Saved entries merged: ${itemCount} · Deletions tracked: ${deletionCount}`;
      state('Synced'); message('Cloud sync complete. Unchanged collections were left untouched to reduce unnecessary storage writes. Local data was preserved and merged. Reload other open Nook tabs to show the latest data.');
      host.dispatchEvent(new CustomEvent('ravens-nook-cloud-synced'));
    } catch (err) {
      console.error('Raven\'s Nook cloud sync failed:', err);
      const detail = String(err && err.message || 'Unknown error');
      const errorType = String(err && err.name || 'UnknownError');
      const quota = /quota|storage.*exceed|exceed.*storage/i.test(detail) || /quota/i.test(errorType);
      state('Sync needs attention');
      const timedOut = /statement timeout|canceling statement|query timeout|timed out|timeout/i.test(detail);
      message(quota
        ? `Storage quota error during: ${syncStage}. (${errorType}: ${detail}) No local collection was deliberately cleared. Some cloud changes may already have been saved; keep this browser open and do not clear site data.`
        : timedOut
          ? `Cloud database timed out during: ${syncStage}. Smaller writes were attempted where possible. Some cloud collections may already have saved; local data was not intentionally cleared. Keep this browser open and retain your JSON backup.`
          : `Sync failed during: ${syncStage}. (${errorType}: ${detail}) Your local data has not been intentionally cleared.`);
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
