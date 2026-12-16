/*
 * aether.js: first-party measurement SDK for mayoracek.com.
 *
 * - Sends nothing and sets nothing until consent group C0002 (analytics) is granted.
 * - Reads the existing first-party data layer; only allow-listed events leave the page.
 * - Adds Engaged Attention Time (EAT): time the page is visible, focused and recently used.
 * - Transport: navigator.sendBeacon (text/plain, no CORS preflight) to the first-party collector.
 * - Cookies after consent only: mr_aid (pseudonymous browser ID, 13 months) and
 *   mr_sid (session, 30 minutes sliding). Both are deleted when consent is withdrawn.
 */
(() => {
  'use strict';

  const script = document.currentScript;
  const ENDPOINT = script && script.dataset.endpoint;
  if (!ENDPOINT) return;

  const SDK_VERSION = '0.2.0';
  const ALLOWED = new Set([
    'pageViewed', 'consentUpdated', 'pageEngagement',
    'navigationClicked', 'navigationMenuOpened', 'ctaClicked', 'serviceSelected', 'articleSelected',
    'labProjectSelected', 'contentLinkClicked', 'socialLinkClicked', 'contactMethodSelected',
    'projectBriefStarted', 'projectBriefNeedSelected', 'projectBriefEmailPrepared', 'projectBriefCopied',
    'lifecycleStepSelected', 'resumeDownloadClicked', 'articleReadingStarted', 'articleReadingCompleted', 'codeCopied', 'xrayOpened', 'diagramViewed', 'githubRepositoryOpened', 'relatedArticleSelected'
  ]);
  const AID = 'mr_aid';
  const SID = 'mr_sid';
  const dl = window.dataLayer = window.dataLayer || [];

  let active = false;

  let queue = [];
  let flushTimer = 0;

  const granted = () => !!(window.mrConsent && window.mrConsent.groups && window.mrConsent.groups.includes('C0002'));
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const secure = location.protocol === 'https:' ? '; Secure' : '';

  function readCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
  }
  function writeCookie(name, value, maxAge) {
    document.cookie = name + '=' + encodeURIComponent(value) + '; Max-Age=' + maxAge + '; Path=/; SameSite=Lax' + secure;
  }
  function ids() {
    let aid = readCookie(AID);
    if (!aid) aid = uuid();
    writeCookie(AID, aid, 60 * 60 * 24 * 395);
    let sid = readCookie(SID);
    const isNew = !sid;
    if (!sid) sid = uuid();
    writeCookie(SID, sid, 60 * 30);
    return { aid, sid, isNew };
  }

  function enqueue(item) {
    if (!item || typeof item !== 'object' || typeof item.event !== 'string' || !ALLOWED.has(item.event)) return;
    const data = {};
    if (item.interaction) {
      data.interaction = {};
      for (const key of ['actionId','actionLocation','contentType','contentId','formId']) {
        const value = item.interaction[key];
        if (typeof value === 'string' && /^[a-zA-Z0-9._:-]{1,64}$/.test(value)) data.interaction[key] = value;
      }
    }
    if (item.event === 'pageEngagement' && item.engagement) {
      const { engagedMs, maxScrollPct } = item.engagement;
      if (!Number.isSafeInteger(engagedMs) || engagedMs < 0 || !Number.isInteger(maxScrollPct) || maxScrollPct < 0 || maxScrollPct > 100) return;
      data.engagement = { engagedMs, maxScrollPct };
    }
    queue.push({ name: item.event, event_id: uuid(), ts: Date.now(), data });
    if (queue.length >= 10) flush(); else if (!flushTimer) flushTimer = setTimeout(flush, 4000);
  }

  function flush() {
    clearTimeout(flushTimer);
    flushTimer = 0;
    if (!active || !granted() || !queue.length) return;
    const { aid, sid, isNew } = ids();
    const body = JSON.stringify({
      v: 1,
      sdk: SDK_VERSION,
      aid,
      sid,
      newSession: isNew,
      sentAt: Date.now(),
      consent: window.mrConsent ? window.mrConsent.activeGroups : '',
      page: {
        path: /^\/(?:about\/|contact\/|resume\/|blog\/(?:[a-z0-9-]+\/)?)?$/.test(location.pathname) ? location.pathname : '/other',
        referrerHost: document.referrer ? safeHost(document.referrer) : '',
        viewport: window.innerWidth + 'x' + window.innerHeight,
        language: navigator.language || ''
      },
      events: queue
    });
    queue = [];
    const blob = new Blob([body], { type: 'text/plain' });
    if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
      fetch(ENDPOINT, { method: 'POST', body, keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(() => {});
    }
  }

  function safeHost(url) {
    try { const host = new URL(url).hostname; return host === location.hostname ? '' : host; } catch (_) { return ''; }
  }

  /* ---------- Engaged Attention Time ---------- */
  const IDLE_AFTER = 10000;
  let engagedMs = 0;
  let maxScroll = 0;
  let lastActivity = Date.now();
  let lastTick = Date.now();

  const markActive = () => { lastActivity = Date.now(); };
  ['scroll', 'pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(type => window.addEventListener(type, markActive, { passive: true }));
  window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const depth = (window.scrollY + window.innerHeight) / Math.max(doc.scrollHeight, 1);
    maxScroll = Math.max(maxScroll, Math.min(100, Math.round(depth * 100)));
  }, { passive: true });
  setInterval(() => {
    const now = Date.now();
    const engaged = active && document.visibilityState === 'visible' && document.hasFocus() && now - lastActivity < IDLE_AFTER;
    if (engaged) engagedMs += Math.min(now - lastTick, 2000);
    lastTick = now;
  }, 1000);

  function reportEngagement() {
    if (!active || engagedMs < 1000) return;

    dl.push({ event: 'pageEngagement', engagement: { schemaVersion: '1.0.0', engagedMs, maxScrollPct: maxScroll } });
    engagedMs = 0;
    flush();
  }
  window.addEventListener('pagehide', () => { reportEngagement(); flush(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { reportEngagement(); flush(); } else lastTick = Date.now(); });

  /* ---------- Data layer observation ---------- */
  const originalPush = dl.push;
  dl.push = function () {
    const result = originalPush.apply(this, arguments);
    if (active && granted()) { for (let i = 0; i < arguments.length; i++) enqueue(arguments[i]); }
    return result;
  };

  function start() {
    if (active) return;
    active = true;
    lastTick = lastActivity = Date.now();
    engagedMs = maxScroll = 0;
    // Create a fresh observation. Never read history from a denied period.
    enqueue({ event: 'pageViewed' });
    flush();
  }
  function stop() {
    active = false;
    clearTimeout(flushTimer);
    flushTimer = engagedMs = maxScroll = 0;
    queue = [];
    writeCookie(AID, '', 0);
    writeCookie(SID, '', 0);
  }

  window.addEventListener('mrconsentchange', () => (granted() ? start() : stop()));
  if (granted()) start();
})();
