---
name: Artificer
description: Cameron's personal design system. AuDHD-optimized, Ghostty-rooted, dark-first with a paper-stock light mode and a Jazz Age Deco palette (burnished gold + royal purple). Use for tools, dashboards, agent UIs, terminals, settings panels — anything that must stay calm until something demands action. Do NOT use for marketing sites, kid-facing UI, or anywhere the goal is delight-via-stimulation.
---

# Artificer · v2.0.1

A neurodivergent-first design system for Cameron. Every token and rule here exists to reduce cognitive load for an AuDHD brain that **scans instead of reads** and holds **3–4 items** in working memory.

---

## When to use this

Use Artificer for:
- Internal tools, dashboards, admin panels
- Agent UIs, terminal-adjacent surfaces, dev tools
- Personal sites where "calm focus" is the brand
- Settings, configuration, log/history surfaces

Don't use Artificer for:
- Marketing/landing pages (it's intentionally not playful)
- Anything kid-facing or entertainment-focused
- E-commerce purchase flows (gold-as-interactive collides with sale-color conventions)
- Surfaces where bright energy is the point

---

## File map

| File | Purpose |
|---|---|
| `artificer.css` | All tokens + utility classes. The only stylesheet you need. |
| `artificer-theme.js` | Persistent theme control — dark / light / auto (auto follows the OS live); fills an empty `[data-theme-switch]` with Dark, Light and Auto. |
| `README.html` | System overview, principles, do/don't. |
| `colors.html` · `typography.html` · `spacing.html` | Foundations specs. |
| `components.html` · `patterns.html` · `notifications.html` | Live component specs. |
| `layout.html` | Layout primitives: `.stack`, `.cluster`, `.grid-auto`, `.container`, `.page-shell`. |
| `motion.html` | Duration/easing tokens, the five motion patterns, reduced-motion rules. |
| `overlay.html` | Modal, popover, tooltip, scrim. Six-rung z-index scale. Pairs with `artificer-focus.js`. |
| `forms-extended.html` | Field anatomy, validation, fieldsets, helper/error text. The twelve non-negotiable rules. |
| `data-display.html` | Tables, key-value lists, stat cards, progress. Tabular-nums everywhere. |
| `details.html` | Small interactions to try: hold to delete, submenus, rolling numbers, theme wipe, and the rest. |
| `status.html` | Stage board, lifecycle track and pips, command row, log tail, slide-over inspector. |
| `states.html` | Empty, loading, error — by duration. Skeleton sizing rules. |
| `a11y.html` | WCAG 2.2 audit, contrast ratios, focus rings, the a11y shipping checklist. |
| `artificer-icons.js` | Lucide-rooted icon set, Lucide-canonical names (legacy names alias; unknown names render a dashed placeholder). Auto-hydrates `<i data-icon="…">` placeholders. |
| `artificer-focus.js` | `ArtificerFocus.trap(el, {onEscape})` — focus-trap helper for modals/dialogs. |
| `icons.html` | Icon catalog + usage rules (16px viewBox, 1.5 stroke, inherit color). |
| `voice-and-tone.html` | Microcopy spec — empty states, errors, success, loading. 7-point checklist. |
| `tokens.json` | Machine-readable token export (for Tailwind, Figma, non-CSS consumers). |
| `print.css` | Print stylesheet. Forces ivory/navy paper mode, strips chrome. Load `media="print"`. |
| `assets/favicon.svg` · `assets/og-image.png` | Favicon (32px, SVG) and Open Graph card (1200×630, PNG; `og-image.svg` is its source). |

---

## The boilerplate (copy this)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>...</title>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <!-- Theme bootstrap — FIRST, before any CSS, so a dark page never flashes
       light. Key 'artificer.theme' (dot); dark-first. See QUICKSTART.md. -->
  <script>(function(){try{var s=localStorage.getItem('artificer.theme');var p=s==='light'||s==='dark';var l=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches;document.documentElement.setAttribute('data-theme',p?s:(l?'light':'dark'));}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();</script>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />
  <meta property="og:image" content="assets/og-image.png" />
  <link rel="stylesheet" href="artificer.css" />
  <link rel="stylesheet" href="print.css" media="print" />
  <script src="artificer-theme.js" defer></script>
  <script src="artificer-icons.js" defer></script>
</head>
<body>
  <main class="container container--md container--page">
    <!-- your content -->
    <div class="theme-switch" data-theme-switch></div>
  </main>
</body>
</html>
```

If you have **no file system** (chat-only artifact), inline the contents of `artificer.css` into a `<style>` block instead of linking it.

---

## Decision recipes

| User asks for… | Reach for… |
|---|---|
| A whole screen to start from | Copy a room: `room-console.html` (tool console), `room-workbench.html` (list and editor), `room-comparison.html` (matrix), `room-settings.html` (form), `room-reader.html` (article); shipped primitives only, so keep the classes and swap the data |
| App shell / full-viewport layout | `app-shell.html` — `.app-shell` + `.app-shell__content`; appbar + sidenav + content skeleton for tool surfaces, collapses to the drawer under `--bp-tablet` |
| Top app bar | `app-shell.html` — `.appbar` + `__brand`/`__search`/`__actions`/`__menu-btn`/`__spacer`; sticky tool chrome, clears the notch via `safe-area-inset` |
| Side navigation | `app-shell.html` — `.sidenav` + `.sidenav__group` (+ `.label`/`.count` slots); the section spine, one level deep, `.tree` for deeper |
| Mobile nav drawer | `app-shell.html` — `.nav-drawer` + `.nav-scrim`; takes over below `--bp-tablet` |
| Collapsible drawer groups | `navigation.html` — `<details class="sidenav__section">` per group; `<summary>` = group label + twisty, rows keep sidenav styling; the section holding `[aria-current="page"]` must be rendered `open` (consumer JS) |
| Theme switch in the drawer | `navigation.html` — `.sidenav__footer` holding `<div class="theme-switch" data-theme-switch></div>`, the last row of the menu |
| Breadcrumb | `navigation.html` — `.crumb` + `.crumb__sep`; where-am-I, nav's first rung |
| Button | `.btn` + `--primary`/`--secondary`/`--ghost`/`--icon` — one primary per view — `components.html` |
| Dashboard with file/agent list | `patterns.html` sidebar + tabs + content pane |
| Add a settings page | `forms-extended.html` `.field` blocks + fieldsets, grouped 3–5 per section |
| Form field / form (any kind) | `forms-extended.html` — label → input → hint/error, never placeholder-as-label |
| Confirmation dialog / modal | `overlay.html` — `.scrim` + `.modal`, wire `ArtificerFocus.trap()` for focus-trap |
| Tooltip / popover | `overlay.html` — `.tooltip` (label) or `.popover` (body content). Reveal on hover + keyboard focus: wrap trigger + `.tooltip` in `.has-tooltip`; place/arrow via `.tooltip--top/bottom/left/right`. Bare `.tooltip` stays a static box |
| Horizontal bar / meter / usage bar | `charts.html` — `.bar` + `.bar__track` + `.bar__fill` (width inline; fill bg any semantic token; fill bakes `display:block;height:100%` so it never collapses). Determinate % → `.progress` |
| Scale under a quota bar / tick gauge | `.tick-scale` under a `.progress` (+ `.tick-scale--threshold` with `style="--tick-at: 80%"`, + `.tick-scale__labels`) — `aria-hidden`; name the limit in the bar's text. Tick spacing on `--tick-step` (5%). — `states.html#tick-scale` |
| Page layout (sidebar/main) | `layout.html` — `.page-shell`, `.container` + `.container--{sm\|md\|lg}` (the base class is required — it carries width, centering, and inline padding; the size modifier only sets max-width; add `.container--page` on a top-level `<main>` for page block padding) |
| Blog / editorial / document top nav / masthead | `.masthead` (`artificer-editorial.css`) — non-sticky, no border; document counterpart to `.appbar`. Brand via `.wordmark`, theme switch at the foot of the page, not here — `navigation.html` |
| Title block for an article, with a drawing | `.editorial-hero.editorial-hero--sky` (`artificer-editorial.css`) — a line-drawn sunrise in light and moonrise in dark, in `--metal`. No JS, never moves. One per view; on phones it sits under the words. |
| Reading progress bar on an article | `.reading-progress` (`artificer-editorial.css`) + `data-reading-progress="<article id>"` + `aria-hidden="true"` with `artificer-reading.js`, then call `ArtificerReading.observe(document)`; a fixed 3px `--accent` bar, separate from the masthead. Opt-in, long articles only, one per page, never on a tool surface — `navigation.html#reading-progress` |
| Dim what you are not on (dark only) | `.focus-dim` on `.prose` (with `artificer-reading.js`, then `ArtificerReading.observe(document)`), on a `.table`, or on the parent of a form's fieldsets. In dark, what you are on stays lit and the rest steps back to `--fg-quiet`; light never dims. Badges, errors and buttons keep their color. For a long article, a table people work row by row, or a form with several groups — `room-reader.html` |
| Stacking children | `layout.html` — `.stack` (vertical), `.cluster` (horizontal wrap) |
| Card grid | `layout.html` — `.grid-auto` with `--min: 240px`, never hand-rolled flexbox |
| Command palette / ⌘K / "search anything" | `.palette` (= `.palette__search` combobox input + `.listbox` body) on a `.scrim` — `ArtificerOptions.combobox(input, list)` + `ArtificerFocus.trap()`, Esc closes; 5–7 results visible — `components-extended.html` |
| Combobox / dropdown / palette | One option-popover: `.menu` (actions) / `.listbox` (selection) + `__option`/`__label`/`__sep`/`__hint`/`--danger`; `.is-active` is the cursor. Behavior: `data-options` / `ArtificerOptions.enhance()` — `components-extended.html` |
| Tabs / view switcher | `.tabs` + `role=tablist`/`tab`/`tabpanel`; keyboard model via `ArtificerTabs.enhance()` (or `data-tabs` + `observe()`) — `patterns.html` |
| Segmented control / view-param switch | `.timerange` (time window, density) — NOT `.tabs` (tabs switch the whole view) — `navigation.html` |
| Accordion / disclosure | `.accordion` wrapping native `<details><summary>` + `.accordion__body` — keyboard + a11y for free, no JS — `components.html` |
| Chip / facet tag | `.chip` (+ `.chip__count`); faceted filters in a `.filter-bar` or `.cluster` — `composition.html` |
| Filter bar | `.filter-bar` + `.grow`; ALL filters in one top bar, never sprinkled into panels — `composition.html` |
| Search input | `.search`; the icon-slotted search box, `.appbar__search` in the bar — `forms-extended.html` |
| Toast / alert | `notifications.html` — pick tier by *action required*, not severity; silent by default — audible escalation only as a named, opt-in carve-out |
| Transient toast placement | Mount the `.notif` in a `.toast-region` (fixed corner stack on `--z-toast`, `+N more` via `.toast-region__more`); roles set at INSERT: urgent → `alert`, attention/info → `status`, background → none — `notifications.html` |
| Tree / file explorer / nested nav | `.tree` > `.tree__group` > `.tree__row` (+ `.tree__twisty`, `.tree__leaf`); `role=tree/treeitem/group`; keyboard ships via `data-tree` / `ArtificerTree.enhance()` — `components-extended.html` |
| HTML diagram node / flow / pipeline | `.dia-box` (HTML twin of `.dia-node`; `--accent`/`--ghost`/`--tab`) + `.flow`/`.flow__step`/`.flow__link`/`.flow-frame` for horizontal step-chains — `diagrams.html` |
| Phased timeline / numbered grouped stages | `.spine` + `.phase` (`.phase__marker` + `.phase__body` `.stack` of `.dia-box`) + `.phase--accent` — vertical numbered timeline where each step is a set — `diagrams.html` |
| Static / no-JS tree (SSR, docs) | `.tree--static` — nested `<details><summary class="tree__row">`; disclosure semantics, no JS — `components-extended.html` |
| Dense file tree / long docs tree | `.tree--dense` on any `.tree` — 24px rows for a mouse, touch unchanged; optional trailing `.count` — `components-extended.html` |
| Pagination | `.pagination` + `.pagination__gap`; `[aria-current=page]` marks the page; prev/next disable at ends; counted ranges only — `components-extended.html` |
| Persistent page banner | `.banner` + `--info/attention/urgent/success` + `.banner__body`/`.banner__actions` — a standing layout band, NOT the transient `.notif` — `components-extended.html` |
| Footer / colophon / fine print / attribution | **Three zones, in order — 1 and 3 optional, the spine always present.** (1) a `.grid-auto` of `.colophon__label` sections; (2) `.colophon__spine` — three POSITIONAL slots: **identity · sign-off · links**, first child starts, last ends, middle centres on the page; (3) `.colophon__fine` for the legal tier. A site with only a sign-off and a site with a full disclosure grid use the same primitive and differ only in which zones they fill. Any slot may be empty — keep the element to hold its column. Links slot: `<a>` for navigation, `<button class="btn btn--link">` for a control that ACTS (an SPA switching views) — never an `<a>` with a click handler. Prose auto-sans even inside `.surface-tool`; `.surface-document` flips any other prose island back — `layout.html` |
| Selected card / selected row / active choice | `.card--active` (`background: var(--bg)` + a full 1px accent ring) for a card, `.is-active` (`background: var(--bg-raised)`) for a list row — never `--accent-fill` as a large surface bg, its only rated text color is `--on-accent` — `components.html` |
| Bracket corners on the selection | `.brackets` beside `.card--active`, or on the selected `<tr>` of a `.table` — opt-in, one selection per group; still say it in markup (`aria-selected`, `aria-current` or `.sr-only`). — `components.html#brackets` |
| Split pane / master-detail | `.split-pane` + `.pane--active`/`.pane--inactive`; recession marks the unfocused pane — `composition.html` |
| Text workbench / editor panes / paste target | `.workbench` + `.workbench__pane` (`.workbench__header` + `.workbench__editor`); label lives in `.workbench__header` as a real `<label for>`, not a placeholder — a `.dash` BODY, not a sixth dash recipe — `composition.html` |
| Status pill | `.badge--{tier}` with a `.dot--{tier}` inside — dot AND text, never color alone |
| Status indicator (bare, no count) | `.dot--{accent\|attention\|urgent\|success}` |
| Count indicator | `.badge--{accent\|attention\|urgent\|success}` with number |
| Avatar | `.avatar` (image or initials) + `--sm`/`--lg`/`--xl`/`--square`; not `.dot` (8px status) or `.badge` (pill) — `components.html` |
| File upload / dropzone | `.file-field` (click-to-browse) → add `.file-field--drop` for a drag well; toggle `.is-dragover` on drag events — `components.html` |
| Dense table status / ✓✗~– cells | `.glyph--{success\|muted\|attention\|na}` tints ✓✗~– with a theme token; graphical (SC 1.4.11) so each pairs with `aria-label` — sparse/labeled status stays `.badge`+`.dot` — `data-display.html` |
| Icon inside button/link | `<i data-icon="search"></i>` — see `icons.html` for full set |
| Table of data | `data-display.html` — `.table`, right-align numerics, `font-variant-numeric: tabular-nums`; `.table--responsive` + `data-label` reflows to cards <640px (a `<th scope="row">` becomes the card header) |
| Wide table / diff / wider-than-phone block | `<div class="scroll-x" tabindex="0">…</div>` — content scrolls inside, never the page; `tabindex="0"` is load-bearing (axe scrollable-region-focusable). `.scroll-x--fade` adds self-hiding edge shadows — `keyboard.html` |
| Wide comparison matrix (tools × features) | Row-per-item + glyph/text cells → `.table--responsive` cards; interactive/score grids (cell buttons, heatmaps) → stay a table in `.scroll-x.scroll-x--fade` + `.table--sticky-col` (pins `tbody th:first-child` too). Never both below 640px — `data-display.html` |
| Key-value list | `.kv`; mono `<dl>` grid for metadata pairs, `.table` for real data — `data-display.html` |
| Properties / metadata block | `.kv.kv--props`; icon per key, divider per row, `.badge--steel` tags — `data-display.html#props` |
| Embedded diagram / media card | `.figure.figure--frame` + `.figure__bar` (`.eyebrow` + reset) + `.figure__body` — `diagrams.html#embed` |
| Live data indicator | `.live-tick` (pulsing dot) + `.last-updated` (timestamp); auto-updating regions still need an in-UI pause — `composition.html` |
| Stage board / kanban | `.board` > `.board__col` (`.board__head` + `.board__count`, `.board__list` of `.board__item`, `.board__empty`); stacks below 800px, many stages go in a `.scroll-x` — `status.html#board` |
| Lifecycle / where in the process is it | `.pips` (one line) or `.lifecycle` on inline SVG (names, side loop, off-ramp); `.is-done` is filled, `.is-current` is a ring, the rest are hollow, so it reads without color. `role="img"` + a label naming the stage — `status.html#lifecycle` |
| Command to copy | `.cmd-row` + `.cmd-row__text`/`.cmd-row__status` with `data-copy-row` + `artificer-copy.js`; the status names what was copied — `status.html#command` |
| Hold to delete | `.btn--destructive.btn--hold` + `data-hold` + `artificer-motion.js`; listen for `artificer:hold`. Held 1 second, or pressed twice. For a delete that cannot be undone; when undo is possible, prefer undo — `details.html#hold` |
| Removing a row | `ArtificerMotion.collapse(row)` fades it, closes the gap, and moves focus to the next row; returns a promise — `details.html#collapse` |
| Swipe actions on a row | `.swipe-row` > `.swipe-row__main` (with a visible `data-swipe-more` button) + `.swipe-row__actions`; never the swipe alone — `details.html#swipe` |
| Menu that grows from its button | `.popover.popover--grow` with `style="--grow-from: top right"` naming the corner nearest the button — `details.html#grow` |
| Submenu | `.menu-host` + `data-submenus`; the parent item has `aria-haspopup="menu"` + `aria-controls`, and the panel is `.popover.menu__sub` beside the `.menu`, `hidden`. One level — `details.html#triangle` |
| Number that changes / count that confirms | `ArtificerMotion.roll(el, value)` on a `.num`; digits roll up or down. For changes the person made, not live feeds (`.live-value`) — `details.html#roll` |
| Icon that confirms (copy to check) | `.icon-swap` around two icons, `.is-swapped` shows the second; `artificer-copy.js` sets it for you — `details.html#swap` |
| Progress ring with a check | `.progress-ring` (`role="progressbar"`, `--progress` 0 to 1, `.is-done`) for a small upload or save with a real percentage; otherwise `.progress` — `details.html#ring` |
| Wrong code / refused submit | `ArtificerMotion.shake(input)` once on submit, plus `aria-invalid` and a message that says what to do. Never while typing — `details.html#shake` |
| Like / star / toggle that saves | `ArtificerMotion.optimistic({ value, show, save, onError })`; shows at once, puts the last saved value back if the save fails — `details.html#optimistic` |
| Card that opens into a page | `ArtificerMotion.expand(card, () => page)`; the card grows into what you return. Call it the other way round to close — `details.html#expand` |
| More items on request | `.stagger` on the list when someone pressed "Show more". Never on page load — `details.html#stagger` |
| Rounded box inside a rounded box | `.nest` with `--nest-radius` (inner) and `--nest-gap`; outer radius is their sum — `details.html#nest` |
| Drag to reorder | `.drag-row` of `.drag-row__grip`, `.drag-row__name` and Move up and Move down icon buttons; add `.is-lifted` while held — `details.html#drag` |
| Group of people | `.avatar-group` of up to five `.avatar`, `role="group"` + a label that names them; spreads on hover — `details.html#avatars` |
| Carousel | `.carousel` (`tabindex="0"`, a label, `--carousel-item` width) of `.carousel__item`, with `data-carousel-step` buttons beside it. Last resort: use a list or grid when every item matters — `details.html#carousel` |
| Scrambled text / decode | `Whimsy.decode(el)` (`artificer-whimsy.js`) on short display text, on request. It is the view's one Whimsy moment — `details.html#still` |
| Make the wordmark playful / hopping stop | `<button class="wordmark" data-whimsy="hop">`: a press sends the gold stop along the word and back. Not in an app bar, which clips it, and not on a link that leaves the page. One Whimsy moment per view — `details.html#hop` |
| Sploot that naps / wakes when pressed | `<button class="sploot-wake sploot-host" aria-label="Wake Sploot"><span data-sploot="sleep" data-sploot-nap data-sploot-decorative></span></button>`. One Whimsy moment per view — `details.html#nap` |
| Something to play with on an empty page / constellation | `<div data-whimsy="constellation">`: stars to join with gold lines. Clear with `<button data-constellation-clear aria-controls="…">`. One Whimsy moment per view — `details.html#constellation` |
| A checklist worth finishing / gilded finish | `data-whimsy="gild"` around the checkboxes: the last tick draws a double gold line. For a list a person works through, never a form or a status. One Whimsy moment per view — `details.html#gild` |
| Log tail / live output | `.log` + `.log__body`/`.log__line`/`.log__time`/`.log__new` with `data-log` + `artificer-log.js`; follows the end until the reader scrolls up, then counts new lines — `status.html#log` |
| Slide-over inspector / detail drawer | `.modal.modal--side` in a `.scrim.scrim--flush`, `ArtificerFocus.trap()`, and `inert` on the page behind; a pane that stays beside the list is `.split-pane--inspector` — `status.html#inspector` |
| Age / time in stage | `.badge--ghost` on time; `.badge--attention` + `.dot` + the word "slow" past the threshold — `status.html#board` |
| Stat card / KPI strip / headline numbers (KPIs) | `.stat` — `.stat__label` + `.stat__value` (large and thin; in a `.kpi-strip` it shrinks to fit six digits, so write a longer number short: `1.2M`) + `.stat__row` + `.stat__delta`(`.down`); the cell of a `.kpi-strip`, max 4 per row — `data-display.html` |
| Dashboard shell | `.dash` + `.dash__topbar` (`.dash__title` + `.dash__actions`) — one frame, five recipes — `composition.html` |
| Chart / sparkline / gauge | `.sparkline`/`.sparkbars` (in tables, no axes), `.gauge`; series via `--series-1..5` — `charts.html` |
| Glyph sparkline / segmented progress (copies as text) | `.glyph-spark` (`role="img"` + `aria-label`, block eighths `▁` to `█`) in a table cell; `.glyph-meter` (`role="progressbar"`, `██ ██ ` then `░░` in `.glyph-meter__rest`) for a few countable steps. Block glyphs only. For a smooth percentage keep `.progress`. — `charts.html#glyph-marks` |
| Stats card / chart / badge as a static SVG (README image) | No script or outside file loads inside `<img>`. Paste `artificer inline` into the SVG's own `<style>`; template, bar scale, and rules in `docs/recipes/static-svg.md` |
| Text art / block glyphs / box drawing | Real text in JetBrains Mono at a whole-pixel size (20px on a 26px line), spacing reset, a thin stroke to close seams, `role="img"` + `aria-label`. Faint decoration goes in `content: attr(data-art)` — `docs/recipes/block-glyph-art.md` |
| Architecture / flow diagram | `.dia-node`/`.dia-edge` on inline SVG — `diagrams.html` |
| Syntax-highlighted code block | `.code-block` + the `.tok-*` roles — `components-extended.html` |
| Brand wordmark | `.wordmark` (renders `artificer.`) — `README.html` |
| Brand critter / mascot / Sploot | `<span data-sploot="pose">` + `artificer-sploot.js` — the corgi in block glyphs; stand/droopy/sleep/sniff/mini, `.sploot--sm`/`--lg`, `data-sploot-helmet`; one per view — `sploot.html` |
| Theme switch | `<div class="theme-switch" data-theme-switch></div>` — the module fills it with Dark, Light and Auto. Always last: the foot of the side menu or of the page. Never in a header, never floating |
| Tabular number | `.num` utility — sets `font-variant-numeric: tabular-nums`; drop on the cell, or the parent for a whole table — `data-display.html` |
| Short hint paragraph under a figure or field | `.note` — sister of `.meta`, smaller (label-sm); interface face on tool surfaces, body face on documents |
| Eyebrow / overline label | `.eyebrow` (+ `.eyebrow--accent`) — the only title of a callout or a figure bar. Never above a heading — `typography.html#doc-chrome` |
| Numbered section head / index label | `<h2 class="index-label"><span class="index-label__n">03</span> queue</h2>` renders `03 / queue.` — for pages that already have one. New screens leave the number out — `typography.html#doc-chrome` |
| Doc-page subsection header | `<h3 class="subsection-title">` — mono 700 body-md; sibling under `.section-title` — `typography.html#doc-chrome` |
| Callout / standing note | `.callout` + `.callout__title` (+ `--steel`/`--attention`/`--urgent`) — an inset tier rule inside a bordered raised box (never a `border-left` on a rounded box); the title names the tier in text — `typography.html#doc-chrome` |
| Inline static alert inside a card or form | `.alert` + `.alert__body`/`.alert__title`/`.alert__msg` (+ `--urgent`/`--attention`/`--info`/`--success`); React: `Alert` |
| Joined/segmented button row | `.btn-group` wrapping `.btn` siblings; React: `ButtonGroup` |
| Bordered vertical stack of rows | `.list-group` + `.list-group__item` (+ `--active`); React: `ListGroup`/`ListGroupItem` |
| Doc-page section header | `<h2 class="section-title">` — body face 500, mixed case, `--fg`, border-bottom rule; doc/spec chrome — `data-display.html` |
| Divider / horizontal rule | `<hr>` between sections, `<hr class="divider--end">` (double) at the end of a sheet, `<hr class="divider--aside">` (dotted) before an aside. Three styles, no more. — `typography.html#doc-chrome` |
| Live-spec / doc-page example container | `<figure class="figure">` + `<figcaption class="meta">…</figcaption>` — `.figure--frame`/`--flush` modifiers — `data-display.html` |
| Make it fun / playful / celebratory / rainbow | The sanctioned `.whimsy` layer, opt-in, one per view; never on chrome/status/data/errors. Palettes: spectrum (default), `.whimsy--brand`, `.whimsy--signature` (gold + purple), `.whimsy--silver`, `.whimsy--gold`. Pick by the "Which one?" table — `whimsy.html` |
| Night sky behind a hero or header band | `data-whimsy="sky"` / `.whimsy-sky` + `Whimsy.starfield()` — flowing brand field + seeded stars, dark only, rests with its wordmark on one timer; never behind data/status/errors/body copy — `whimsy.html` pattern 10 |
| Sunrise on that sky's horizon | `.whimsy-sky--dawn` beside `data-whimsy="sky"` — a still sunburst in `--accent` on the band's bottom edge; `--whimsy-dawn-r` / `--whimsy-dawn-x`; **dark only**, needs the starfield (`live-spec/whimsy.html` pattern 10) |
| Aurora in that sky | `.whimsy-sky--aurora` beside `data-whimsy="sky"` — the field drifts `--success` → `--steel` → `--brand-purple` instead of the brand cycle; same rules and same one moment — `whimsy.html` pattern 10 |
| A footer greeting the reader can finish | `data-whimsy-greeting-counter="…"` beside `data-whimsy-greeting` — the greeting becomes a button (one tab stop) and a press or a mouse shows the second line once, for good; opt-in per page, ignored in June — `whimsy.html` pattern 09 |
| Make it feel like paper / give it grain / material / texture / depth | `.tex-grain` / `.tex-dots` / `.tex-line` (`--hatch`/`--cross`/`--flute`/`--pinstripe`/`--arc`/`--dial`/`--ray`) / `.tex-paper` / `.tex-raised`, plus the drafting set `.tex-grid` (tool canvas), `.tex-ruled` (notes), `.tex-perf` (receipt card), `.tex-deboss` (decorative only); hueless + motionless, never on data/status/errors — `texture.html` |
| Skipped row / disabled control hatching | `.tex-off` (`artificer-texture.css`) on the skipped `<tr>` or a disabled button (not a `.select`) — a second channel; the word ("Skipped") still carries the state. — `texture.html#off` |
| Empty state / error / loading copy | `voice-and-tone.html` — never improvise microcopy |
| Loading state / UI | `states.html` — pick by *duration*: nothing → disabled label → skeleton → progress → background |
| Long wait, nothing to count | `.progress--indeterminate` + `role="progressbar"` + `aria-label` with concrete copy, NO `aria-valuenow/min/max` — `states.html` |
| Refreshing a value in place | `.live-value[data-refreshing]` recedes the stale value + `.live-value__dot` pulses — NOT `.skeleton` (would blank it) — `composition.html` |
| Animation / transition | `motion.html` — `--dur-fast` + `--ease`. Don't invent durations. |
| z-index | `motion.html` / `overlay.html` — six rungs only: `--z-{base\|raised\|overlay\|popover\|modal\|toast}` |
| Pre-ship a11y check | `a11y.html` — a11y shipping checklist before merging |
| Token in non-CSS context | Read `tokens.json` |
| PDF / print output | Add `<link rel="stylesheet" href="print.css" media="print">` |
| Hero/landing page | **Don't** — wrong system. Suggest a brand-marketing system instead. |

### SPA lifecycle (icons / whimsy / theme + modal re-trap)

Icons, theme, and whimsy arm their own `MutationObserver` on DOM ready —
SPA-mounted `[data-icon]` / `[data-theme-switch]` / `[data-whimsy]` /
`[data-whimsy-greeting]`
nodes hydrate and bind automatically. Tabs, options, and tree enhance on
explicit calls. For nodes that mount after first paint in those modules,
use the lifecycle API:

- **`ArtificerIcons.observe(root?)` / `Whimsy.observe(root?)` /
  `ArtificerTheme.observe(root?)`** — framework-agnostic. Hydrates `root` now,
  then a `MutationObserver` re-hydrates inserted nodes (idempotent guards make
  it cheap). Returns a disconnect fn. Use for vanilla / Vue / Svelte / streamed
  content.
- **React:** `useIcons(ref?)` / `useWhimsy(ref?)` hydrate on mount; the `Icon`
  component already self-hydrates. For content that streams in after mount,
  prefer `observe()`.
- **Theme persistence key is `'artificer.theme'` (a DOT).** Vanilla and the
  React `useTheme` must agree on it or theme won't survive the
  SPA↔first-paint boundary.
- **Modal re-trap:** `ArtificerFocus.trap()` recomputes focusables on **every
  Tab**, so controls added while the modal is open are reachable automatically
  — you do **not** re-trap for that. The only thing fixed at open is **initial
  focus**. If you swap modal content (e.g. a wizard step) and want focus moved
  to the new first control, `release()` then `trap()` again (or `.focus()` the
  new target yourself).

---

## The ten non-negotiables

1. **Dark is default.** Light mode is a paper alternative, not the primary.
2. **Max 2 semantic colors on screen at once.** Brand purple + gold = one "Cameron" signal, doesn't count.
3. **Bold 3–5 anchor words per paragraph.** Use `class="anchor"` or `<b>`. Primary scanning mechanism. When prose arrives as data, mark anchors as `**…**` in the source and promote each marked span to `<b class="anchor">` at render — single-level only, never nested.
4. **At most one primary CTA per screen** — zero is valid. Everything else is `.btn--secondary` or `.btn--ghost`.
5. **5–7 items max** in any list/palette/menu before progressive disclosure.
6. **No pure black.** `#1D1F21` is the darkest value in the system.
7. **Honor `prefers-reduced-motion`** — durations collapse to 0ms (already wired in CSS).
8. **WCAG 2.2 AA floor** — 4.5:1 for body text. Run `scripts/contrast.mjs` on any new pairing.
9. **Never mix rounded and sharp corners** in one view.
10. **Voice is literal, direct, lightly deadpan.** No metaphor, sarcasm, or figurative copy. Autism demands clarity.

### Status-density carve — budgets, not absolutes, on status-dense tool surfaces

Rules 2, 4, and 5 read as absolutes. On a status-dense, read-only surface
(monitoring, fleet dashboards) the colors and interaction load arrive with
the data — they're facts, not decoration a designer chose. These are
budgets-with-exemptions, not exceptions that swallow the rule:

- **Color budget (rule 2).** A status-dense tool surface is exempt when the
  colors ARE the data — a fleet-state table can legitimately show 5 tier
  colors at once. Discipline: low-saturation dot+text chips, never filled
  pills; filled treatment stays reserved for the urgent tier and the
  connection-loss banner. Decoration still budgets at 2 — the exemption
  doesn't extend to anything that isn't the data itself.
- **List cap (rule 5).** A primary data table is not a "list" — it's
  governed by the table recipes, not this cap. The cap still governs
  panels, fact clusters, and menus: ≤5 items per labeled group in a detail
  panel.
- **Primary CTA (rule 4).** "At most one" includes zero. A read-only
  surface with no CTA at all — only selection, tabs, toggles, external
  links — is valid, not a violation.

---

## Token cheatsheet

```
SURFACES --bg / --bg-raised / --bg-overlay / --bg-inactive
TEXT --fg / --fg-secondary / --fg-muted / --fg-disabled / --border

INTERACTIVE --accent gold text — links, focus, secondary buttons
                --accent-bright hover state
                --accent-fill gold background — SMALL controls only (buttons, badges);
                    never a selected-card/surface bg, pairs only with --on-accent

ATTENTION --attention dusty rose text — "look when you can"
                --attention-fill rose background

URGENT --urgent brick red text — errors, blocking
                --urgent-fill brick red background

SUCCESS --success apothecary green — completed
META --steel / --steel-fill — chrome, secondary UI

BRAND --brand-purple / --brand-purple-fill — wordmarks, masthead, NOT semantic

TYPE --font-mono JetBrains Mono
                                  · BODY FACE for tool surfaces (dashboards,
                                    terminals, data tables, settings panels)
                                  · ALWAYS for code, identifiers, file paths,
                                    numerals — including inside documents
                --font-body Bricolage Grotesque
                                  · BODY FACE for document surfaces (writeups,
                                    READMEs, reports, design docs)
                --font-interface Recursive
                                  · Labels, controls, badges, form fields, nav
                                    — on both tool AND document surfaces
                                  · --font-sans is a legacy alias of --font-body
                --font-display Poiret One
                                  · Page titles and big single numbers, 2rem and up
                                  · One thin weight; digits are not fixed-width

                Decision rule. >3 paragraphs of running prose → document → sans body.
                Mostly chrome around data → tool → mono body. Same project can mix.
                Anti-pattern: setting prose in mono and then overriding `.meta`,
                headings, tables back to sans. If you're escaping the body face,
                the body face is wrong — flip it.
                Type utilities set size + line-height only — compose vertical
                rhythm with `.stack` (gap-owned), not margins.

SPACING --s-xs(4) sm(8) md(16) lg(24) xl(32) 2xl(48)
RADII --radius-sm(3 · buttons) md(4 · cards) lg(6 · overlays only) pill(999 · toggle/chip)
MOTION --dur-instant(80) fast(160) max(300) · ease cubic-bezier(.2,.7,.3,1)
```

---

## Utility classes

```
TYPE .t-display .t-headline-lg .t-headline-md .t-body-lg .t-body-md
           .t-label-md .t-label-sm .t-code
           .anchor (bold anchor word) · .meta (secondary color)

BUTTONS .btn + .btn--primary | --secondary | --ghost | --destructive
           [disabled] for inactive
           .btn--icon (square 44px, needs aria-label) + .btn--icon-prominent
           when it stands ALONE as a primary control (hamburger, modal close)

CARDS .card + .card--active | --attention | --urgent

FORMS .field > label + .input | .select | .textarea + .hint | .error

BADGES .badge + .badge--accent | --attention | --urgent | --success | --ghost
           .badge--steel (meta tier: versions, languages, maturity — whisper
           tint, never a solid steel fill; no text clears AA on solid steel)
DOTS .dot + .dot--accent | --attention | --urgent | --success

PANES .pane--active (inset 1px accent outline) · .pane--inactive (55% opacity, desaturated)

KBD <kbd>⌘ ↵</kbd>
THEME <div class="theme-switch" data-theme-switch></div> (empty; last on the page or in the side menu)
        (empty — the module injects the glyph; cycles dark → light → auto)
```

Coming from Bootstrap/Tailwind `warning`? That tier is **`--attention`** here —
across badge, dot, card, notif, and banner. One name per tier; there is no
`warning` alias.

---

## Anti-patterns vs patterns

```html
<!-- ANTI: three semantic colors competing -->
<div>
  <button class="btn btn--primary">Save</button>
  <button class="btn btn--destructive">Delete</button>
  <span class="badge badge--attention">2 reviews</span>
</div>

<!-- PATTERN: one primary, others demoted -->
<div>
  <button class="btn btn--primary">Save</button>
  <button class="btn btn--ghost">Delete</button>
  <span class="badge badge--ghost">2 reviews</span>
</div>
```

```html
<!-- ANTI: prose with no anchors. Nothing to scan. -->
<p>The agent finished writing the section and is now waiting for the editor to review the changes before continuing.</p>

<!-- PATTERN: 3 anchor words. Bolded path makes sense alone. -->
<p>The <b>writer agent</b> finished the section. <b>Waiting on editor</b> to review before <b>continuing</b>.</p>
```

```html
<!-- ANTI: placeholder-only label, vague error -->
<input class="input" placeholder="API key" aria-invalid="true" />
<span class="error">Invalid input</span>

<!-- PATTERN: persistent label, specific remediation -->
<div class="field">
  <label for="k">API key</label>
  <input id="k" class="input" aria-invalid="true" />
  <span class="error">Missing <code>sk-</code> prefix. Paste the full key from console.</span>
</div>
```

```html
<!-- ANTI: 12 items in a flat list -->
<ul><li>...</li>... 12 items ...</ul>

<!-- PATTERN: 5 + "show more", or grouped with labeled dividers -->
<ul><li>...</li>... 5 items ...</ul>
<button class="btn btn--ghost">Show 7 more</button>
```

---

## Composition cheatsheet

When you're past atoms and need to lay out a real product surface, the shell
is always **`.dash`** (frame + `.dash__topbar`) + a `density-*` + a body built
from shipped primitives. The five recipes (these are RECIPES, not classes —
there is no `.dash-*` class):

| Surface | Recipe (`.dash` + body) | Density default |
|---|---|---|
| Metrics overview | `.kpi-strip` over a chart | `.density-cozy` |
| Ops console / log view | `.split-pane` + log stream + `.table` | `.density-compact` |
| Observability | chart grid (`.grid-2` / `.grid-auto`) | `.density-cozy` |
| Records / queues | `.table` is the body | `.density-compact` |
| Master / detail | `.split-pane` | `.density-cozy` |

### Charts — non-negotiable

- **5 series max.** Beyond that → split chart, group, or sequential ramp (`--ramp-1..5`).
- **No pies above n=3.** Bar chart. Always.
- **Sparklines have no axes.** Use `.sparkline` / `.sparkbars` inside tables.
- **2 gridlines max.** Baseline + one mid.
- **Bars start at zero.** Lines may fit Y-range.
- **Tabular numerals** wherever a number renders. Already wired via `--font-mono`.
- **No entry animation by default.** Honor `prefers-reduced-motion`.
- **Muted series is a stance.** Series slots alias semantic tokens on purpose — color alone fails CVD validators. A second channel (label, shape, line style, position) is mandatory on every multi-series categorical chart.
- **Light mode has fewer channels than dark** — attention collapses toward gold. Categorical series + an attention marker together need a glyph or label to carry the distinction, not color alone.
- **Diverge vs. ramp.** `--diverge-low|mid|high` for valenced scales with two charged ends; `--ramp-1..5` for magnitude where one end is neutral.

### Diagrams — non-negotiable

- **`.dia-node` + `.dia-edge` + `.dia-edge-label`** — apply directly to inline SVG `<rect>`/`<path>`/`<text>`.
- **`.dia-box`** — HTML/CSS twin of `.dia-node` for DOM diagrams (React Flow, hand-laid flows); same `--dia-*` tokens. Variants `--accent` / `--ghost` / `--tab` (tint via `style="--dia-tab: var(--series-3)"`, any series token).
- **`.flow`** — horizontal step-chain: `.flow__step` (a `.dia-box`) + `.flow__link` connector (`--dashed` = async/return) + `.flow-frame` (dashed, labeled phase group). Vertical numbered grouped-step timeline = `.spine`/`.phase`.
- **`.spine`** — vertical numbered timeline where each `.phase` holds a GROUP of nodes: `.phase__marker` (numbered badge) + `.phase__body` (a `.stack` of `.dia-box`). `.phase--accent` marks the pivotal station (one per timeline).
- **1 accent node per diagram** (`.dia-node--accent`) — the diagram's subject.
- **Ghost = planned** (`.dia-node--ghost`, dashed border).
- **Edge stroke encodes resolution:** default = step, `--strong` = closes the flow, `--dashed` = async/return.
- **9 nodes ceiling.** Group beyond that.
- **Mermaid:** initialize with `theme:'base'` + `themeVariables` reading CSS vars (snippet in `live-spec/diagrams.html`).
- **React Flow:** wrap in `.rf-artificer`.
- **Excalidraw palette:** take stroke and fill hexes from the dark block of `tokens.json` (strokes `fg`, `fgSecondary`, `accent`, `attention`; fills `bg`, `bgRaised`, `bgOverlay`). "Architect" roughness for system maps; "artist" for sketches.
- **`<defs>` ids are document-scoped.** Namespace per instance (`arrow-<id>`) when repeating a diagram component; never hard-code one inside it.
- **Interactive nodes:** `tabindex="0"` + `role="button"` + `aria-label` + Enter/Space. Focus ring free from the global catch-all.

---

## Voice rules

- **Literal.** Name the thing. Don't gesture.
- **Direct.** Front-load the action. "Save changes" > "Click here to save your changes."
- **Lightly deadpan.** Wit lives in restraint, not in jokes. A palette showing exactly 5 things is funnier than any pun.
- **No metaphor in errors.** "Build failed: missing close brace at line 214" beats "Looks like things went sideways."
- **No sarcasm anywhere.** Autism demands clarity; sarcasm is confusing.

---

## Versioning & attribution

- **v0.1** · 2026 · personal use, no license required for Cameron's projects.
- Palette inspired by 1920s–50s Jazz Age Deco screen-print posters.
- Surface scale rooted in [Ghostty](https://ghostty.org) terminal defaults.
- Contrast values are pre-tuned; don't substitute hexes without re-running contrast checks.
