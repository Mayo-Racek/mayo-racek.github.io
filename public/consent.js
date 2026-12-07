/*
 * consent.js: first-party consent for mayoracek.com.
 * Groups follow the familiar OneTrust IDs and map to Google Consent Mode v2:
 *   C0001 strictly necessary (always on)  → security_storage
 *   C0002 performance / analytics        → analytics_storage
 *   C0003 functional                      → functionality_storage, personalization_storage
 *   C0004 targeting / advertising         → ad_storage, ad_user_data, ad_personalization
 * The only storage is the strictly necessary mr_consent cookie holding the choice.
 * Default state is set inline in <head> (consentBootstrap in src/lib/site.mjs).
 */
(() => {
  'use strict';

  const script = document.currentScript;
  const VERSION = (script && script.dataset.version) || '1';
  const USED = ((script && script.dataset.groups) || 'C0002').split(',').filter(Boolean);
  const COOKIE = 'mr_consent';
  const MAX_AGE = 60 * 60 * 24 * 180; // ask again after six months
  const MODE_MAP = {
    C0002: ['analytics_storage'],
    C0003: ['functionality_storage', 'personalization_storage'],
    C0004: ['ad_storage', 'ad_user_data', 'ad_personalization']
  };
  const GROUPS = {
    C0001: { title: 'Strictly necessary', text: 'Remembers this choice for six months in one first-party cookie (mr_consent). Always on.' },
    C0002: { title: 'Analytics', text: 'Page views, clicks and engaged reading time, measured with my own aether.js and stored in my own Google Cloud project. No Google Analytics, no ads, nothing sold or shared.' },
    C0003: { title: 'Functional', text: 'Embedded content such as videos from third-party platforms.' },
    C0004: { title: 'Advertising', text: 'Measuring and personalising ads on other platforms.' }
  };
  const gpc = navigator.globalPrivacyControl === true;

  window.dataLayer = window.dataLayer || [];
  const gtag = typeof window.gtag === 'function' ? window.gtag : function () { window.dataLayer.push(arguments); };
  const current = window.mrConsent || { version: VERSION, groups: ['C0001'], stored: false, activeGroups: ',C0001,' };

  function modeState(groups) {
    const state = { security_storage: 'granted' };
    Object.keys(MODE_MAP).forEach(group => MODE_MAP[group].forEach(type => {
      state[type] = groups.includes(group) ? 'granted' : 'denied';
    }));
    return state;
  }

  function save(groups, action, source) {
    let chosen = ['C0001', ...USED.filter(g => groups.includes(g))];
    if (gpc) chosen = chosen.filter(g => g !== 'C0004'); // Global Privacy Control: no advertising
    const value = new URLSearchParams({ v: VERSION, g: chosen.join(','), t: String(Math.floor(Date.now() / 1000)) }).toString();
    document.cookie = COOKIE + '=' + encodeURIComponent(value) + '; Max-Age=' + MAX_AGE + '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    Object.assign(current, { groups: chosen, stored: true, activeGroups: ',' + chosen.join(',') + ',' });
    window.mrConsent = current;
    gtag('consent', 'update', modeState(chosen));
    window.dataLayer.push({
      event: 'consentUpdated',
      consent: { schemaVersion: '1.0.0', activeGroups: current.activeGroups, action, source }
    });
    window.dispatchEvent(new CustomEvent('mrconsentchange', { detail: { groups: chosen.slice() } }));
  }

  /* ---------- UI ---------- */
  const banner = document.createElement('section');
  banner.className = 'consent-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Privacy choices');
  banner.hidden = true;
  banner.innerHTML =
    '<p class="consent-title">Privacy choices</p>' +
    '<p class="consent-text">I measure which articles are useful with my own first-party analytics. No Google Analytics, no ads, nothing sold. It only runs if you allow it.</p>' +
    (gpc ? '<p class="consent-note">Global Privacy Control detected: advertising stays off.</p>' : '') +
    '<div class="consent-actions"><button type="button" class="consent-btn" data-consent="reject">Reject all</button>' +
    '<button type="button" class="consent-btn" data-consent="accept">Accept all</button>' +
    '<button type="button" class="consent-link" data-consent="customize">Customize</button></div>';

  const dialog = document.createElement('div');
  dialog.className = 'consent-dialog';
  dialog.hidden = true;
  dialog.innerHTML =
    '<div class="consent-backdrop" data-consent="close"></div>' +
    '<div class="consent-panel" role="dialog" aria-modal="true" aria-labelledby="consent-dialog-title" tabindex="-1">' +
    '<div class="consent-panel-head"><h2 id="consent-dialog-title">Cookie settings</h2><button type="button" class="consent-close" data-consent="close" aria-label="Close">×</button></div>' +
    '<div class="consent-groups">' +
    ['C0001', ...USED].map(id => {
      const g = GROUPS[id];
      const locked = id === 'C0001' || (gpc && id === 'C0004');
      return '<label class="consent-group"><span class="consent-group-copy"><span class="consent-group-title">' + g.title +
        ' <code>' + id + '</code></span><span class="consent-group-text">' + g.text + '</span></span>' +
        '<input type="checkbox" class="consent-switch" data-group="' + id + '"' + (locked ? ' disabled' : '') +
        (id === 'C0001' ? ' checked' : '') + ' role="switch"></label>';
    }).join('') +
    '</div><div class="consent-actions consent-panel-actions"><button type="button" class="consent-btn" data-consent="reject">Reject all</button>' +
    '<button type="button" class="consent-btn" data-consent="save">Save choices</button>' +
    '<button type="button" class="consent-btn" data-consent="accept">Accept all</button></div></div>';

  let lastFocus = null;

  function syncSwitches() {
    dialog.querySelectorAll('.consent-switch').forEach(input => {
      const id = input.getAttribute('data-group');
      input.checked = id === 'C0001' || current.groups.includes(id);
    });
  }

  function openDialog(trigger) {
    lastFocus = trigger || document.activeElement;
    syncSwitches();
    dialog.hidden = false;
    document.documentElement.classList.add('consent-dialog-open');
    dialog.querySelector('.consent-panel').focus();
  }

  function closeDialog() {
    dialog.hidden = true;
    document.documentElement.classList.remove('consent-dialog-open');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function hideBanner() {
    banner.hidden = true;
    document.documentElement.classList.remove('consent-banner-open');
  }

  function handle(action, source) {
    if (action === 'accept') save([...USED], 'acceptAll', source);
    else if (action === 'reject') save([], 'rejectAll', source);
    else if (action === 'save') {
      const groups = Array.from(dialog.querySelectorAll('.consent-switch:checked')).map(i => i.getAttribute('data-group'));
      save(groups, 'custom', source);
    }
    hideBanner();
    closeDialog();
  }

  banner.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('[data-consent]') : null;
    if (!button) return;
    const action = button.getAttribute('data-consent');
    if (action === 'customize') openDialog(button);
    else handle(action, 'banner');
  });
  dialog.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('[data-consent]') : null;
    if (!button) return;
    const action = button.getAttribute('data-consent');
    if (action === 'close') closeDialog();
    else handle(action, banner.hidden ? 'preferences' : 'banner');
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeDialog(); return; }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(dialog.querySelectorAll('button, input:not([disabled])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.querySelectorAll('[data-consent-open]').forEach(button => button.addEventListener('click', () => openDialog(button)));

  document.body.append(banner, dialog);
  if (!current.stored) {
    banner.hidden = false;
    document.documentElement.classList.add('consent-banner-open');
  }

  // Small API for other scripts and for testing in the console.
  window.mrConsentApi = Object.freeze({
    has: group => current.groups.includes(group),
    open: () => openDialog(),
    groups: () => current.groups.slice()
  });
})();
