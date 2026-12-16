/*
 * Interactive layer for mayoracek.com.
 * Progressive enhancement only: no network requests, cookies or browser storage.
 * Respects prefers-reduced-motion and only uses pointer effects on precise pointers.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- Scroll reveal ----------
   * Armed on the first scroll so content is never hidden for visitors, crawlers or
   * full-page screenshots that do not scroll. Only elements still below the fold hide. */
  function setupReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const selector = [
      '.home-writing .section-head', '.post-grid > .post-card', '.about-story-row', '.about-story-ending',
      '.resume-v2-section .section-head', '.resume-v2-expertise > article', '.career-timeline > li',
      '.resume-v2-education .site-container > div', '.blog-article-section', '.code-block', '.flow-diagram'
    ].join(',');
    const arm = () => {
      window.removeEventListener('scroll', arm);
      const fold = window.innerHeight + 40;
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      const pending = $$(selector).filter(el => el.getBoundingClientRect().top > fold);
      pending.forEach(el => {
        const siblings = el.parentElement ? Array.from(el.parentElement.children).filter(c => pending.includes(c)) : [];
        const index = Math.max(0, siblings.indexOf(el));
        el.style.setProperty('--reveal-delay', Math.min(index % 3, 2) * 90 + 'ms');
        el.classList.add('reveal');
        observer.observe(el);
      });
    };
    window.addEventListener('scroll', arm, { passive: true });
  }

  /* ---------- Card spotlight ---------- */
  function setupSpotlight() {
    if (!finePointer) return;
    $$('a.post-card, .resume-v2-expertise > article, .enquiry-card').forEach(card => {
      card.classList.add('spotlight');
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- Hero parallax ---------- */
  function setupParallax() {
    const hero = document.querySelector('.hero');
    const visual = hero && hero.querySelector('.hero-visual');
    if (!visual || reduceMotion || !finePointer) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      visual.style.setProperty('--px', x.toFixed(3));
      visual.style.setProperty('--py', y.toFixed(3));
    };
    hero.addEventListener('pointermove', event => {
      if (window.innerWidth < 900) return;
      const rect = hero.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(apply);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    });
  }

  /* ---------- Blog topic filter ---------- */
  function setupBlogFilter() {
    const filter = document.querySelector('.blog-filter');
    const cards = $$('.blog-listing .post-card');
    if (!filter || !cards.length) return;
    filter.hidden = false;
    const chips = $$('.filter-chip', filter);
    filter.addEventListener('click', event => {
      const chip = event.target instanceof Element ? event.target.closest('.filter-chip') : null;
      if (!chip) return;
      const key = chip.getAttribute('data-filter');
      chips.forEach(c => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(card => {
        const match = key === 'all' || card.getAttribute('data-category') === key;
        card.classList.remove('is-filtered-in', 'reveal');
        card.classList.toggle('is-filtered-out', !match);
        if (match && !reduceMotion) {
          void card.offsetWidth; // restart the entry animation
          card.classList.add('is-filtered-in');
        }
      });
    });
  }

  /* ---------- Article enhancements ---------- */
  function setupArticle() {
    const article = document.querySelector('article.blog-article');
    if (!article) return;

    // Reading progress
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span></span>';
    document.body.appendChild(bar);
    const signal = name => window.siteAnalytics?.track(name, { actionId: name, actionLocation: 'article' });
    let started = false, finished = false, visibleSeconds = 0, depth = 0;
    window.addEventListener('mrconsentchange', () => { visibleSeconds = 0; started = false; depth = 0; });
    const clock = setInterval(() => {
      if (document.hidden || !document.hasFocus() || depth <= 0) return;
      visibleSeconds++;
      if (!started && visibleSeconds >= 10) {
        started = true;
        signal('articleReadingStarted');
      }
      if (!finished && visibleSeconds >= 45 && depth >= 0.9) {
        finished = true;
        signal('articleReadingCompleted');
        clearInterval(clock);
      }
    }, 1000);
    const content = article.querySelector('.blog-article-content') || article;
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = content.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      depth = progress;
      bar.style.setProperty('--progress', progress.toFixed(4));
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    update();

    // Table of contents: highlight the section being read
    const tocLinks = $$('.article-toc a');
    const headings = tocLinks.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean);
    if (tocLinks.length && headings.length) {
      const setCurrent = id => tocLinks.forEach(link => {
        const current = link.hash.slice(1) === id;
        link.classList.toggle('is-current', current);
        if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
      const pick = () => {
        let current = headings[0].id;
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top <= window.innerHeight * 0.3) current = heading.id;
        }
        setCurrent(current);
      };
      let pending = false;
      window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; pick(); });
      }, { passive: true });
      pick();
    }
    // Close the mobile contents list after choosing a section
    $$('.article-toc-mobile a').forEach(link => link.addEventListener('click', () => {
      const details = link.closest('details');
      if (details) details.open = false;
    }));

    // Copy buttons for code
    const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
    $$('.code-block').forEach(block => {
      const head = block.querySelector('.code-head');
      const code = block.querySelector('code');
      if (!head || !code) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.innerHTML = copyIcon + '<span>Copy</span>';
      button.setAttribute('aria-label', 'Copy code to clipboard');
      const label = button.querySelector('span');
      let timer = 0;
      button.addEventListener('click', async () => {
        const text = code.textContent;
        let ok = false;
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch (_) {
          const area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.cssText = 'position:fixed;top:-1000px;opacity:0';
          document.body.appendChild(area);
          area.select();
          try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
          area.remove();
        }
        if (ok) signal('codeCopied');
        label.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        button.classList.toggle('is-copied', ok);
        clearTimeout(timer);
        timer = setTimeout(() => { label.textContent = 'Copy'; button.classList.remove('is-copied'); }, 1800);
      });
      head.appendChild(button);
    });

    // Play the execution diagram only while it is on screen
    const diagram = article.querySelector('.flow-diagram, .article-figure');
    if (diagram && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries, observer) => {
        if (entries.some(e => e.intersectionRatio >= 0.35)) {
          signal('diagramViewed');
          observer.disconnect();
        }
      }, { threshold: 0.35 }).observe(diagram);
    }
    if (diagram && !reduceMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        entries.forEach(entry => diagram.classList.toggle('is-playing', entry.isIntersecting));
      }, { threshold: 0.35 }).observe(diagram);
    }
  }

  setupReveal();
  setupSpotlight();
  setupParallax();
  setupBlogFilter();
  setupArticle();
  root.classList.add('js-interactive');
})();
