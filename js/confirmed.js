/**
 * Minimal i18n for auth/confirmed.html.
 */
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

  if (detectLang() === 'pt') {
    document.documentElement.lang = 'pt-BR';
    document.title = 'E-mail Confirmado – Mayinab';
    document.getElementById('title').textContent = 'E-mail Confirmado!';
    document.getElementById('desc').textContent = 'Sua conta foi verificada com sucesso.';
    document.getElementById('action').innerHTML = 'Você pode fechar esta aba e <strong>voltar ao app Mayinab</strong> para entrar.';
  }
})();
