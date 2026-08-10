# sidneynovais

Personal portfolio site — a single static page, no build step, no
dependencies. The only script is a small scroll reveal.

## Layout

```
index.html              the page
css/
  tokens.css            colours, fonts, spacing — edit values here
  fonts.css             @font-face declarations
  styles.css            component styles
js/
  i18n.js               en-US / pt-BR copy, language detection, switcher
  reveal.js             fans elements in as they scroll into view
assets/
  fonts/                self-hosted woff2 subsets
  img/
    hero-bg.webp/.jpg   decorative hero wash
    ocean-health-logo.png
    icons/              tech-stack icons (svg)
```

## Editing

Colours, type families and spacing all live as custom properties in
`css/tokens.css`. Change them there rather than in `styles.css` — the
component rules reference the tokens, so one edit propagates everywhere.

Content is plain HTML in `index.html`. To add a project, copy an
`<article class="project-card">` block and swap the title and tech tags.
Tech tags are all one class:

```html
<span class="tech-tag"><img src="assets/img/icons/rabbitmq.svg" width="13" height="13" alt="">RabbitMQ</span>
```

New content picks up the scroll reveal automatically — the effect is
applied by selector, not by a class you have to remember to add. The list
of what animates lives in two places that must agree: the `.js-reveal`
rule in `css/styles.css` and `REVEAL` in `js/reveal.js`. Tilt angles and
stagger are the `--fan-tilt` / `--fan-delay` values next to that rule.

The page never depends on the script: elements are only hidden while
`<html>` carries `js-reveal`, which the inline snippet in `index.html`
adds before the first paint. With JavaScript off, or with reduced motion
enabled in the OS, everything renders in place and static.

## Translations

The page is bilingual: en-US and pt-BR. Both languages live in the `DICT`
object at the top of `js/i18n.js` — not in separate JSON files, because
`fetch()` is blocked on `file://` and the page has to work when opened
directly.

The HTML holds the English copy. That is the source of truth and what a
visitor sees with JavaScript off; the script rewrites it in place. To make
something translatable, add a key to both locales in `DICT` and point at it
from the markup:

```html
<h3 class="project-title" data-i18n="projects.lis">Laboratory Information System</h3>
```

Three attributes, depending on what is being replaced:

| Attribute | Replaces | Use for |
|---|---|---|
| `data-i18n` | `textContent` | almost everything |
| `data-i18n-html` | `innerHTML` | copy with inline markup — only `.hero-lede` |
| `data-i18n-label` | `aria-label` | the switcher button |

A key missing from `DICT` leaves the markup untouched rather than blanking
it, so a typo costs one string and not the section.

Proper nouns stay out of `DICT`: the name, the LinkedIn and GitHub links,
and every tech tag. The menu entries name each language in its own words
("English (US)", "Português (BR)"), so they read the same either way.

Which language a visitor gets, first match winning:

1. `?lang=pt-BR` in the URL — for the visit only, never saved. Handy for
   sharing a link in a given language, and for testing without touching
   browser settings.
2. Their last explicit pick, from `localStorage['sn-lang']`.
3. `navigator.languages`, scanned in order — the browser/OS preference. Any
   `pt-*` tag lands on pt-BR, any `en-*` on en-US.
4. en-US.

No new fonts were needed. `css/fonts.css` maps `U+0000-00FF` to the `latin`
subsets, which already carry Ç Ã Õ Ê É in both cases — so `EXPERIÊNCIA` sets
in Anton without falling back.

## Preview locally

Open `index.html` in a browser. No server, no build step — good enough
for editing content, layout and colours.

The one thing `file://` does not reproduce is the webfonts: Chrome treats
every local file as its own opaque origin and refuses the cross-origin
font fetch, so the page falls back to system faces and the display type
looks wrong. Spacing and layout are unaffected. To check type, serve it:

```
npx serve .
```

Then open http://localhost:3000.

## Deploy

Live at <https://sidnovais.github.io/>, served from the `main` branch of
`SidNovais/SidNovais.github.io`.

Push to `main` and Pages rebuilds by itself. There is no build step —
what is in the repo is what gets served, and `.nojekyll` keeps the files
from being run through Jekyll on the way.
