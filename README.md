# sidneynovais

Personal portfolio site — a single static page, no build step, no JavaScript.

## Layout

```
index.html              the page
css/
  tokens.css            colours, fonts, spacing — edit values here
  fonts.css             @font-face declarations
  styles.css            component styles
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

## Preview locally

Needs a server (the fonts and stylesheets are loaded by relative path, so
opening the file directly over `file://` will not work reliably):

```
npx serve .
```

Then open http://localhost:3000.

## Deploy

Push to GitHub, then enable Pages on the repository root of the default
branch. There is no build step — what is in the repo is what gets served.

## Outstanding

The three links in the Contact section are still placeholders, marked with
`<!-- TODO -->` in `index.html`: LinkedIn, GitHub and email.
