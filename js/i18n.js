/* Bilingual copy — en-US / pt-BR.
 *
 * The page ships in English; this script swaps in the visitor's language and
 * drives the switcher in the nav. Everything lives in one file because the
 * README documents opening index.html straight from file://, where fetch()
 * is blocked — so the strings cannot sit in separate JSON.
 *
 * Marking something up for translation:
 *
 *   data-i18n="key"        replaces textContent — the default
 *   data-i18n-html="key"   replaces innerHTML — only for copy carrying inline
 *                          markup. Values below are hardcoded literals, never
 *                          user input, so this is not an injection surface.
 *   data-i18n-label="key"  replaces aria-label
 *
 * An unknown key leaves the markup alone rather than blanking it, so a typo
 * costs one string rather than the whole section.
 *
 * Tech tags are deliberately absent: they are product names.
 */
(function () {
  'use strict';

  /* Order here is the order of the menu. `short` is the button label,
     `name` the menu entry — written in its own language, as language
     pickers conventionally are, so it reads the same either way. */
  var LOCALES = [
    { code: 'en-US', short: 'EN', name: 'English (US)' },
    { code: 'pt-BR', short: 'PT', name: 'Português (BR)' }
  ];

  var DEFAULT = 'en-US';
  var STORAGE_KEY = 'sn-lang';

  var DICT = {
    'en-US': {
      'meta.title': 'Sidney Novais — Software Engineer',
      'meta.description': 'Software engineer in São Paulo, Brazil. Seven years building the distributed systems behind Brazil\'s health tech — C#/.NET, RabbitMQ, HL7.',

      'nav.langLabel': 'Change language',

      'hero.eyebrow': 'Software Engineer · São Paulo, Brazil',
      'hero.lede': 'Seven years building the systems behind Brazil\'s health tech — <strong>C#/.NET, RabbitMQ, distributed architecture</strong> — for platforms that reach millions of patients.',

      'exp.eyebrow': '01 / Experience',
      'exp.heading': 'Experience',
      'exp.role': 'Software Engineer',
      'exp.inProgress': 'In Progress',

      'projects.eyebrow': '02 / Projects',
      'projects.title': 'Selected work',
      'projects.lis': 'Laboratory Information System',
      'projects.notify': 'Patient Notification Platform',
      'projects.sched': 'Real-Time Scheduling Engine',
      'projects.ris': 'Radiology Information System',
      'projects.tele': 'Teleradiology Platform',
      'projects.results': 'Results Center',

      'contact.eyebrow': '03 / Contact',
      'contact.title': 'Let\'s build something worth remembering.',
      'footer.copy': '© 2026 Sidney Novais — São Paulo, Brazil',
      'footer.motto': 'There is nothing more important than serving.'
    },

    'pt-BR': {
      'meta.title': 'Sidney Novais — Engenheiro de Software',
      'meta.description': 'Engenheiro de software em São Paulo, Brasil. Sete anos construindo os sistemas distribuídos por trás da health tech brasileira — C#/.NET, RabbitMQ, HL7.',

      'nav.langLabel': 'Alterar idioma',

      'hero.eyebrow': 'Engenheiro de Software · São Paulo, Brasil',
      'hero.lede': 'Sete anos construindo os sistemas por trás da health tech brasileira — <strong>C#/.NET, RabbitMQ, arquitetura distribuída</strong> — para plataformas que alcançam milhões de pacientes.',

      'exp.eyebrow': '01 / Experiência',
      'exp.heading': 'Experiência',
      'exp.role': 'Engenheiro de Software',
      'exp.inProgress': 'Em andamento',

      'projects.eyebrow': '02 / Projetos',
      'projects.title': 'Trabalhos selecionados',
      'projects.lis': 'Sistema de Informação Laboratorial',
      'projects.notify': 'Plataforma de Notificação de Pacientes',
      'projects.sched': 'Motor de Agendamento em Tempo Real',
      'projects.ris': 'Sistema de Informação Radiológica',
      'projects.tele': 'Plataforma de Telerradiologia',
      'projects.results': 'Central de Resultados',

      'contact.eyebrow': '03 / Contato',
      'contact.title': 'Vamos construir algo que valha a pena lembrar.',
      'footer.copy': '© 2026 Sidney Novais — São Paulo, Brasil',
      'footer.motto': 'Não há nada mais importante do que servir.'
    }
  };

  var root = document.documentElement;

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  /* ── Choosing a language ──────────────────────────────────────────── */

  /* Any BCP 47 tag down to one of the two locales. 'pt', 'pt-BR' and 'pt-PT'
     all land on Brazilian Portuguese — it is the only Portuguese on offer,
     and closer for a Portuguese speaker than English. Anything else is null,
     so the caller can keep looking. */
  function normalize(tag) {
    if (!tag) return null;
    if (/^pt\b/i.test(tag)) return 'pt-BR';
    if (/^en\b/i.test(tag)) return 'en-US';
    return null;
  }

  /* localStorage throws rather than returning null in a few situations —
     file:// origins, Safari private mode, cookies blocked entirely. None of
     them should cost the visitor the page. */
  function stored() {
    try {
      return normalize(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return null;
    }
  }

  function remember(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) { /* preference is not worth an exception */ }
  }

  function fromQuery() {
    var match = /[?&]lang=([^&]*)/.exec(location.search);
    if (!match) return null;
    try {
      return normalize(decodeURIComponent(match[1]));
    } catch (e) {
      /* decodeURIComponent throws on malformed escapes — "?lang=%" is
         enough. A junk URL should cost the override, not the script. */
      return null;
    }
  }

  /* The OS/browser preference. navigator.languages is the ordered list the
     visitor set; scan it in order so a pt-BR reader whose second choice is
     English still gets Portuguese. */
  function fromNavigator() {
    var tags = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language];

    for (var i = 0; i < tags.length; i++) {
      var lang = normalize(tags[i]);
      if (lang) return lang;
    }
    return null;
  }

  /* ?lang= wins so a link can carry its language, and it is how you test
     detection without changing browser settings. It is not remembered — the
     override lasts for the visit, and only an explicit pick from the menu
     changes what happens next time. */
  function detect() {
    return fromQuery() || stored() || fromNavigator() || DEFAULT;
  }

  /* ── Applying it ──────────────────────────────────────────────────── */

  var description = document.querySelector('meta[name="description"]');
  var current = null;

  function apply(lang) {
    var s = DICT[lang];
    if (!s) return;
    current = lang;

    root.lang = lang;
    document.title = s['meta.title'];
    if (description) description.setAttribute('content', s['meta.description']);

    each('[data-i18n]', function (el) {
      var value = s[el.getAttribute('data-i18n')];
      if (value != null) el.textContent = value;
    });

    each('[data-i18n-html]', function (el) {
      var value = s[el.getAttribute('data-i18n-html')];
      if (value != null) el.innerHTML = value;
    });

    each('[data-i18n-label]', function (el) {
      var value = s[el.getAttribute('data-i18n-label')];
      if (value != null) el.setAttribute('aria-label', value);
    });

    syncSwitch();
  }

  /* ── The switcher ─────────────────────────────────────────────────── */

  var box = document.querySelector('.lang-switch');
  var toggle = box && box.querySelector('.lang-toggle');
  var label = box && box.querySelector('.lang-toggle-text');
  var menu = box && box.querySelector('.lang-menu');
  var options = box
    ? Array.prototype.slice.call(box.querySelectorAll('[data-lang]'))
    : [];

  function syncSwitch() {
    if (!box) return;

    for (var i = 0; i < LOCALES.length; i++) {
      if (LOCALES[i].code === current && label) label.textContent = LOCALES[i].short;
    }

    options.forEach(function (option) {
      var active = option.getAttribute('data-lang') === current;
      /* Removed rather than set to "false": aria-current has no falsy
         value, so the attribute's absence is what marks the others. */
      if (active) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    });
  }

  function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
  }

  /* Wraps at both ends, so the two options cycle. */
  function move(step) {
    var here = options.indexOf(document.activeElement);
    var next = (here < 0)
      ? (step > 0 ? 0 : options.length - 1)
      : (here + step + options.length) % options.length;
    options[next].focus();
  }

  function wire() {
    if (!box || !toggle || !menu || !options.length) return;

    toggle.addEventListener('click', function () {
      var opening = !isOpen();
      setOpen(opening);
      if (opening) options[0].focus();
    });

    toggle.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      setOpen(true);
      move(event.key === 'ArrowDown' ? 1 : -1);
    });

    options.forEach(function (option) {
      option.addEventListener('click', function () {
        var lang = option.getAttribute('data-lang');
        remember(lang);
        apply(lang);
        setOpen(false);
        toggle.focus();
      });
    });

    menu.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
      }
    });

    /* Escape is bound to the document, not the switcher: tabbing past the
       last option carries focus out of the box while the menu is still
       open, and a listener scoped to the box would go deaf exactly then. */
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !isOpen()) return;
      var inside = box.contains(document.activeElement);
      setOpen(false);
      /* Reclaim focus only if it was inside the menu being hidden —
         otherwise the visitor is elsewhere on the page and would be
         yanked back up to the nav. */
      if (inside) toggle.focus();
    });

    /* Tabbing out closes it too, so the menu never hangs open behind a
       visitor who has moved on. relatedTarget is null when focus leaves
       the page altogether — switching tabs should not collapse it. */
    box.addEventListener('focusout', function (event) {
      if (!isOpen()) return;
      if (event.relatedTarget && !box.contains(event.relatedTarget)) setOpen(false);
    });

    document.addEventListener('click', function (event) {
      if (isOpen() && !box.contains(event.target)) setOpen(false);
    });
  }

  wire();
  apply(detect());
}());
