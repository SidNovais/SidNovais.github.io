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
