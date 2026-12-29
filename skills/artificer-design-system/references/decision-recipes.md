## Decision recipes

| User asks for… | Reach for… |
|---|---|
| A whole screen to start from | Copy a room: `../../../live-spec/room-console.html` (tool console), `room-workbench.html` (list and editor), `room-comparison.html` (matrix), `room-settings.html` (form), `room-reader.html` (article); shipped primitives only, so keep the classes and swap the data |
| App shell / full-viewport layout | `../../../live-spec/app-shell.html` — `.app-shell` + `.app-shell__content`; appbar + sidenav + content skeleton for tool surfaces, collapses to the drawer under `--bp-tablet` |
| Top app bar | `../../../live-spec/app-shell.html` — `.appbar` + `__brand`/`__search`/`__actions`/`__menu-btn`/`__spacer`; sticky tool chrome, clears the notch via `safe-area-inset` |
| Side navigation | `../../../live-spec/app-shell.html` — `.sidenav` + `.sidenav__group` (+ `.label`/`.count` slots); the section spine, one level deep, `.tree` for deeper |
| Mobile nav drawer | `../../../live-spec/app-shell.html` — `.nav-drawer` + `.nav-scrim`; takes over below `--bp-tablet` |
| Breadcrumb | `../../../live-spec/navigation.html` — `.crumb` + `.crumb__sep`; where-am-I, nav's first rung |
| Dashboard with file/agent list | `../../../live-spec/patterns.html` sidebar + tabs + content pane |
| Add a settings page | `../../../live-spec/forms-extended.html` `.field` blocks + fieldsets, grouped 3–5 per section |
| Form field / form (any kind) | `../../../live-spec/forms-extended.html` — label → input → hint/error, never placeholder-as-label |
| Confirmation dialog / modal | `../../../live-spec/overlay.html` — `.scrim` + `.modal`, wire `ArtificerFocus.trap()` |
| Tooltip / popover | `../../../live-spec/overlay.html` — `.tooltip` (label) or `.popover` (body content) |
| Page layout (sidebar/main) | `../../../live-spec/layout.html` — `.page-shell`, `.container` + `.container--{sm\|md\|lg}` (include the base class); add `.container--page` on a top-level `<main>` for page block padding |
| Blog / editorial / document top nav / masthead | `../../../live-spec/navigation.html` — `.masthead` (`artificer-editorial.css`), non-sticky document counterpart to `.appbar`; brand via `.wordmark`, theme switch at the foot of the page, not here |
| Reading progress bar on an article | `../../../live-spec/navigation.html#reading-progress` — `.reading-progress` (`artificer-editorial.css`) + `data-reading-progress="<article id>"` + `aria-hidden="true"` with `artificer-reading.js`, then call `ArtificerReading.observe(document)`; a fixed 3px `--accent` bar, separate from the masthead. Opt-in, long articles only, one per page, never on a tool surface |
| Dim what you are not on (dark only) | `../../../live-spec/room-reader.html` — `.focus-dim` on `.prose` (with `artificer-reading.js`, then `ArtificerReading.observe(document)`), on a `.table`, or on the parent of a form's fieldsets. In dark, what you are on stays lit and the rest steps back to `--fg-quiet`; light never dims. Badges, errors and buttons keep their color. For a long article, a table people work row by row, or a form with several groups |
| Stacking children | `../../../live-spec/layout.html` — `.stack` (vertical), `.cluster` (horizontal wrap) |
| Card grid | `../../../live-spec/layout.html` — `.grid-auto` with `--min: 240px`, never hand-rolled flexbox |
| Command palette / ⌘K / "search anything" | `../../../live-spec/components-extended.html` — `.palette` (= `.palette__search` combobox input + `.listbox` body) on a `.scrim`; `ArtificerOptions.combobox(input, list)` + `ArtificerFocus.trap()`, Esc closes; 5–7 results visible |
| Combobox / dropdown / palette | `../../../live-spec/components-extended.html` — one option-popover: `.menu` (actions) / `.listbox` (selection) + `__option`/`__label`/`__sep`/`__hint`/`--danger`; `.is-active` is the cursor; behavior via `data-options` / `ArtificerOptions.enhance()` |
| Tabs / view switcher | `../../../live-spec/patterns.html` — `.tabs` + `role=tablist`/`tab`/`tabpanel`; keyboard model via `ArtificerTabs.enhance()` (or `data-tabs` + `observe()`) |
| Segmented control / view-param switch | `../../../live-spec/navigation.html` — `.timerange` (time window, density) — NOT `.tabs` (tabs switch the whole view) |
| Accordion / disclosure | `../../../live-spec/components.html` — `.accordion` wrapping native `<details><summary>` + `.accordion__body` — keyboard + a11y for free, no JS |
| Chip / facet tag | `../../../live-spec/composition.html` — `.chip` (+ `.chip__count`); faceted filters in a `.filter-bar` or `.cluster` |
| Filter bar | `../../../live-spec/composition.html` — `.filter-bar` + `.grow`; ALL filters in one top bar, never sprinkled into panels |
| Search input | `../../../live-spec/forms-extended.html` — `.search`; the icon-slotted search box, `.appbar__search` in the bar |
| Toast / alert | `../../../live-spec/notifications.html` — pick tier by *action required*, not severity |
| Transient toast placement | `../../../live-spec/notifications.html` — mount the `.notif` in a `.toast-region` (fixed corner stack on `--z-toast`); roles set at INSERT: urgent → `alert`, attention/info → `status`, background → none |
| Tree / file explorer / nested nav | `../../../live-spec/components-extended.html` — `.tree` > `.tree__group` > `.tree__row` (+ `.tree__twisty`, `.tree__leaf`); keyboard ships via `data-tree` / `ArtificerTree.enhance()` |
| Static / no-JS tree (SSR, docs) | `../../../live-spec/components-extended.html` — `.tree--static` — nested `<details><summary class="tree__row">`; disclosure semantics, no JS |
| Dense file tree / long docs tree | `../../../live-spec/components-extended.html` — `.tree--dense` on any `.tree` — 24px rows for a mouse, touch unchanged; optional trailing `.count` |
| Pagination | `../../../live-spec/components-extended.html` — `.pagination` + `.pagination__gap`; `[aria-current=page]`; prev/next disable at ends; counted ranges only |
| Persistent page banner | `../../../live-spec/components-extended.html` — `.banner` + `--info/attention/urgent/success`; a standing layout band, NOT the transient `.notif` |
| Split pane / master-detail | `../../../live-spec/composition.html` — `.split-pane` + `.pane--active`/`.pane--inactive`; recession marks the unfocused pane |
| Text workbench / editor panes / paste target | `../../../live-spec/composition.html` — `.workbench` + `.workbench__pane` (`.workbench__header` + `.workbench__editor`); label lives in `.workbench__header` as a real `<label for>`, not a placeholder |
| Avatar | `../../../live-spec/components.html` — `.avatar` (image or initials) + `--sm`/`--lg`/`--xl`/`--square`; not `.dot` (8px status) or `.badge` (pill) |
| File upload / dropzone | `../../../live-spec/components.html` — `.file-field` (click-to-browse) → add `.file-field--drop` for a drag well; toggle `.is-dragover` on drag events |
| Live data indicator | `../../../live-spec/composition.html` — `.live-tick` (pulsing dot) + `.last-updated` (timestamp); auto-updating regions still need an in-UI pause |
| Stage board / kanban | `../../../live-spec/status.html#board` — `.board` > `.board__col` (`.board__head` + `.board__count`, `.board__list` of `.board__item`, `.board__empty`); stacks below 800px, many stages go in a `.scroll-x` |
| Lifecycle / where in the process is it | `../../../live-spec/status.html#lifecycle` — `.pips` (one line) or `.lifecycle` on inline SVG (names, side loop, off-ramp); `.is-done` is filled, `.is-current` is a ring, the rest are hollow, so it reads without color. `role="img"` + a label naming the stage |
| Command to copy | `../../../live-spec/status.html#command` — `.cmd-row` + `.cmd-row__text`/`.cmd-row__status` with `data-copy-row` + `artificer-copy.js`; the status names what was copied |
| Hold to delete | `../../../live-spec/details.html#hold` — `.btn--destructive.btn--hold` + `data-hold` + `artificer-motion.js`; listen for `artificer:hold`. Held 1 second, or pressed twice. For a delete that cannot be undone; when undo is possible, prefer undo |
| Removing a row | `../../../live-spec/details.html#collapse` — `ArtificerMotion.collapse(row)` fades it, closes the gap, and moves focus to the next row; returns a promise |
| Swipe actions on a row | `../../../live-spec/details.html#swipe` — `.swipe-row` > `.swipe-row__main` (with a visible `data-swipe-more` button) + `.swipe-row__actions`; never the swipe alone |
| Menu that grows from its button | `../../../live-spec/details.html#grow` — `.popover.popover--grow` with `style="--grow-from: top right"` naming the corner nearest the button |
| Submenu | `../../../live-spec/details.html#triangle` — `.menu-host` + `data-submenus`; the parent item has `aria-haspopup="menu"` + `aria-controls`, and the panel is `.popover.menu__sub` beside the `.menu`, `hidden`. One level |
| Number that changes / count that confirms | `../../../live-spec/details.html#roll` — `ArtificerMotion.roll(el, value)` on a `.num`; digits roll up or down. For changes the person made, not live feeds (`.live-value`) |
| Icon that confirms (copy to check) | `../../../live-spec/details.html#swap` — `.icon-swap` around two icons, `.is-swapped` shows the second; `artificer-copy.js` sets it for you |
| Progress ring with a check | `../../../live-spec/details.html#ring` — `.progress-ring` (`role="progressbar"`, `--progress` 0 to 1, `.is-done`) for a small upload or save with a real percentage; otherwise `.progress` |
| Wrong code / refused submit | `../../../live-spec/details.html#shake` — `ArtificerMotion.shake(input)` once on submit, plus `aria-invalid` and a message that says what to do. Never while typing |
| Like / star / toggle that saves | `../../../live-spec/details.html#optimistic` — `ArtificerMotion.optimistic({ value, show, save, onError })`; shows at once, puts the last saved value back if the save fails |
| Card that opens into a page | `../../../live-spec/details.html#expand` — `ArtificerMotion.expand(card, () => page)`; the card grows into what you return. Call it the other way round to close |
| More items on request | `../../../live-spec/details.html#stagger` — `.stagger` on the list when someone pressed "Show more". Never on page load |
| Rounded box inside a rounded box | `../../../live-spec/details.html#nest` — `.nest` with `--nest-radius` (inner) and `--nest-gap`; outer radius is their sum |
| Drag to reorder | `../../../live-spec/details.html#drag` — `.drag-row` of `.drag-row__grip`, `.drag-row__name` and Move up and Move down icon buttons; add `.is-lifted` while held |
| Group of people | `../../../live-spec/details.html#avatars` — `.avatar-group` of up to five `.avatar`, `role="group"` + a label that names them; spreads on hover |
| Carousel | `../../../live-spec/details.html#carousel` — `.carousel` (`tabindex="0"`, a label, `--carousel-item` width) of `.carousel__item`, with `data-carousel-step` buttons beside it. Last resort: use a list or grid when every item matters |
| Scrambled text / decode | `../../../live-spec/details.html#still` — `Whimsy.decode(el)` (`artificer-whimsy.js`) on short display text, on request. It is the view's one Whimsy moment |
| Make the wordmark playful / hopping stop | `../../../live-spec/details.html#hop` — `<button class="wordmark" data-whimsy="hop">`: a press sends the gold stop along the word and back. Not in an app bar, which clips it, and not on a link that leaves the page. One Whimsy moment per view |
| Sploot that naps / wakes when pressed | `../../../live-spec/details.html#nap` — `<button class="sploot-wake sploot-host" aria-label="Wake Sploot"><span data-sploot="sleep" data-sploot-nap data-sploot-decorative></span></button>`. One Whimsy moment per view |
| Something to play with on an empty page / constellation | `../../../live-spec/details.html#constellation` — `<div data-whimsy="constellation">`: stars to join with gold lines. Clear with `<button data-constellation-clear aria-controls="…">`. One Whimsy moment per view |
| A checklist worth finishing / gilded finish | `../../../live-spec/details.html#gild` — `data-whimsy="gild"` around the checkboxes: the last tick draws a double gold line. For a list a person works through, never a form or a status. One Whimsy moment per view |
| Log tail / live output | `../../../live-spec/status.html#log` — `.log` + `.log__body`/`.log__line`/`.log__time`/`.log__new` with `data-log` + `artificer-log.js`; follows the end until the reader scrolls up, then counts new lines |
| Slide-over inspector / detail drawer | `../../../live-spec/status.html#inspector` — `.modal.modal--side` in a `.scrim.scrim--flush`, `ArtificerFocus.trap()`, and `inert` on the page behind; a pane that stays beside the list is `.split-pane--inspector` |
| Age / time in stage | `../../../live-spec/status.html#board` — `.badge--ghost` on time; `.badge--attention` + `.dot` + the word "slow" past the threshold |
| Key-value list | `../../../live-spec/data-display.html` — `.kv`; mono `<dl>` grid for metadata pairs, `.table` for real data |
| Properties / metadata block | `../../../live-spec/data-display.html#props` — `.kv.kv--props`; icon per key, divider per row, `.badge--steel` tags |
| Embedded diagram / media card | `../../../live-spec/diagrams.html#embed` — `.figure.figure--frame` + `.figure__bar` (`.eyebrow` + reset) + `.figure__body` |
| Syntax-highlighted code block | `../../../live-spec/components-extended.html` — `.code-block` + the `.tok-*` roles |
| Brand wordmark | `../../../live-spec/README.html` — `.wordmark` (renders `artificer.`) |
| Brand critter / mascot / Sploot | `../../../live-spec/sploot.html` — `<span data-sploot="pose">` + `artificer-sploot.js`; poses stand/droopy/sleep/sniff/mini, `.sploot--sm`/`--lg`, `data-sploot-helmet`; one per view, never on load-bearing UI |
| Theme switch | `<div class="theme-switch" data-theme-switch></div>` — the module fills it with Dark, Light and Auto. Always last: the foot of the side menu or of the page. Never in a header, never floating |
| Tabular number | `.num` utility — sets `font-variant-numeric: tabular-nums`; drop on the cell, or the parent for a whole table |
| Short hint paragraph under a figure or field | `.note` — sister of `.meta`, smaller (label-sm); interface face on tool surfaces, body face on documents |
| Eyebrow / overline label | `.eyebrow` (+ `.eyebrow--accent`) — the only title of a callout or a figure bar. Never above a heading — `../../../live-spec/typography.html#doc-chrome` |
| Numbered section head / index label | `../../../live-spec/typography.html#doc-chrome` — `<h2 class="index-label"><span class="index-label__n">03</span> queue</h2>` renders `03 / queue.` — for pages that already have one. New screens leave the number out. |
| Doc-page subsection header | `<h3 class="subsection-title">` — mono 700 body-md; sibling under `.section-title` — `../../../live-spec/typography.html#doc-chrome` |
| Callout / standing note | `.callout` + `.callout__title` (+ `--steel`/`--attention`/`--urgent`); the title names the tier in text — `../../../live-spec/typography.html#doc-chrome` |
| Inline static alert inside a card or form | `.alert` + `.alert__body`/`.alert__title`/`.alert__msg` (+ `--urgent`/`--attention`/`--info`/`--success`); React: `Alert` |
| Joined/segmented button row | `.btn-group` wrapping `.btn` siblings; React: `ButtonGroup` |
| Bordered vertical stack of rows | `.list-group` + `.list-group__item` (+ `--active`); React: `ListGroup`/`ListGroupItem` |
| Doc-page section header | `<h2 class="section-title">` — mono 500, mixed case, `--fg`, border-bottom rule; doc/spec chrome |
| Divider / horizontal rule | `../../../live-spec/typography.html#doc-chrome` — `<hr>` between sections, `<hr class="divider--end">` (double) at the end of a sheet, `<hr class="divider--aside">` (dotted) before an aside. Three styles, no more. |
| Live-spec / doc-page example container | `<figure class="figure">` + `<figcaption class="meta">…</figcaption>` — `.figure--frame`/`--flush` modifiers |
| Make it fun / playful / celebratory / rainbow | `../../../live-spec/whimsy.html` — the sanctioned `.whimsy` layer, opt-in, one per view; never on chrome/status/data/errors |
| Night sky behind a hero or header band | `../../../live-spec/whimsy.html` pattern 10 — `data-whimsy="sky"` / `.whimsy-sky` + `Whimsy.starfield()`; flowing brand field + seeded stars, dark only, rests with its wordmark on one timer; never behind data/status/errors/body copy |
| Sunrise on that sky's horizon | `.whimsy-sky--dawn` beside `data-whimsy="sky"` — a still sunburst in `--accent` on the band's bottom edge; `--whimsy-dawn-r` / `--whimsy-dawn-x`; **dark only**, needs the starfield (`../../../live-spec/whimsy.html` pattern 10) |
| Aurora in that sky | `.whimsy-sky--aurora` beside `data-whimsy="sky"` — the field drifts `--success` → `--steel` → `--brand-purple` instead of the brand cycle; same rules and same one moment — `../../../live-spec/whimsy.html` pattern 10 |
| A footer greeting the reader can finish | `data-whimsy-greeting-counter="…"` beside `data-whimsy-greeting` — the greeting becomes a button (one tab stop) and a press or a mouse shows the second line once, for good; opt-in per page, ignored in June — `../../../live-spec/whimsy.html` pattern 09 |
| Make it feel like paper / give it grain / material / texture / depth | `../../../live-spec/texture.html` — `.tex-grain` / `.tex-dots` / `.tex-line` / `.tex-grid` / `.tex-ruled` / `.tex-perf` / `.tex-deboss` / `.tex-paper` / `.tex-raised`; hueless + motionless, never on data/status/errors |
| Skipped row / disabled control hatching | `../../../live-spec/texture.html#off` — `.tex-off` (`artificer-texture.css`) on the skipped `<tr>` or a disabled button (not a `.select`) — a second channel; the word ("Skipped") still carries the state. |
| Footer / colophon / fine print / attribution | `../../../live-spec/layout.html` — `.colophon`: optional `.grid-auto` of `.colophon__label` sections, then the always-present `.colophon__spine` (three positional slots: identity · sign-off · links), then optional `.colophon__fine` (legal tier); prose auto-sans even inside `.surface-tool` — `.surface-document` flips any other prose island back |
| Selected card / selected row / active choice | `../../../live-spec/components.html` — `.card--active` (`background: var(--bg)` + a full 1px accent ring — never a `border-left` on a rounded box) for a card, `.is-active` (`background: var(--bg-raised)`) for a list row; never `--accent-fill` as a large surface bg — its only rated text color is `--on-accent` |
| Bracket corners on the selection | `../../../live-spec/components.html#brackets` — `.brackets` beside `.card--active`, or on the selected `<tr>` of a `.table` — opt-in, one selection per group; still say it in markup (`aria-selected`, `aria-current` or `.sr-only`). |
| Button | `../../../live-spec/components.html` — `.btn` + `--primary`/`--secondary`/`--ghost`/`--icon`; one primary per view |
| Status pill | `.badge--{tier}` with a `.dot--{tier}` inside — dot AND text, never color alone |
| Status indicator (bare, no count) | `.dot--{accent\|attention\|urgent\|success}` |
| Count indicator | `.badge--{accent\|attention\|urgent\|success}` with number |
| Dense table status / ✓✗~– cells | `../../../live-spec/data-display.html` — `.glyph--{success\|muted\|attention\|na}` tints ✓✗~– with a theme token; graphical (SC 1.4.11) so each pairs with `aria-label` — sparse/labeled status stays `.badge`+`.dot` |
| Icon inside button/link | `<i data-icon="search"></i>` — see `../../../live-spec/icons.html` for full set |
| Table of data | `../../../live-spec/data-display.html` — `.table`, right-align numerics, `font-variant-numeric: tabular-nums` |
| Stat card / KPI strip / headline numbers (KPIs) | `../../../live-spec/data-display.html` — `.stat` (`.stat__label` + `.stat__value` + `.stat__row` + `.stat__delta`), the cell of a `.kpi-strip`, max 4 per row |
| Chart / sparkline / gauge | `../../../live-spec/charts.html` — Artificer-styled chart patterns; `.sparkline`/`.sparkbars` (in tables, no axes), `.gauge` |
| Glyph sparkline / segmented progress (copies as text) | `../../../live-spec/charts.html#glyph-marks` — `.glyph-spark` (`role="img"` + `aria-label`, block eighths `▁` to `█`) in a table cell; `.glyph-meter` (`role="progressbar"`, `██ ██ ` then `░░` in `.glyph-meter__rest`) for a few countable steps. Block glyphs only. For a smooth percentage keep `.progress`. |
| Stats card / chart / badge as a static SVG (README image) | `../../../docs/recipes/static-svg.md` — no script or outside file loads inside `<img>`; paste `artificer inline` into the SVG's own `<style>` |
| Text art / block glyphs / box drawing | `../../../docs/recipes/block-glyph-art.md` — real text in JetBrains Mono at a whole-pixel size (20px on a 26px line), spacing reset, a thin stroke to close seams, `role="img"` + `aria-label`. Faint decoration goes in `content: attr(data-art)` |
| Architecture / flow diagram | `../../../live-spec/diagrams.html` — system/architecture diagrams in the palette |
| HTML diagram node / React Flow node | `../../../live-spec/diagrams.html` — `.dia-box` (HTML twin of `.dia-node`) + `--accent`/`--ghost`/`--tab` (tint via `style="--dia-tab: var(--series-3)"`); reads the same `--dia-*` tokens |
| Flow / pipeline / horizontal step-chain | `../../../live-spec/diagrams.html` — `.flow` + `.flow__step` (a `.dia-box`) + `.flow__link` (`--dashed` for async) + `.flow-frame` (phase group) |
| Phased timeline / numbered stages, each a set | `../../../live-spec/diagrams.html` — `.spine` + `.phase` (`.phase__marker` badge + `.phase__body` `.stack` of `.dia-box`) + `.phase--accent` (one per timeline) |
| Dashboard shell / page composition | `../../../live-spec/composition.html` — `.dash` + `.dash__topbar` (`.dash__title` + `.dash__actions`); combining patterns into full pages |
| Empty state / error / loading copy | `../../../live-spec/voice-and-tone.html` — never improvise microcopy |
| Loading state / UI | `../../../live-spec/states.html` — pick by *duration*: nothing → disabled label → skeleton → progress → background |
| Horizontal bar / meter / usage bar | `../../../live-spec/charts.html` — `.bar` + `.bar__track` + `.bar__fill` (width inline; fill bg any semantic token); fill bakes `display:block;height:100%`. Determinate % → `.progress` |
| Scale under a quota bar / tick gauge | `../../../live-spec/states.html#tick-scale` — `.tick-scale` under a `.progress` (+ `.tick-scale--threshold` with `style="--tick-at: 80%"`, + `.tick-scale__labels`) — `aria-hidden`; name the limit in the bar's text. Tick spacing on `--tick-step` (5%). |
| Hover/focus tooltip | `../../../live-spec/overlay.html` — wrap trigger + `.tooltip` in `.has-tooltip` (reveals on hover + `:focus-within`); place/arrow via `.tooltip--top/bottom/left/right`. Bare `.tooltip` stays static |
| Long wait, nothing to count | `../../../live-spec/states.html` — `.progress--indeterminate` + `role="progressbar"` + `aria-label` with concrete copy, NO `aria-valuenow/min/max` |
| Refreshing a value in place | `../../../live-spec/composition.html` — `.live-value[data-refreshing]` + `.live-value__dot`; NOT `.skeleton` (would blank it) |
| Animation / transition | `../../../live-spec/motion.html` — `--dur-fast` + `--ease`. Don't invent durations. |
| z-index | `../../../live-spec/overlay.html` — six rungs only: `--z-{base\|raised\|overlay\|popover\|modal\|toast}` |
| Pre-ship a11y check | `../../../live-spec/a11y.html` — a11y shipping checklist before merging |
| Token in non-CSS context | Read `../../../src/tokens.json` |
| PDF / print output | Add `<link rel="stylesheet" href="print.css" media="print">` |
| Hero/landing page | **Don't** — wrong system. Suggest a brand-marketing system instead. |
