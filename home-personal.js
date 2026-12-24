(() => {
  'use strict';
  const GREETING_KEY = 'ravensNook.settings.greeting.v1';
  const FAV_KEY = 'ravensNook.favorites.v1';
  const RECENT_KEY = 'ravensNook.recent.v1';
  const read = key => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  };
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const greeting = document.getElementById('rn-home-greeting');
  const favorites = document.getElementById('rn-home-favorites');
  const recent = document.getElementById('rn-home-recent');

  function renderGreeting() {
    if (!greeting) return;
    const saved = (localStorage.getItem(GREETING_KEY) || '').trim();
    greeting.textContent = saved || "A quiet corner for the stories you create, the books you treasure, and the life you're building.";
  }
  function renderLinks() {
    if (favorites) {
      const items = read(FAV_KEY).slice(0, 8);
      favorites.innerHTML = items.length ? items.map(item => {
        const url = escapeHTML(item.url || '#');
        const icon = escapeHTML(item.icon || '✦');
        const label = escapeHTML(item.label || 'Saved favorite');
        const kind = item.item ? `<span class="home-quick-kind">${escapeHTML(item.kind || 'item')}</span>` : '';
        return `<a href="${url}"><span aria-hidden="true">${icon}</span><span>${label}</span>${kind}</a>`;
      }).join('') : '<p class="home-quick-empty">Favorite a page or an individual item and it will appear here.</p>';
    }
    if (recent) {
      const items = read(RECENT_KEY).filter(item => item && item.url).slice(0, 6);
      recent.innerHTML = items.length ? items.map(item =>
        `<a href="${escapeHTML(item.url)}"><span aria-hidden="true">${escapeHTML(item.icon || '✦')}</span><span>${escapeHTML(item.label || 'Recently opened space')}</span></a>`
      ).join('') : '<p class="home-quick-empty">Your recently visited spaces will appear here.</p>';
    }
  }
  function render() { renderGreeting(); renderLinks(); }
  render();
  window.addEventListener('storage', event => {
    if ([GREETING_KEY, FAV_KEY, RECENT_KEY].includes(event.key) || event.key === null) render();
  });
  window.addEventListener('pageshow', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
})();
