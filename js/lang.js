/**
 * Shared i18n for Mayinab subpages.
 * Self-initialises — no inline JS required.
 *
 * Usage (pages that update title/description):
 *   <script src="js/lang.js"
 *     data-meta-en-title="Title – Mayinab"
 *     data-meta-en-desc="English description"
 *     data-meta-pt-title="Título – Mayinab"
 *     data-meta-pt-desc="Portuguese description"></script>
 *
 * Usage (pages without meta changes):
 *   <script src="js/lang.js"></script>
 */
(function () {
  var scriptEl = document.currentScript;

  var langMeta = null;
  if (scriptEl) {
    var enTitle = scriptEl.getAttribute('data-meta-en-title');
    var enDesc  = scriptEl.getAttribute('data-meta-en-desc');
    var ptTitle = scriptEl.getAttribute('data-meta-pt-title');
    var ptDesc  = scriptEl.getAttribute('data-meta-pt-desc');
    if (enTitle || ptTitle) {
      langMeta = {
        en: { title: enTitle || '', description: enDesc || '' },
        pt: { title: ptTitle || '', description: ptDesc || '' }
      };
    }
  }

  var KAOMOJI_RE = /(\(ﾉ◕ヮ◕\)ﾉ\*:･ﾟ✧|\(ﾉ´ヮ`\)ﾉ\*:･ﾟ✧|ヽ\(>∀<☆\)ノ|ヽ\(◕‿◕\)ノ|o\(≧▽≦\)o|\(\^_~\)✧|\(・ω・\)ﾉ|\(´∀｀\)♡|\(´∀｀\*\)|\(☆▽☆\)|\(☆ω☆\)|\(´･ω･`\)|\(≧◡≦\)|\(｡･ω･｡\)|\(・ω・\))/g;

  function setTextWithKaomoji(el, text) {
    if (!KAOMOJI_RE.test(text)) {
      el.textContent = text;
      return;
    }
    KAOMOJI_RE.lastIndex = 0;
    var frag = document.createDocumentFragment();
    var last = 0;
    var m;
    while ((m = KAOMOJI_RE.exec(text)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var span = document.createElement('span');
      span.className = 'kaomoji';
      span.textContent = m[0];
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    el.textContent = '';
    el.appendChild(frag);
  }

  var BR_TIMEZONES = {
    'America/Sao_Paulo': 1, 'America/Fortaleza': 1, 'America/Recife': 1, 'America/Bahia': 1,
    'America/Belem': 1, 'America/Manaus': 1, 'America/Cuiaba': 1, 'America/Campo_Grande': 1,
    'America/Porto_Velho': 1, 'America/Boa_Vista': 1, 'America/Rio_Branco': 1, 'America/Maceio': 1,
    'America/Araguaina': 1, 'America/Santarem': 1, 'America/Noronha': 1, 'America/Eirunepe': 1
  };

  function getSavedManualLang() {
    try {
      var saved = localStorage.getItem('mayinab-lang-choice');
      if (saved === 'en' || saved === 'pt') return saved;
    } catch (_) {}
    try {
      var m = document.cookie.match(/(?:^|;\s*)mayinab-lang=(en|pt)(?:;|$)/);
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
      document.cookie = 'mayinab-lang=' + lang + '; path=/; max-age=31536000; SameSite=Lax';
    } catch (_) {}
  }

  function detectInitialLang() {
    var manual = getSavedManualLang();
    if (manual) return manual;

    var serverDefault = (document.documentElement.getAttribute('data-default-lang') || '').toLowerCase();
    if (serverDefault === 'pt') return 'pt';

    var langs = (Array.isArray(navigator.languages) && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || ''];
    for (var i = 0; i < langs.length; i++) {
      if (String(langs[i] || '').toLowerCase().slice(0, 2) === 'pt') return 'pt';
    }

    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && BR_TIMEZONES[tz]) return 'pt';
    } catch (_) {}

    return 'en';
  }

  function setLang(lang, isManual) {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

    // Toggle data-lang content blocks
    document.querySelectorAll('[data-lang]').forEach(function (el) {
      var isActive = el.getAttribute('data-lang') === lang;
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });

    // Inline data-en / data-pt translations (back links, footer, blog cards, etc.)
    document.querySelectorAll('[data-en][data-pt]').forEach(function (el) {
      setTextWithKaomoji(el, el.getAttribute('data-' + lang));
    });

    // Toggle lang-switcher buttons
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      var isMatch = btn.textContent.trim().toLowerCase() === lang;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    // Page-specific title & meta description
    if (langMeta && langMeta[lang]) {
      var m = langMeta[lang];
      if (m.title) document.title = m.title;
      if (m.description) {
        var desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute('content', m.description);
      }
    }

    if (isManual) {
      saveManualLang(lang);
    }
  }

  // Bind click handlers on lang-switcher buttons
  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.textContent.trim().toLowerCase(), true);
    });
  });

  // Auto-initialise
  setLang(detectInitialLang(), false);
})();
