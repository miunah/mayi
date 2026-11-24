// Auto-start the download (window.location works cross-origin, unlike <a download>)
(function () {
  var url = 'https://download.mayinab.com/Mayinab-1.0.6-Setup.exe';
  window.location.href = url;
})();

// i18n: detect geo/browser language (honoring explicit manual preference)
(function () {
  var BR_TIMEZONES = {
    'America/Sao_Paulo': 1, 'America/Fortaleza': 1, 'America/Recife': 1, 'America/Bahia': 1,
    'America/Belem': 1, 'America/Manaus': 1, 'America/Cuiaba': 1, 'America/Campo_Grande': 1,
    'America/Porto_Velho': 1, 'America/Boa_Vista': 1, 'America/Rio_Branco': 1, 'America/Maceio': 1,
    'America/Araguaina': 1, 'America/Santarem': 1, 'America/Noronha': 1, 'America/Eirunepe': 1
  };

  function detectLang() {
    try {
      var manual = localStorage.getItem('mayinab-lang-choice');
      if (manual === 'en' || manual === 'pt') return manual;
    } catch (_) {}
    try {
      var m = document.cookie.match(/(?:^|;\s*)mayinab-lang=(en|pt)(?:;|$)/);
      if (m) return m[1];
    } catch (_) {}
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

  var isPt = detectLang() === 'pt';

  if (isPt) {
    document.documentElement.lang = 'pt-BR';
    document.title = 'Download Iniciado – Mayinab';
    return;
  }

  // Default body is PT; switch to EN only if not Portuguese
  if (!isPt) {
    document.documentElement.lang = 'en';
    document.title = 'Download Started – Mayinab';

    document.getElementById('title').innerHTML = 'Almost there! <span class="kaomoji">(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧</span>';
    document.getElementById('subtitle').textContent = 'Now just run the installer you downloaded.';
    document.getElementById('retryLink').textContent = "Download didn't start? Click here to try again!";
    var storeAltText = document.getElementById('storeAltText');
    if (storeAltText) {
      storeAltText.innerHTML = '<svg class="lucide lucide-lightbulb" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> <strong>Sweet tip:</strong> install from the Microsoft Store with zero SmartScreen warnings! <span class="kaomoji">(^_~)✧</span>';
    }
    document.getElementById('warningTitle').textContent = 'Windows';
    document.getElementById('warningDesc').innerHTML =
      'If you see a warning saying the app you\'re installing is not verified by Microsoft, ' +
      'click <strong>"Install anyway"</strong> or <strong>"More info" → "Run anyway"</strong>.';

    var steps = document.getElementById('stepsList');
    steps.innerHTML =
      '<li><span class="step-number">1</span><span>Windows SmartScreen may show: <strong>"Windows protected your PC"</strong></span></li>' +
      '<li><span class="step-number">2</span><span>Click <strong>"More info"</strong></span></li>' +
      '<li><span class="step-number">3</span><span>Click <strong>"Run anyway"</strong></span></li>';

    document.getElementById('warningExplain').innerHTML =
      'This happens because Mayinab is new and doesn\'t have a Microsoft-recognized digital signature yet. ' +
      'The app is <strong>100% safe</strong> and contains no trackers.';

    document.getElementById('safeBadge').innerHTML = '<svg class="lucide lucide-lock" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> No trackers · 100% offline · No ads';
    document.getElementById('helpText').innerHTML =
      'Having trouble? <a href="/contact.html">Get help with your installation.</a>';
  }
})();
