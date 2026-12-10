# Dark Academia

A dark-academia Hugo theme for one academic's website: an old-style text face, a
typewriter for every label, parchment by day and a candlelit library by night.
Publications come from your own BibTeX file, from OpenAlex, or both — and every paper
gets its own page carrying the Google Scholar metadata that makes it indexable.

**You do not need npm.** Tailwind CSS, Alpine.js, FontAwesome and the webfonts are all
pre-built and committed inside the theme. Site authors run `hugo`, nothing else.

---

## Contents

- [Install](#install)
- [Minimum configuration](#minimum-configuration)
- [Configuration reference](#configuration-reference)
- [Colour presets and custom CSS](#colour-presets-and-custom-css)
- [Publications](#publications)
- [Content types](#content-types)
- [Shortcodes](#shortcodes)
- [Multilingual sites](#multilingual-sites)
- [Accessibility and performance](#accessibility-and-performance)
- [Developing the theme](#developing-the-theme)
- [Known limits](#known-limits)

---

## Install

As a git submodule:

```bash
hugo new site my-site
cd my-site
git init
git submodule add https://github.com/drmowinckels/hugo-darkacademia themes/hugo-darkacademia
echo 'theme = "hugo-darkacademia"' >> hugo.toml
hugo server
```

Or as a Hugo module:

```bash
hugo mod init github.com/you/my-site
hugo mod get github.com/drmowinckels/hugo-darkacademia
```

```toml
[module]
  [[module.imports]]
    path = "github.com/drmowinckels/hugo-darkacademia"
```

Requires Hugo **extended** 0.156 or newer (0.167+ recommended): the theme uses SCSS
compilation, content adapters and the current template layout.

## Minimum configuration

```toml
baseURL = "https://yourname.example/"
title = "Your Name"
theme = "hugo-darkacademia"

[params]
palette = "oxblood"
description = "One sentence that a search result can use."

[params.author]
name = "Your Full Name"
nameShort = "Y. Name"          # used in the header
role = "Senior Researcher, Your Field"
affiliation = "Your Institute, Your University"
affiliationURL = "https://institute.example/"
photo = "images/portrait.jpg"  # relative to assets/
orcid = "0000-0000-0000-0000"
email = "you@example.org"
highlight = "Name"             # your surname, bolded in author lists

[params.publications]
bibtex = "publications.bib"    # relative to assets/

[[params.social]]
label = "Google Scholar"
icon = "fa-brands fa-google-scholar"
url = "https://scholar.google.com/citations?user=..."

[[menus.main]]
name = "Publications"
identifier = "publications"
url = "/publications/"
weight = 20
```

### Markup settings

Hugo does **not** merge a theme's `[markup]` configuration, so these go in your own
config. Without them, raw HTML in markdown is stripped and the `{.pull-quote}` class
attribute is ignored:

```toml
[markup.goldmark.renderer]
unsafe = true

[markup.goldmark.parser.attribute]
block = true
title = true

[markup.tableOfContents]
startLevel = 2
endLevel = 3
```

Syntax highlighting needs no configuration: the theme's code-block render hook asks
Chroma for class-based output and ships the matching stylesheet, so your
`[markup.highlight]` settings do not have to match the theme.

The `exampleSite/` directory is a complete, working site — copy it as a starting point.

## Configuration reference

### `params`

| Key               | Default      | What it does                                               |
| ----------------- | ------------ | ---------------------------------------------------------- |
| `palette`         | `oxblood`    | One of `oxblood`, `ivy`, `walnut`, `prussian`, `aubergine` |
| `description`     | —            | Fallback meta description and OG description               |
| `dateFormat`      | `:date_long` | Go layout or Hugo token; locale-aware                      |
| `showLastUpdated` | `true`       | Prints the site's newest content date in the footer        |
| `ogImage`         | —            | Fallback social-card image                                 |
| `favicon`         | —            | Path under `static/`                                       |
| `license`         | —            | Raw HTML shown next to the copyright line                  |
| `blogSection`     | `blog`       | Section the home page pulls recent writing from            |

### `params.author`

| Key              | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `name`           | Full name — the heading on the home page, the JSON-LD `Person`  |
| `nameShort`      | Shorter form for the header brand                               |
| `role`           | Job title                                                       |
| `affiliation`    | Institution, shown under the role and on the CV                 |
| `affiliationURL` | Makes the affiliation a link                                    |
| `photo`          | Portrait, resolved under `assets/`; resized to 520×650 and WebP |
| `orcid`          | Bare ORCID iD; becomes a link and a JSON-LD `sameAs`            |
| `email`          | Adds a contact link                                             |
| `highlight`      | Substring (usually your surname) bolded in every author list    |

### `params.publications`

| Key                 | Default            | What it does                                            |
| ------------------- | ------------------ | ------------------------------------------------------- |
| `bibtex`            | `publications.bib` | Path under `assets/`; absent means no BibTeX source     |
| `openalexORCID`     | `""`               | Set it to pull works from OpenAlex as well              |
| `openalexMailto`    | `""`               | Your email — puts you in OpenAlex's polite request pool |
| `openalexMax`       | `200`              | Works to request (200 is the API maximum per request)   |
| `openalexAbstracts` | `true`             | Reconstruct abstracts from OpenAlex's inverted index    |
| `groupByYear`       | `true`             | Year headings on the publication list                   |

### `params.giscus`

Comments are off until `repo` is set. Take the values from <https://giscus.app>:

```toml
[params.giscus]
repo = "you/your-repo"
repoId = "R_..."
category = "Comments"
categoryId = "DIC_..."
```

Any page can opt out with `comments: false` in its front matter.

## Colour presets and custom CSS

Five dark-academia presets ship with the theme — parchment and ink by day, a candlelit
library by night. Each is contrast-checked in both modes (`npm run contrast`), because
the mood tends toward low contrast and the theme should not follow it there:

| `palette`   | Feel                              |
| ----------- | --------------------------------- |
| `oxblood`   | Parchment and deep wine (default) |
| `ivy`       | Old library green                 |
| `walnut`    | Sepia and brass                   |
| `prussian`  | Prussian blue on cool paper       |
| `aubergine` | Deep plum                         |

The value lands on `data-palette`. The palette tokens are scoped to **any** element
carrying that attribute, not just `<html>`, which is what lets one page render every
preset at once.

### Letting visitors preview the presets

Give a page `layout: palettes` and it renders all five, light and dark, side by side —
real components in each scheme, not just swatches:

```yaml
---
title: Colour presets
layout: palettes
---
```

Set `params.palettePreview = true` as well and each preset gets a _Browse the site in
this palette_ button: the choice is stored in `localStorage` and applied before first
paint, so a visitor can walk the whole site in any scheme and reset to your default
when done. It is **off by default** — it is a theme-demo feature, and you probably do
not want visitors to your own site overriding your colours. The example site has it on.

The footer links to this page automatically when it exists, alongside the colophon.

To go beyond the presets, drop a file in your own site — no npm, no theme fork:

```scss
// assets/css/custom.scss  (assets/css/custom.css also works)
html[data-palette="oxblood"] {
  --color-accent: #0f6b6b;
  --color-accent-hover: #0b5252;
  --color-on-accent: #ffffff;
}

html.dark[data-palette="oxblood"] {
  --color-accent: #7fd4d4;
  --color-on-accent: #042222;
}

.page-title {
  letter-spacing: -0.02em;
}
```

Hugo compiles it and appends it after the theme's CSS, so your declarations win. Every
colour, font and radius in the theme is a custom property, so overriding tokens
restyles the whole site rather than one component. The full token list is in
`assets/css/tokens.css`.

## Publications

### From BibTeX

Put your `.bib` at `assets/publications.bib`. The theme parses it at build time and
creates one page per entry, plus the list page, a combined `publications.bib` download,
and a `index.json` feed.

Standard fields are understood (`author`, `title`, `journal`, `booktitle`, `year`,
`month`, `volume`, `number`/`issue`, `pages`, `publisher`, `doi`, `url`, `abstract`,
`school`, `institution`, `keywords`, biblatex `date`). These **extra fields** are
theme-specific and become links or badges:

| Field      | Becomes                                  |
| ---------- | ---------------------------------------- |
| `pdf`      | A PDF link (local path or URL)           |
| `code`     | A code-repository link                   |
| `data`     | A dataset link                           |
| `slides`   | A slides link                            |
| `poster`   | A poster link                            |
| `video`    | A recording link                         |
| `preprint` | A preprint link                          |
| `project`  | A project-page link                      |
| `award`    | An award badge and label                 |
| `featured` | `{true}` pins the entry to the home page |

```bibtex
@article{yourname2025example,
  author   = {Yourname, Your and Coauthor, A.},
  title    = {A paper with all the trimmings},
  journal  = {Journal of Results},
  year     = {2025},
  month    = mar,
  volume   = {12},
  pages    = {1--20},
  doi      = {10.1234/jor.2025.12},
  pdf      = {/papers/example-2025.pdf},
  code     = {https://github.com/you/example},
  featured = {true}
}
```

LaTeX accents (`{\"o}`, `{\'e}`, `{\o}`, `\ss`), brace-protected capitals
(`{{MRI}}`), `\emph{…}`, quoted values, `@string` lines and DOIs written as full URLs
are all handled. `pages = {1--20}` renders as `1–20`.

### From OpenAlex

```toml
[params.publications]
openalexORCID = "0000-0000-0000-0000"
openalexMailto = "you@example.org"
```

The theme fetches your works by ORCID at build time and normalises them to the same
shape. Use it on its own, or alongside a `.bib`:

- Entries are matched on DOI, falling back to a squashed title.
- On a collision, **your BibTeX entry wins** — it is the hand-curated one.
- Citation counts, open-access flags and a missing PDF link or abstract from OpenAlex
  are merged into the curated entry.
- If the API is unreachable the build logs a warning and carries on with BibTeX only,
  so a flaky network cannot break a deploy — **unless** you build with
  `--panicOnWarning`, which promotes that warning to a failure. Either drop the flag or
  accept that an OpenAlex outage fails the build.

### Downloads

The publication list offers the whole bibliography as **BibTeX** and as **RIS**, for
Zotero, EndNote and Mendeley. Add the formats to the section's front matter:

```yaml
outputs: [html, rss, json, bibtex, ris]
```

Front matter is per-translation, so add the line to each `_index.<lang>.md` that should
offer the downloads. `hugo new publications/_index.md` includes it for you.

### Google Scholar

Each publication page emits Highwire Press tags. Scholar requires `citation_title`, at
least one `citation_author` and `citation_publication_date`, and ignores a page's
metadata entirely if any of the three is missing — so the theme emits the block only
when it can emit all three. `citation_journal_title`, `citation_conference_title`,
`citation_inbook_title` and `citation_dissertation_institution` are chosen by entry
type, and `citation_pdf_url` points at your PDF when you provide one.

Publication pages also carry `ScholarlyArticle` JSON-LD; the home page carries
`Person`.

## Content types

### Home — `content/_index.md`

The body is your bio: two or three paragraphs, in the first person. Below it the theme
shows featured publications (or the five newest) and the three most recent posts.

### About — `content/about.md`

A plain page. `toc: true` in the front matter adds a table of contents.

### CV — `content/cv.md`

```yaml
---
title: CV
layout: cv
includePublications: true
pdf: /cv.pdf # optional download button
---
```

Structured sections come from `data/cv.yaml` — or `data/cv_<lang>.yaml` on a
multilingual site, which the theme prefers when it exists and falls back to `cv.yaml`
when it does not:

```yaml
sections:
  - title: Appointments
    entries:
      - period: 2021–present
        role: Senior Researcher
        org: Your Institute
        location: Your University
        detail: One line of markdown about the post.
        url: https://optional.example/
  - title: Skills
    groups:
      - label: Languages
        items: [R, Python]
  - title: A free-text section
    body: Any **markdown** you like.
```

`includePublications: true` appends the parsed publication list, so your CV cannot
drift out of step with your website. The print stylesheet drops the navigation,
buttons and filters, so the browser's print dialog produces a clean PDF.

### Talks — `content/talks/*.md`

```yaml
---
title: What brain age does and does not tell us
date: 2026-06-18
event: OHBM 2026
location: Montréal, Canada
slides: https://example.org/slides
video: https://example.org/video
---
```

Dates in the future are listed under "Upcoming", the rest under "Past" — but Hugo does
not build future-dated content unless you ask it to, and it ignores this setting in a
theme's config, so **put it in your own `hugo.toml`**:

```toml
buildFuture = true
```

Without it, a talk you have not given yet simply will not appear. Use `draft: true`
for unfinished pages rather than future dates.

### Teaching — `content/teaching/*.md`

Front matter: `period`, `institution`, `role`, `level`, plus any of the link fields.

### Projects — `content/projects/*.md`

Front matter: `status`, `description`, `badges` (a list), `repo`, `docs`, `link`,
`weight` for ordering. Rendered as cards.

### Blog — `content/blog/*.md`

Ordinary posts with `tags`, reading time, prev/next links and optional giscus
comments.

### Link fields

Any content page may set `slides`, `video`, `poster`, `code`, `repo`, `docs`, `data`,
`pdf`, `doi` or `link` in its front matter; each becomes a labelled, icon-prefixed
link. The generic one is `link` rather than `url`, because Hugo reserves `url` for
setting a page's own path.

## Shortcodes

```markdown
{{</* callout type="tip" title="Working with me" */>}}
Markdown **inside** works. `type` is note, tip, warning or important.
{{</* /callout */>}}

{{</* btn url="https://example.org" text="Read the paper" icon="fa-solid fa-file-pdf" primary="true" */>}}

{{</* icon "fa-brands fa-github" */>}}
```

Two editorial classes are available in your markdown through Goldmark attributes:

```markdown
> Change is not difference, and the two answer different questions.
> {.pull-quote}
```

`.pull-quote` sets a centred, ruled pull quote, and `{.sidenote}` on a paragraph moves
it into the right margin on wide screens and inlines it on narrow ones. `.prose-lede` on
a wrapper gives its first paragraph a drop cap and a small-caps opening line (the home
page bio uses it automatically).

There is also an epigraph shortcode, for opening a page the way a book opens a chapter:

```markdown
{{</* epigraph cite="Marie Skłodowska-Curie" */>}}
Nothing in life is to be feared, it is only to be understood.
{{</* /epigraph */>}}
```

Fenced code blocks get a copy button and accept a filename:

````markdown
```r {filename="analysis.R"}
library(lme4)
```
````

## Multilingual sites

Translate strings by adding `i18n/<lang>.yaml` in **your site** (English, French and
Norwegian ship with the theme — copy `i18n/en.yaml` as the template).

Menu labels come from your configuration, so translate them by defining the menu per
language (`[[languages.fr.menus.main]]`). If an entry has no `name`, the theme falls
back to the `identifier` as an i18n key, so `identifier = "publications"` picks up the
`publications:` string in each language file.

```toml
defaultContentLanguage = "en"

[languages.en]
label = "English"
locale = "en-GB"
weight = 1

[languages.nb]
label = "Norsk"
locale = "nb-NO"
weight = 2
```

### Submenus

Menu entries nest with Hugo's standard `parent` key, matched against the parent's
`identifier`:

```toml
[[menus.main]]
name = "Research"
identifier = "research"
weight = 20          # no url: a pure grouping label

[[menus.main]]
name = "Publications"
identifier = "publications"
parent = "research"
url = "/publications/"
weight = 21
```

**One level of nesting is rendered.** A grandchild (a `parent` pointing at an entry
that itself has a `parent`) resolves correctly but is not drawn, which is deliberate —
academic navigation does not need it. Say so if you do.

On desktop a parent becomes a disclosure button — click or keyboard, not hover, so it
works on touch and with a keyboard. `Escape` closes it, as does moving focus or clicking
away, and `aria-expanded` / `aria-controls` are wired up. A parent is marked current
when any of its children is, and the current child carries `aria-current="page"`.

Give the parent a `url` as well and it appears as the first item inside its own
submenu, so the parent page stays reachable. In the mobile panel — already a disclosure
— submenus are simply indented sublists, with a URL-less parent set as a small-caps
group label.

A language menu appears in the header as soon as a second language exists. It links to
the current page's translation where one exists and to the translated home page
otherwise. `hreflang` alternates and an `x-default` are emitted for translated pages.

Params are per-language as well, so anything the theme prints as prose — the author's
role and affiliation, the site description, the photo credit — is translated under
`[languages.<lang>.params]`:

```toml
[languages.fr.params.author]
role = "Professeure de physique générale"
affiliation = "Institut du radium, Paris"
```

**Partial translations are expected.** The example site leaves its `projects` section
untranslated on purpose, so the fallback below actually runs and the test suite can
assert it. Publication pages are generated for every
language automatically, since the metadata is language-neutral and only the surrounding
labels differ. For ordinary content, a menu entry whose section has no page in the
current language links to the first language that does have one, carrying an `hreflang`
attribute, rather than leading to a 404.

## Accessibility and performance

- Every preset passes WCAG AA for text and UI contrast in light **and** dark mode,
  checked by `npm run contrast` rather than by eye.
- Skip link, visible focus rings, `aria-current` on the active nav item, labelled
  icon-only buttons, and `prefers-reduced-motion` honoured.
- The dark-mode script is inlined in `<head>` so there is no flash of the wrong theme.
- One stylesheet and two small scripts, all fingerprinted with subresource integrity.
  FontAwesome loads deferred; icons are not needed for first paint.
- Two self-hosted families only — EB Garamond (variable weight axis) for text and
  Courier Prime for labels and code, `latin` subset, `font-display: swap`, Garamond
  preloaded. No third-party requests, no CDN, nothing to consent to.
- Images in content are converted to WebP and served with `srcset`.

### Open Graph

Every page carries `og:title`, `og:description`, `og:url`, `og:site_name`, `og:type`
and `og:locale`, plus `og:locale:alternate` for each translation. The home page is
typed as a **`profile`** with `profile:first_name` / `profile:last_name`, since a
personal academic site is a person, not a generic website. Pages with a date add
`article:published_time`, `article:modified_time`, `article:author` (the publication's
real author list where there is one) and `article:tag`.

Images carry `og:image:width`, `og:image:height` and `og:image:alt`. Supply your own
with `image` in front matter — dimensions are read off the resource — and set
`imageAlt` to describe it.

- **Social share cards are drawn at build time.** A page with no `image` of its own gets
  one composed from the palette's parchment and the page title set in the theme's own
  serif, so a shared paper link is not a blank card. Hugo has no canvas primitive, so a
  base image per palette is generated by `npm run build:share` and the text is drawn
  onto it with `images.Text`. That needs a TrueType font, which the woff2 webfonts
  cannot provide, so the theme ships a 68 KB latin subset of EB Garamond under
  `assets/fonts/` with its OFL licence. Turn the whole thing off with
  `params.shareCards = false`.

## Developing the theme

Only needed if you are changing the theme itself.

```bash
cd themes/hugo-darkacademia
npm install          # postinstall runs the whole build
npm run build        # clean, sync vendors, build Tailwind
npm run watch:css    # Tailwind in watch mode while editing
npm run test         # prettier check + contrast check + parser fixture
npm run format       # prettier
npm run update       # update dependencies and rebuild
npm run build:chroma # regenerate syntax-highlighting CSS (needs hugo on PATH)

# Full-page screenshots in light and dark, desktop and phone
node tools/screenshot.mjs http://localhost:1313/ screens home
```

`assets/css/vendor/`, `assets/js/vendor/`, `assets/scss/vendor/`, `assets/images/share/`,
`data/share_card.json` and `static/webfonts/` are build output and **are committed**,
which is what lets site authors skip npm. Re-run `npm run build:css` after adding
Tailwind classes to a template, or the class will not exist in the stylesheet.

> **Do not run the full `npm run build` while `hugo server` is running.** It begins by
> deleting the vendor directories, and the server will notice the stylesheet disappear,
> rebuild without it, and keep serving unstyled pages even once the files come back —
> restarting the server is the only cure. During development use `npm run watch:css`,
> or the one-shot `npm run build:css`, neither of which deletes anything. For the same
> reason, never point a build's `--destination` inside `exampleSite/`: the server
> watches that tree, so its own output retriggers it in a loop.

The one piece of real logic is the BibTeX parser, and it has a test:
`tools/test-publications.sh` pins both halves of the publication pipeline against
fixtures, using config environments so neither constrains the demo bibliography:

- **`parsertest`** reads `exampleSite/assets/parser-fixture.bib`, which deliberately
  contains quoted values, three levels of brace nesting, `\emph`, LaTeX accents, a
  `@string` line, a `@comment` entry, month names, a bare numeric year, a biblatex
  `date` with no `year`, and a DOI written as a full URL.
- **`openalextest`** adds `exampleSite/assets/openalex-fixture.json`, a recorded API
  response read from disk so the OpenAlex normaliser is tested offline: type mapping,
  a work with no venue, abstract reconstruction from the inverted index, and the merge
  between sources — one recorded work shares a DOI with a `.bib` entry, so the curated
  entry must win on title and venue while picking up the citation count and
  open-access flag.

Both write outside `exampleSite/`, because anything written inside it is seen by a
running `hugo server`, which rebuilds, which writes more files. If you change the
parser on purpose, re-record:

```bash
cp .test-build/parsertest/publications/index.json tools/expected-publications.json
cp .test-build/openalextest/publications/index.json tools/expected-openalex.json
```

### Continuous integration

`.github/workflows/ci.yml` runs the test suite, builds the example site with
`--panicOnWarning`, and — because the no-npm promise only holds if the committed
vendor output matches its sources — **fails if a fresh build produces anything
different from what is committed**. A Lighthouse job asserts accessibility, best
practices and SEO at 100; performance is reported but not gated, because a shared
runner is too noisy to fail a build on.

`.github/workflows/pages.yml` publishes the example site to GitHub Pages.

## Design notes

The look is meant to read as a printed book rather than a website with brown colours:

**Type.** EB Garamond for everything that is read, Courier Prime for everything that is
a label: navigation, dates, section titles, buttons, chips, code. Body text carries
old-style figures and common ligatures, so `1898` sits in the line like letters rather
than standing above it; anything that aligns in a column (CV years, publication years,
list dates) switches back to lining, tabular figures.

**Book furniture.** Sections are numbered in roman numerals. Bands are separated by a
fleuron sitting on the rule, and a post ends with one. The header closes and the footer
opens with a double rule. The home bio opens with a drop cap and a small-caps first
line. Prose is justified with automatic hyphenation above 640px and left-ragged below
it, where justification would open rivers. Images are framed as plates with centred,
small-caps captions. `{.sidenote}` puts a note in the margin, Tufte-style, on screens
wide enough to hold one.

**Patina.** Alongside the accent, each palette carries a `--color-gilt` — antique gold,
the tooling on a book spine. It is ornamental only: fleurons, section numerals, the
colophon mark, and the wash behind `<mark>` highlights. Never body text, and
contrast-checked at the 3:1 graphical-object floor rather than the text floor.

**Dark botanical.** Alternating bands and the footer carry a damask-ish lattice at 4%
(2.8% in the footer, which is endpaper rather than wallpaper). Inline SVG, so it costs
no request.

**Light and dark.** Light is parchment. Dark is chiaroscuro: a warm gilt glow at the top
of the page and a vignette pulling the edges into shadow — a lamp on a desk, not just a
dark background.

**Running head.** Once a page's own title scrolls away, it joins the header beside your
name, the way a book carries the chapter title across the top of the page.

**The portrait is a plate.** It sits under a round arch, behind an offset accent frame,
and is given a warm monochrome treatment so a photograph sits inside the palette rather
than beside it — returning to its own tones on hover. Both are opt-out:
`author.photoShape = "square"` and `author.photoTreatment = "none"`. The treatment is
**not** applied to content images by default, because greyscaling a research figure
destroys the data in it; opt in per image with the `duotone` class.

**Chapter openers.** A dated page opens like a chapter: fleuron, centred title,
small-caps byline, a thin-over-thick rule, then a versal and a small-caps opening line.
Standing pages keep the plain left-aligned header. Turn off site-wide with
`params.chapterOpeners = false`, or per page with `chapterOpener: false`.

**Ex libris.** The 404 and the taxonomy pages — the ones nobody designs — are set as a
bookplate: a double-ruled frame, the label in gilt small caps, and your monogram.

**Tweed.** Raised surfaces (cards, the citation block) carry a fine diagonal twill at a
4% wash. Tweed is a twill weave, so a diagonal is both more accurate and far quieter
than the houndstooth the mood boards reach for.

**Colophon.** Give a page `layout: colophon` and it ends with the note a book keeps at
the back: the typefaces it is set in, what built it, and when it was last revised. The
footer links to it automatically when the page exists. Configure with:

```toml
[params.colophon]
themeURL = "https://github.com/drmowinckels/hugo-darkacademia"
source = "https://github.com/you/your-site"   # optional
textFace = "EB Garamond"                      # optional overrides
labelFace = "Courier Prime"
```

The rest:

- **Bands.** Home sections alternate paper and surface across the full width, with
  numbered section labels in a sticky left rail — the page gets a rhythm instead of one
  flat column.
- **One accent, used deliberately.** Section numerals, year headings, dates, the rule
  under every page title, the drop cap, link underlines, and the hover bar on list rows.
  Nothing else is coloured.
- **Paper grain.** A fixed, 3.5% SVG noise layer. It is the difference between "a screen"
  and "a stock".
- **Hover is structural.** List rows reveal a 2px accent bar and a 5% accent wash; cards
  draw a short accent edge and lift 2px. No growing drop shadows.
- **The portrait gets an offset accent frame**, like a printer's register mark.

All of it is CSS custom properties, so a palette swap or an override in
`assets/css/custom.scss` restyles the whole system at once.

## Known limits

- **BibTeX nesting.** Field values may nest braces three deep, which covers real-world
  files; deeper nesting degrades to text up to the first closing brace. Go's regexp
  engine has no recursion, so a character-walking parser would be the fix if anyone
  hits it.
- **`and` inside a name.** Authors are split on `and`, so an institutional author
  containing that word is split in two. Rare enough to be a documented quirk.
- **`@string` abbreviations** are skipped, not expanded. Write the value out, or let
  OpenAlex supply the venue.
- **OpenAlex paging.** One request, up to 200 works. More than that needs cursor
  paging.
- **Tailwind classes in your content.** The stylesheet is generated from the theme's
  templates, so a Tailwind utility typed into your own markdown may not exist in the
  CSS. Use the theme's semantic classes (`.card`, `.btn`, `.tag`, `.callout`) or add
  your own rules in `assets/css/custom.scss`.
- **FontAwesome is ~80 KB of CSS, most of it unused.** That is the cost of the icon
  strategy: any FA Free name works in your config and content without rebuilding the
  theme. It is loaded deferred, so it does not block rendering, but if you want the
  bytes back the alternative is an SVG sprite of only the icons the theme uses — at the
  cost of needing a theme rebuild to add one.
- **No client-side search.** Deliberate for a personal site this size; a `index.json`
  output is already there if you want to add one.

## Licence

MIT. See [LICENSE.md](LICENSE.md).
