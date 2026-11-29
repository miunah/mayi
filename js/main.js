// ═══════════════════════════════════════════════════════════════
// MAYINAB · Interactive Landing Engine
// Strict CSP safe · Zero inline scripts
// ═══════════════════════════════════════════════════════════════

(function () {
  'use strict';

  // ── State ───────────────────────────────────────────────────
  let currentLang = 'en';
  let heroTheme = 'dark';
  let tourTab = 'chat';
  let tourDevice = (window.matchMedia && window.matchMedia('(max-width: 820px)').matches) ? 'mobile' : 'desktop';
  let tourTheme = 'light';

  const tourScreens = {
    chat:     { desktop: '02_chat',            mobile: '02_chat' },
    study:    { desktop: '03_study',           mobile: '03_study' },
    ai:       { desktop: '04_ai_assistant',    mobile: '04_ai_assistant' },
    stats:    { desktop: '09_stats_dashboard', mobile: '09_stats_dashboard' },
    graph:    { desktop: '10_knowledge_graph', mobile: '10_knowledge_graph' },
    scribble: { desktop: '05_scribble',        mobile: '05_scribble' },
    explore:  { desktop: '07_explore',         mobile: '07_explore' },
    search:   { desktop: '06_search_palette',  mobile: '06_search' }
  };

  function getShotPath(lang, theme, device, slug, ext) {
    return `screenshots/${lang}/${theme}/${device}/${slug}.${ext}`;
  }

  function t(key) {
    return (translations[currentLang] && translations[currentLang][key]) ||
           (translations.en && translations.en[key]) || '';
  }

  const KAOMOJI_RE = /(\(ﾉ◕ヮ◕\)ﾉ\*:･ﾟ✧|\(ﾉ´ヮ`\)ﾉ\*:･ﾟ✧|ヽ\(>∀<☆\)ノ|ヽ\(◕‿◕\)ノ|o\(≧▽≦\)o|\(\^_~\)✧|\(・ω・\)ﾉ|\(´∀｀\)♡|\(´∀｀\*\)|\(☆▽☆\)|\(☆ω☆\)|\(´･ω･`\)|\(≧◡≦\)|\(｡･ω･｡\)|\(・ω・\))/g;

  function appendTextWithLineBreaks(parent, str) {
    const lines = str.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) parent.appendChild(document.createElement('br'));
      if (lines[i]) parent.appendChild(document.createTextNode(lines[i]));
    }
  }

  function setTextWithKaomoji(el, text) {
    if (!el) return;
    if (!KAOMOJI_RE.test(text) && !text.includes('\n')) {
      el.textContent = text;
      return;
    }
    KAOMOJI_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    let m;
    while ((m = KAOMOJI_RE.exec(text)) !== null) {
      if (m.index > last) appendTextWithLineBreaks(frag, text.slice(last, m.index));
      const span = document.createElement('span');
      span.className = 'kaomoji';
      span.textContent = m[0];
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) appendTextWithLineBreaks(frag, text.slice(last));
    el.textContent = '';
    el.appendChild(frag);
  }

  // ── Hero Real Screenshot Updater ────────────────────────────
  function updateHeroVisuals() {
    const desktopWin = document.getElementById('heroDesktopWindow');
    const desktopSrc = document.getElementById('heroDesktopWebp');
    const desktopImg = document.getElementById('heroDesktopImg');
    const mobileSrc  = document.getElementById('heroMobileWebp');
    const mobileImg  = document.getElementById('heroMobileImg');

    if (desktopWin) {
      desktopWin.classList.toggle('is-dark', heroTheme === 'dark');
    }
    if (desktopSrc && desktopImg) {
      desktopSrc.srcset = getShotPath(currentLang, heroTheme, 'desktop', '01_home', 'webp');
      desktopImg.src    = getShotPath(currentLang, heroTheme, 'desktop', '01_home', 'png');
      desktopImg.dataset.full = getShotPath(currentLang, heroTheme, 'desktop', '01_home', 'png');
    }
    if (mobileSrc && mobileImg) {
      mobileSrc.srcset = getShotPath(currentLang, heroTheme, 'mobile', '03_study', 'webp');
      mobileImg.src    = getShotPath(currentLang, heroTheme, 'mobile', '03_study', 'png');
      mobileImg.dataset.full = getShotPath(currentLang, heroTheme, 'mobile', '03_study', 'png');
    }

    document.querySelectorAll('[data-hero-theme]').forEach(btn => {
      const active = btn.getAttribute('data-hero-theme') === heroTheme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  // ── Interactive Product Tour Updater ────────────────────────
  function updateTour() {
    const screen = tourScreens[tourTab] || tourScreens.chat;
    const slug = screen[tourDevice];

    const wrap   = document.getElementById('tourFrameWrap');
    const srcEl  = document.getElementById('tourWebp');
    const imgEl  = document.getElementById('tourImg');
    const badge  = document.getElementById('tourBadge');
    const title  = document.getElementById('tourTitle');
    const desc   = document.getElementById('tourDesc');
    const b1     = document.getElementById('tourB1');
    const b2     = document.getElementById('tourB2');
    const b3     = document.getElementById('tourB3');

    if (wrap) {
      wrap.classList.toggle('is-mobile', tourDevice === 'mobile');
    }

    if (srcEl && imgEl) {
      const pngPath  = getShotPath(currentLang, tourTheme, tourDevice, slug, 'png');
      const webpPath = getShotPath(currentLang, tourTheme, tourDevice, slug, 'webp');
      srcEl.srcset = webpPath;
      imgEl.src    = pngPath;
      imgEl.dataset.full = pngPath;
      imgEl.alt    = `${t('brand')} · ${t(`tour.${tourTab}.title`)}`;
    }

    if (badge) setTextWithKaomoji(badge, t(`tour.${tourTab}.badge`));
    if (title) setTextWithKaomoji(title, t(`tour.${tourTab}.title`));
    if (desc)  setTextWithKaomoji(desc,  t(`tour.${tourTab}.desc`));
    if (b1)    setTextWithKaomoji(b1,    t(`tour.${tourTab}.b1`));
    if (b2)    setTextWithKaomoji(b2,    t(`tour.${tourTab}.b2`));
    if (b3)    setTextWithKaomoji(b3,    t(`tour.${tourTab}.b3`));

    document.querySelectorAll('[data-tour-tab]').forEach(btn => {
      const active = btn.getAttribute('data-tour-tab') === tourTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    document.querySelectorAll('[data-tour-device]').forEach(btn => {
      const active = btn.getAttribute('data-tour-device') === tourDevice;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('[data-tour-theme]').forEach(btn => {
      const active = btn.getAttribute('data-tour-theme') === tourTheme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  // ── Feature Bento & Web Hub Screenshot Updater ──────────────
  function updateFeatureShots() {
    document.querySelectorAll('[data-shot-slug]').forEach(box => {
      const slug   = box.getAttribute('data-shot-slug');
      const theme  = box.getAttribute('data-shot-theme') || 'dark';
      const device = box.getAttribute('data-shot-device') || 'desktop';
      if (!slug) return;
      const srcEl = box.querySelector('source[type="image/webp"]');
      const imgEl = box.querySelector('img');
      const pngPath  = getShotPath(currentLang, theme, device, slug, 'png');
      const webpPath = getShotPath(currentLang, theme, device, slug, 'webp');
      if (srcEl) srcEl.srcset = webpPath;
      if (imgEl) {
        imgEl.src = pngPath;
        imgEl.dataset.full = pngPath;
      }
    });
  }

  // ── Language Switcher ───────────────────────────────────────
  const BR_TIMEZONES = new Set([
    'America/Sao_Paulo', 'America/Fortaleza', 'America/Recife', 'America/Bahia',
    'America/Belem', 'America/Manaus', 'America/Cuiaba', 'America/Campo_Grande',
    'America/Porto_Velho', 'America/Boa_Vista', 'America/Rio_Branco', 'America/Maceio',
    'America/Araguaina', 'America/Santarem', 'America/Noronha', 'America/Eirunepe'
  ]);

  function getSavedManualLang() {
    try {
      const saved = localStorage.getItem('mayinab-lang-choice');
      if (saved === 'en' || saved === 'pt') return saved;
    } catch (_) {}
    try {
      const m = document.cookie.match(/(?:^|;\s*)mayinab-lang=(en|pt)(?:;|$)/);
      if (m) return m[1];
    } catch (_) {}
    return null;
  }

  function saveManualLang(lang) {
    try {
      localStorage.setItem('mayinab-lang-choice', lang);
      localStorage.setItem('mayinab-lang', lang);
    } catch (_) {}
    try {
      document.cookie = `mayinab-lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    } catch (_) {}
  }

  function detectInitialLang() {
    const manual = getSavedManualLang();
    if (manual && translations[manual]) return manual;

    const serverDefault = (document.documentElement.getAttribute('data-default-lang') || '').toLowerCase();
    if (serverDefault === 'pt') return 'pt';

    const langs = (Array.isArray(navigator.languages) && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || ''];
    if (langs.some(l => String(l || '').toLowerCase().startsWith('pt'))) {
      return 'pt';
    }

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && BR_TIMEZONES.has(tz)) return 'pt';
    } catch (_) {}

    return 'en';
  }

  function setLang(lang, isManual) {
    if (!translations[lang]) return;
    currentLang = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

    document.querySelectorAll('.lang-btn').forEach(btn => {
      const isMatch = btn.textContent.trim().toLowerCase() === lang;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (!val) return;
      if (val.includes('<a ')) {
        KAOMOJI_RE.lastIndex = 0;
        el.innerHTML = val
          .replace(KAOMOJI_RE, '<span class="kaomoji">$1</span>')
          .replace(/\n/g, '<br>');
      } else {
        setTextWithKaomoji(el, val);
      }
    });

    // Store badges
    document.querySelectorAll('.lang-img').forEach(img => {
      const src = img.getAttribute('data-img-' + lang);
      if (src) img.setAttribute('src', src);
    });

    // SEO metadata
    document.title = t('meta.title');
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('meta.desc'));

    updateHeroVisuals();
    updateTour();
    updateFeatureShots();

    if (isManual) {
      saveManualLang(lang);
    }
  }

  // ── Lightbox Modal ──────────────────────────────────────────
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Mayinab screenshot';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  }

  function bindActivate(el, handler) {
    if (!el) return;
    el.addEventListener('click', handler);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  // Bind zoom triggers
  const heroDesktopScreen = document.getElementById('heroDesktopScreen');
  const heroZoomBtn = document.getElementById('heroZoomBtn');
  const heroMobileOverlay = document.getElementById('heroMobileOverlay');
  const tourFrameBtn = document.getElementById('tourFrame');

  function zoomHeroDesktop() {
    const img = document.getElementById('heroDesktopImg');
    if (img) openLightbox(img.dataset.full || img.src, `Mayinab Desktop (${heroTheme})`);
  }

  bindActivate(heroDesktopScreen, zoomHeroDesktop);
  if (heroZoomBtn) heroZoomBtn.addEventListener('click', zoomHeroDesktop);
  bindActivate(heroMobileOverlay, () => {
    const img = document.getElementById('heroMobileImg');
    if (img) openLightbox(img.dataset.full || img.src, `Mayinab Mobile (${heroTheme})`);
  });
  bindActivate(tourFrameBtn, () => {
    const img = document.getElementById('tourImg');
    if (img) openLightbox(img.dataset.full || img.src, t(`tour.${tourTab}.title`));
  });
  document.querySelectorAll('.bento-shot').forEach(box => {
    bindActivate(box, () => {
      const img = box.querySelector('img');
      const capKey = box.getAttribute('data-shot-caption-key');
      const caption = (capKey && t(capKey)) || (img && img.alt) || 'Mayinab';
      if (img) openLightbox(img.dataset.full || img.src, caption);
    });
  });

  // ── Theme & Tour Event Listeners ────────────────────────────
  document.querySelectorAll('[data-hero-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      heroTheme = btn.getAttribute('data-hero-theme');
      updateHeroVisuals();
    });
  });

  document.querySelectorAll('[data-tour-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      tourTab = btn.getAttribute('data-tour-tab');
      updateTour();
    });
  });

  document.querySelectorAll('[data-tour-device]').forEach(btn => {
    btn.addEventListener('click', () => {
      tourDevice = btn.getAttribute('data-tour-device');
      updateTour();
    });
  });

  document.querySelectorAll('[data-tour-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      tourTheme = btn.getAttribute('data-tour-theme');
      updateTour();
    });
  });

  // ── Language Switcher Buttons ───────────────────────────────
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLang(btn.textContent.trim().toLowerCase(), true);
    });
  });

  // ── Navigation Scroll, Sticky Mobile Bar & Back to Top ──────
  const nav = document.querySelector('.nav');
  const backToTop = document.getElementById('backToTop');
  const mobileStickyCta = document.getElementById('mobileStickyCta');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 16);
    if (backToTop) backToTop.classList.toggle('visible', y > 650);
    if (mobileStickyCta) mobileStickyCta.classList.toggle('visible', y > 520);
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── Mobile Menu Drawer ──────────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    function closeMobileNav() {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }

    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') && nav && !nav.contains(e.target)) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMobileNav();
        navToggle.focus();
      }
    });
  }

  // ── Scroll Spy ──────────────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length && navAnchors.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.2, rootMargin: '-84px 0px -55% 0px' });

    sections.forEach(s => spy.observe(s));
  }

  // ── Scroll Reveal ───────────────────────────────────────────
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // ── FAQ Accordion ───────────────────────────────────────────
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      document.querySelectorAll('.faq-question').forEach(b => b.setAttribute('aria-expanded', 'false'));

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ── Initialize Language & Visuals ───────────────────────────
  setLang(detectInitialLang(), false);
})();
