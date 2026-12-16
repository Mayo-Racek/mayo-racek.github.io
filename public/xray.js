/*
 * X-ray: a live, read-only view of window.dataLayer for visitors.
 * It only observes pushes made in this browser tab. It sends nothing and uses
 * no cookies or browser storage. Leaving the panel open across a same-site link
 * is carried in the URL fragment (#xray), which never reaches the server.
 */
(() => {
  'use strict';

  const dl = window.dataLayer = window.dataLayer || [];
  const MAX_ENTRIES = 60;
  const CONTRACT_URL = 'https://github.com/Mayo-Racek/mayo-racek.github.io/blob/main/docs/data-layer-contract.md';
  const entries = dl.map(item => ({ item, at: null }));
  let isOpen = false;
  let outline = false;
  let lastTrigger = null;

  // Observe future pushes without changing what is pushed.
  const originalPush = dl.push;
  dl.push = function () {
    const result = originalPush.apply(this, arguments);
    for (let i = 0; i < arguments.length; i++) record(arguments[i]);
    return result;
  };

  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function highlightJson(value) {
    let json;
    try { json = JSON.stringify(value, null, 2); } catch (_) { json = String(value); }
    if (json === undefined) json = String(value);
    const pattern = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)/g;
    let out = '';
    let last = 0;
    let match;
    while ((match = pattern.exec(json))) {
      out += esc(json.slice(last, match.index));
      last = match.index + match[0].length;
      if (match[1]) out += '<span class="tok-' + (match[2] ? 'key' : 'string') + '">' + esc(match[1]) + '</span>' + (match[2] ? esc(match[2]) : '');
      else if (match[3]) out += '<span class="tok-keyword">' + match[3] + '</span>';
      else out += '<span class="tok-number">' + match[4] + '</span>';
    }
    return out + esc(json.slice(last));
  }

  function describeEntry(item) {
    if (!item || typeof item !== 'object') return { name: 'push', meta: '' };
    const name = typeof item.event === 'string' ? item.event : (item[0] !== undefined ? 'gtag:' + item[0] : 'push');
    const parts = [];
    if (item.page) parts.push('<b>' + esc(item.page.pageType || 'page') + '</b> ' + esc(item.page.pagePath || ''));
    const i = item.interaction;
    if (i) {
      if (i.actionLocation) parts.push('<b>' + esc(i.actionLocation) + '</b>');
      if (i.actionId) parts.push(esc(i.actionId));
      if (i.targetPath) parts.push('→ ' + esc(i.targetPath));
    }
    if (item.activity && item.activity.name) parts.push('· ' + esc(item.activity.name) + (item.activity.status ? ' (' + esc(item.activity.status) + ')' : ''));
    return { name, meta: parts.join(' ') };
  }

  /* ---------- UI ---------- */
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'xray-fab';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'xray-panel');
  fab.setAttribute('aria-label', 'X-ray: show what this site measures');
  fab.innerHTML = '<span class="xray-fab-icon" aria-hidden="true">{ }</span><span class="xray-fab-label">dataLayer</span><span class="xray-count" aria-hidden="true">0</span>';
  const countEl = fab.querySelector('.xray-count');

  const panel = document.createElement('section');
  panel.className = 'xray-panel';
  panel.id = 'xray-panel';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'xray-title');
  panel.innerHTML =
    '<div class="xray-head"><span class="xray-live" aria-hidden="true"></span>' +
    '<h2 id="xray-title">Live <code>dataLayer</code></h2>' +
    '<button class="xray-close" type="button" aria-label="Close X-ray">×</button></div>' +
    '<p class="xray-intro">What this site measures, as it happens. The panel only reads <code>window.dataLayer</code> in your browser and sends nothing. ' +
    '<a href="' + CONTRACT_URL + '" target="_blank" rel="noopener noreferrer" data-track-ignore>Read the event contract</a></p>' +
    '<div class="xray-tools"><button class="xray-tool" type="button" aria-pressed="false" data-xray-outline>Highlight tracked elements</button>' +
    '<button class="xray-tool" type="button" data-xray-clear>Clear</button></div>' +
    '<ol class="xray-list" aria-live="polite" aria-relevant="additions"></ol>' +
    '<div class="xray-foot">Click any link or use the contact form to see its event. <kbd>Esc</kbd> closes.</div>';
  const list = panel.querySelector('.xray-list');
  const closeButton = panel.querySelector('.xray-close');
  const outlineButton = panel.querySelector('[data-xray-outline]');

  const tip = document.createElement('div');
  tip.className = 'xray-tip';
  tip.setAttribute('aria-hidden', 'true');

  function updateCount(bump) {
    countEl.textContent = String(entries.length);
    if (bump) {
      countEl.classList.remove('bump');
      void countEl.offsetWidth;
      countEl.classList.add('bump');
    }
  }

  function renderEntry(entry, fresh) {
    if (entry.carried) {
      const li = document.createElement('li');
      li.className = 'xray-item is-carried';
      li.innerHTML = '<div class="xray-carried"><span class="xray-event">' + esc(entry.carried.event) + '</span><span class="xray-time">prev page</span>' +
        '<span class="xray-meta">Pushed on the page you came from' + (entry.carried.actionId ? ' · ' + esc(entry.carried.actionId) : '') + '</span></div>';
      return li;
    }
    const { name, meta } = describeEntry(entry.item);
    const li = document.createElement('li');
    li.className = 'xray-item' + (fresh ? ' is-new' : '');
    const time = entry.at === null ? 'load' : '+' + (entry.at / 1000).toFixed(1) + 's';
    li.innerHTML = '<details><summary><span class="xray-event">' + esc(name) + '</span><span class="xray-time">' + time + '</span>' +
      (meta ? '<span class="xray-meta">' + meta + '</span>' : '') + '</summary><pre>' + highlightJson(entry.item) + '</pre></details>';
    return li;
  }

  function renderAll() {
    list.innerHTML = '';
    if (!entries.length) {
      list.innerHTML = '<li class="xray-empty">No events yet. Click a link to see one appear.</li>';
      return;
    }
    for (let i = entries.length - 1; i >= 0; i--) list.appendChild(renderEntry(entries[i], false));
    const first = list.querySelector('details');
    if (first) first.open = true;
  }

  function record(item) {
    const entry = { item, at: performance.now() };
    entries.push(entry);
    if (entries.length > MAX_ENTRIES) entries.shift();
    updateCount(true);
    if (!isOpen) return;
    const empty = list.querySelector('.xray-empty');
    if (empty) empty.remove();
    list.querySelectorAll('details[open]').forEach(d => { d.open = false; });
    const li = renderEntry(entry, true);
    li.querySelector('details').open = true;
    list.prepend(li);
    while (list.children.length > MAX_ENTRIES) list.lastElementChild.remove();
    list.scrollTop = 0;
  }

  function open(trigger, focus) {
    if (trigger && !isOpen) window.siteAnalytics?.track('xrayOpened', {
      actionId: 'inspectEvents', actionLocation: trigger === fab ? 'floating' : trigger.closest('footer') ? 'footer' : 'homeWriting'
    });
    lastTrigger = trigger || null;
    isOpen = true;
    renderAll();
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    if (focus !== false) panel.focus({ preventScroll: true });
  }

  function close() {
    isOpen = false;
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    setOutline(false);
    const target = lastTrigger && document.contains(lastTrigger) ? lastTrigger : fab;
    target.focus({ preventScroll: true });
  }

  function setOutline(on) {
    outline = on;
    document.documentElement.classList.toggle('xray-outline', on);
    outlineButton.setAttribute('aria-pressed', String(on));
    if (!on) tip.classList.remove('is-visible');
  }

  /* ---------- Tooltip for highlighted elements ---------- */
  function tipFor(target) {
    if (panel.contains(target)) return '';
    if (target.matches('#project-brief select')) return '<b>projectBriefNeedSelected</b> on change';
    if (target.matches('#project-brief textarea')) return '<b>projectBriefStarted</b> on first focus · text is never captured';
    const link = target.closest('a[href]');
    const api = window.siteAnalytics;
    if (!link || !api || typeof api.describe !== 'function') return '';
    const info = api.describe(link);
    if (!info) return '';
    return '<b>' + esc(info.event) + '</b><br>' + esc(info.actionLocation) + ' · ' + esc(info.actionId);
  }

  document.addEventListener('pointerover', event => {
    if (!outline || !(event.target instanceof Element)) return;
    const html = tipFor(event.target);
    if (!html) { tip.classList.remove('is-visible'); return; }
    tip.innerHTML = html;
    tip.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('pointermove', event => {
    if (!outline || !tip.classList.contains('is-visible')) return;
    const x = Math.min(event.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
    const y = event.clientY + 18 + tip.offsetHeight > window.innerHeight ? event.clientY - tip.offsetHeight - 12 : event.clientY + 18;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }, { passive: true });

  /* ---------- Keep the panel open across same-site navigation ---------- */
  document.addEventListener('click', event => {
    if (!isOpen || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || panel.contains(link) || link.hasAttribute('download')) return;
    if (link.target && link.target !== '_self') return;
    let url;
    try { url = new URL(link.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || /\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    event.preventDefault();
    // Carry only the last event name and action ID (sanitised) so the next page can show the path.
    const last = entries.length ? entries[entries.length - 1].item : null;
    const clean = value => String(value || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48);
    const carried = last && typeof last.event === 'string' ? clean(last.event) + (last.interaction && last.interaction.actionId ? '.' + clean(last.interaction.actionId) : '') : '';
    url.hash = 'xray' + (carried ? '=' + carried : '');
    // A short pause lets the visitor see the event this click produced.
    setTimeout(() => { location.href = url.href; }, 700);
  });

  /* ---------- Wire up ---------- */
  fab.addEventListener('click', () => open(fab));
  closeButton.addEventListener('click', close);
  outlineButton.addEventListener('click', () => setOutline(!outline));
  panel.querySelector('[data-xray-clear]').addEventListener('click', () => {
    entries.length = 0;
    updateCount(false);
    renderAll();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen) close();
  });
  document.querySelectorAll('[data-xray-open]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => open(button));
  });

  // Hide the floating trigger while the footer (which has its own trigger) is visible.
  const footer = document.querySelector('.site-footer');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      fab.style.visibility = entry.isIntersecting ? 'hidden' : '';
    }).observe(footer);
  }

  document.body.append(fab, panel, tip);
  updateCount(false);

  const carriedMatch = location.hash.match(/^#xray(?:=([A-Za-z0-9_-]{1,48})(?:\.([A-Za-z0-9_-]{1,48}))?)?$/);
  if (carriedMatch) {
    if (carriedMatch[1]) {
      entries.unshift({ item: null, at: null, carried: { event: carriedMatch[1], actionId: carriedMatch[2] || '' } });
      updateCount(false);
    }
    history.replaceState(null, '', location.pathname + location.search);
    open(null, false);
  }
})();
