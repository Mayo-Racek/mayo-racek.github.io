/*
 * First-party data layer contract for mayoracek.com
 * No cookies, browser storage, identifiers, tracking pixels or network requests.
 * Events are queued locally in window.dataLayer only.
 * GA4/other forwarding requires a separate, reviewed, consent-aware integration.
 */
(() => {
  'use strict';

  const schemaVersion = '1.1.0';
  const supportedEvents = new Set([
    'navigationClicked',
    'navigationMenuOpened',
    'ctaClicked',
    'serviceSelected',
    'articleSelected',
    'labProjectSelected',
    'contentLinkClicked',
    'socialLinkClicked',
    'contactMethodSelected',
    'projectBriefStarted',
    'projectBriefNeedSelected',
    'projectBriefEmailPrepared',
    'projectBriefCopied',
    'lifecycleStepSelected',
    'resumeDownloadClicked', 'articleReadingStarted', 'articleReadingCompleted', 'codeCopied', 'xrayOpened', 'diagramViewed', 'githubRepositoryOpened', 'relatedArticleSelected'
  ]);

  // Optional semantic activity fields explain what happened without changing
  // the existing event names, interaction fields, or schemaVersion 1.1.0.
  // Values are deliberately fixed enums; visitor-supplied text never enters them.
  const activityByEvent = Object.freeze({
    navigationClicked:     ['navigateSite', 'navigation', 'intent'],
    navigationMenuOpened:  ['openMenu', 'navigation', 'opened'],
    ctaClicked:            ['followLink', 'navigation', 'intent'],
    serviceSelected:       ['exploreService', 'navigation', 'intent'],
    articleSelected:       ['openArticle', 'reading', 'intent'],
    labProjectSelected:    ['exploreLabProject', 'navigation', 'intent'],
    contentLinkClicked:    ['followContentLink', 'reading', 'intent'],
    socialLinkClicked:     ['openSocialProfile', 'profile', 'intent'],
    contactMethodSelected: ['chooseContactMethod', 'contact', 'intent'],
    projectBriefStarted:   ['startContactMessage', 'contact', 'started'],
    projectBriefNeedSelected: ['chooseContactTopic', 'contact', 'selected'],
    projectBriefEmailPrepared: ['prepareContactEmail', 'contact', 'prepared'],
    projectBriefCopied:    ['copyContactMessage', 'contact', 'copied'],
    lifecycleStepSelected: ['exploreDataLifecycle', 'navigation', 'selected'],
    articleReadingStarted: ['articleReadingStarted', 'reading', 'observed'],
    articleReadingCompleted: ['articleReadingCompleted', 'reading', 'observed'],
    codeCopied: ['codeCopied', 'reading', 'observed'],
    xrayOpened: ['xrayOpened', 'reading', 'observed'],
    diagramViewed: ['diagramViewed', 'reading', 'observed'],
    githubRepositoryOpened: ['githubRepositoryOpened', 'reading', 'intent'],
    relatedArticleSelected: ['relatedArticleSelected', 'reading', 'intent'],
    resumeDownloadClicked: ['downloadResume', 'profile', 'intent']
  });
  const activityByActionId = Object.freeze({
    heroReadBlog: 'readBlog',
    heroAboutMe: 'readAbout',
    homeAllArticles: 'browseArticles',
    aboutDownloadResume: 'downloadResume',
    resumeHeroDownload: 'downloadResume',
    resumeBottomDownload: 'downloadResume'
  });
  function describeActivity(eventName, actionId) {
    const definition = activityByEvent[eventName];
    if (!definition) return null;
    return {
      name: eventName === 'ctaClicked' && Object.prototype.hasOwnProperty.call(activityByActionId, actionId)
        ? activityByActionId[actionId] : definition[0],
      category: definition[1],
      status: definition[2]
    };
  }

  // Never allow free-text inputs (such as brief details, company name or email)
  // to be passed into the event schema.
  function token(value) {
    return String(value == null ? '' : value)
      .slice(0, 96)
      .replace(/[^a-zA-Z0-9:/._-]/g, '')
      .slice(0, 64);
  }

  function targetPath(href) {
    if (!href || href.charAt(0) === '#') return null;
    try {
      const target = new URL(href, window.location.href);
      if (target.protocol !== 'https:' && target.protocol !== 'http:') return null;
      if (target.origin === window.location.origin) return target.pathname;
      return target.hostname;
    } catch (_) {
      return null;
    }
  }

  function track(eventName, fields) {
    if (!supportedEvents.has(eventName)) return false;
    const input = fields || {};
    const interaction = {
      actionId: token(input.actionId) || null,
      actionLocation: token(input.actionLocation) || null,
      targetPath: targetPath(input.targetPath) || null,
      contentType: token(input.contentType) || null,
      contentId: token(input.contentId) || null,
      formId: token(input.formId) || null
    };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, schemaVersion, interaction,
      activity: describeActivity(eventName, interaction.actionId) });
    return true;
  }

  // Read-only preview of the event a link would raise. Used by the X-ray panel
  // to label tracked elements; it never pushes to the data layer.
  function describe(link) {
    if (!(link instanceof Element) || !link.matches('a[href]') || link.hasAttribute('data-track-ignore')) return null;
    return {
      event: eventForLink(link),
      actionId: idForLink(link),
      actionLocation: token(link.getAttribute('data-track-location')) || actionLocation(link)
    };
  }

  // Public interface for explicit events raised only after successful form actions.
  window.siteAnalytics = Object.freeze({ track, describe });

  function actionLocation(node) {
    if (node.closest('.hero')) return 'hero';
    if (node.closest('.site-header')) return 'header';
    if (node.closest('.site-footer')) return 'footer';
    if (node.closest('.services-section')) return 'homeServices';
    if (node.closest('.work-section')) return 'homeLab';
    if (node.closest('.blog-section')) return 'homeBlog';
    if (node.closest('.approach-section')) return 'homeApproach';
    if (node.closest('.contact-band')) return 'contactBand';
    if (node.closest('.contact-options')) return 'contactOptions';
    if (node.closest('.service-grid')) return 'servicesGrid';
    if (node.closest('.post-grid')) return 'blogGrid';
    return 'pageContent';
  }

  function eventForLink(link) {
    const explicit = link.getAttribute('data-track-event');
    if (explicit && supportedEvents.has(explicit)) return explicit;
    if (link.hostname === 'github.com' && link.pathname.split('/').filter(Boolean).length >= 2) return 'githubRepositoryOpened';
    if (link.closest('.article-series, article.blog-article') && link.pathname !== location.pathname && /^\/blog\/[^/]+\/$/.test(link.pathname) && link.origin === location.origin) return 'relatedArticleSelected';
    if (link.closest('.footer-social')) return 'socialLinkClicked';
    if (link.closest('.contact-options')) return 'contactMethodSelected';
    if (link.closest('.site-nav, .footer-links') || link.classList.contains('brand')) return 'navigationClicked';
    if (link.classList.contains('service-card')) return 'serviceSelected';
    if (link.classList.contains('post-card')) return 'articleSelected';
    if (link.classList.contains('lab-feature')) return 'labProjectSelected';
    if (link.matches('.btn, .nav-contact, .text-link, .section-link')) return 'ctaClicked';
    return 'contentLinkClicked';
  }

  function idForLink(link) {
    const explicit = link.getAttribute('data-track-id');
    if (explicit) return token(explicit);
    const href = link.getAttribute('href') || '';
    const target = targetPath(href);
    if (target) return token(target.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home');
    if (href.startsWith('mailto:')) return 'email';
    return 'link';
  }

  document.addEventListener('click', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const menuButton = target.closest('.menu-toggle');
    if (menuButton && menuButton.getAttribute('aria-expanded') === 'true') {
      track('navigationMenuOpened', { actionId: 'mobileMenu', actionLocation: 'header' });
      return;
    }

    const link = target.closest('a[href]');
    if (!link || link.hasAttribute('data-track-ignore')) return;
    const eventName = eventForLink(link);
    const href = link.getAttribute('href') || '';
    const isExternalSocial = eventName === 'socialLinkClicked';
    track(eventName, {
      actionId: idForLink(link),
      actionLocation: link.getAttribute('data-track-location') || actionLocation(link),
      targetPath: href,
      contentType: eventName === 'articleSelected' ? 'article' :
        eventName === 'serviceSelected' ? 'service' :
        eventName === 'labProjectSelected' ? 'labProject' :
        isExternalSocial ? 'socialProfile' : null,
      contentId: link.getAttribute('data-track-id') || null
    });
  }, { passive: true });

  const form = document.getElementById('project-brief');
  if (form) {
    let started = false;
    form.addEventListener('focusin', () => {
      if (started) return;
      started = true;
      track('projectBriefStarted', {
        actionId: 'projectBrief',
        actionLocation: 'projectBriefForm',
        formId: 'projectBrief'
      });
    });
    form.addEventListener('change', event => {
      const input = event.target;
      if (!(input instanceof HTMLSelectElement) || input.name !== 'need') return;
      const allowed = new Set(['collect', 'connect', 'activate', 'unsure', 'other']);
      if (!allowed.has(input.value)) return;
      track('projectBriefNeedSelected', {
        actionId: input.value,
        actionLocation: 'projectBriefForm',
        formId: 'projectBrief'
      });
    });
  }
})();
