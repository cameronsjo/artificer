# Artificer — consumer rules for Claude Code

> Drop this file into your project root. Claude Code reads it automatically and
> follows Artificer's rules from then on. This is the **consumer half** of the
> system's rules — the hard rules, the surface decision, the token cheatsheet,
> recipes, composition, voice, the five motion patterns, Brand, the Whimsy
> layer, and the form / a11y / voice checklists.
>
> New here? Read **`QUICKSTART.md`** first (files → a working themed button in
> ~25 lines), then this file and **`reference/SKILL.md`** (the single-file
> cheatsheet). Open any page under **`live-spec/`** in a browser for the live
> visual reference.

## Hard rules — do not break

1. **Use existing tokens.** Never write hex codes, hardcoded `px` for spacing, or invented `cubic-bezier` curves. If the value isn't in `artificer.css` (search for `--`), don't use it. *(The sole exception is the **Whimsy** layer — see § Whimsy — which is opt-in, bounded, and the one place full-spectrum color and looping motion are sanctioned.)*
2. **Use existing utility classes.** `.stack`, `.cluster`, `.grid-auto`, `.container`, `.btn`, `.card`, `.field`, `.notif`, etc. Don't recreate them with bespoke flexbox. Modifier classes (e.g. `.container--*`) require their base class alongside them — the base carries the box (width, centering, inline padding); a size modifier only tunes max-width, and `.container--page` adds page-level block padding.
3. **One primary CTA per view.** `.btn--primary` shows up at most once per visible screen — zero is valid too; a read-only surface owes no CTA. Secondary actions use `.btn--secondary` or `.btn--ghost`.
4. **Lists cap at 7 visible items** (default 5). Beyond that: progressive disclosure, search, or grouping. A primary data table isn't a "list" — it's governed by the table recipes, not this cap.
5. **Anchor words bold** — 3–5 `<b class="anchor">` per paragraph in body content. This is the system's primary scan mechanism, not optional emphasis. When prose arrives as data rather than markup, mark anchors as `**…**` in the data and promote each marked span to `<b class="anchor">` at render — single-level only, never nested.
6. **Notifications tier by action required**, not severity — and they are **silent by default**: visual-only, with audible escalation only as a carve-out that names its specific event class, is opt-in (or trivially disabled), and never carries the meaning alone. See the four `.notif--*` modifiers.
7. **Numbers use `font-variant-numeric: tabular-nums`** — there's a `.num` utility, or set on parent.
8. **z-index uses the six rungs only**: `--z-base | --z-raised | --z-overlay | --z-popover | --z-modal | --z-toast`. No improvising.
9. **Honor `prefers-reduced-motion`.** Already wired. Don't add hard-coded `transition: 600ms` that bypasses `--dur-*`.
10. **WCAG 2.2 AA floor.** Every focusable element gets a `:focus-visible` outline (already wired). Every form field gets a `<label for>`. Every status uses dot+text, not color alone.

## One system, many applications — the uniformity doctrine

Artificer renders the **same** across every application that consumes it —
same experience, same look, same everything. Consumption is
**copy-paste-repeat**, not reinterpretation: identical vendoring, identical
tokens, identical primitives, identical behavior-module patterns; only the
application's content differs.

- **Custom implementations only when absolutely necessary.** A primitive that
  almost fits gets used, not forked. A missing primitive is a gap to report,
  not an invitation to improvise.
- **Necessity is feedback.** Every genuinely necessary divergence gets filed
  upstream so the system can rule: codify it as canon, or close the gap that
  forced it. A divergence that isn't worth filing isn't worth keeping.
- **Divergences carry receipts.** Each kept divergence is documented in the
  app's `docs/artificer-adaptations.md` with its rationale and its upstream
  issue number — undocumented drift is a bug. The per-entry template lives in
  the `artificer-feedback` skill (§ Downstream decision log).
- **Behavior comes from the modules.** Framework apps take the pure state
  machines (e.g. `ArtificerTabs.nextIndex`) and keep DOM ownership;
  hand-rolling a keyboard model the module already ships is a custom
  implementation, and the bar above applies.

## First decision — what surface is this?

Before you write any CSS, decide: **is this a tool surface or a document surface?** The answer determines the body font and a couple of other defaults. If you skip this, you'll end up setting prose in monospace, which is the single fastest way to make Artificer feel wrong.

| | **Tool surface** | **Document surface** |
|---|---|---|
| What it is | Dashboards, consoles, terminals, log views, settings panels, command palettes, data tables, IDE-adjacent UI — anywhere the user came to *do something* | Writeups, READMEs, reports, postmortems, design docs, onboarding explainers, marketing-adjacent pages — anywhere the user came to *read something* |
| Body font | `var(--font-mono)` | `var(--font-body)` |
| Default size | 14px in dark, 16px in light (`--t-read-size`) | the same; articles use `.prose` (16px dark, 19px light) |
| Mono shows up in… | Most things | Code, identifiers, file paths, numerals, table cells |
| Interface face (`var(--font-interface)`) shows up in… | Labels, hints, microcopy | Labels, controls, form fields — chrome, not prose |
| Mental model | Mono *is* the voice — every line is "data" | Mono is the *exception* — used to mark things that aren't prose |

**The same project can mix both.** A settings page is a tool. The README explaining the settings is a document. Use the right default for the right page; don't try to make one rule cover both.

**Why this matters.** Monospace gives every glyph the same horizontal slot. That's an asset for column-aligned numbers and code, and a liability for prose: it kills kerning cues, mutes bold/italic contrast, and flattens the anchor-word scan mechanism that Artificer's whole reading model depends on. When the *whole page* is mono, **nothing stands out** — which defeats the point.

**Anti-pattern.** A written analysis with embedded data tables, set in mono throughout, with three explicit overrides back to sans (`.meta`, `h3`, `th`). That's the tell: if you're spending the type budget *escaping* the body face, the body face is wrong. Flip it — sans body, mono only on the identifiers and numbers — and the overrides disappear.

## Token cheatsheet

```css
/* Colors — always semantic, never raw */
var(--bg) /* base surface */
var(--bg-raised) /* cards, sidebar */
var(--bg-overlay) /* modals, palette */
var(--bg-inactive) /* unfocused panes */
var(--fg) /* primary text */
var(--fg-secondary) /* secondary text — meta, hints */
var(--fg-muted) /* steel-blue — code comments and marks, never text a reader needs: 3.05:1 dark, 3.83:1 light on --bg. Meta text is --fg-secondary */
var(--fg-disabled) /* disabled text */
var(--accent) /* primary interactive — gold (dark) / sienna (light) */
var(--accent-bright) /* hover/focus accent */
var(--accent-fill) /* button bg, filled badges — SMALL controls only; never a selected-card/surface bg (pair only with --on-accent) */
var(--on-accent) /* text on accent-fill */
var(--brand-purple) /* Cameron's purple — wordmark, brand surfaces; pair with --brand-purple-bright for hover */
var(--success) /* apothecary green */
var(--attention) /* dusty rose */
var(--urgent) /* brick red */
var(--border) /* dividers, input borders */

/* Spacing */
var(--s-xs) /* 4 */
var(--s-sm) /* 8 */
var(--s-md) /* 16 — default gap */
var(--s-lg) /* 24 */
var(--s-xl) /* 32 */
var(--s-2xl) /* 48 */

/* Type — read this. The default depends on surface kind. */
var(--font-mono) /* JetBrains Mono — code, identifiers, file paths,
                          numerals, dense UI chrome (toolbars, status bars,
                          terminals). Default body face for TOOL surfaces:
                          dashboards, consoles, log views, data tables. */
var(--font-body) /* Bricolage Grotesque — prose. Default body face for DOCUMENT
                          surfaces: writeups, READMEs, reports, settings
                          explainers, marketing-adjacent content. */
var(--font-interface) /* Recursive — labels, controls, badges, form
                          fields, nav. Chrome, not prose — on BOTH tool and
                          document surfaces. --font-sans is a legacy alias of
                          --font-body, kept resolvable for public-API back-compat. */
var(--font-display) /* Poiret One — page titles and big single numbers (.t-display,
                          h1.dash__title, .stat__value). One thin weight: never under
                          2rem, never bold. Its digits are not fixed-width, so a
                          column of numbers never uses it. */
/* Text people read takes var(--t-read-size), --t-read-label-size (field labels) or
                          --t-read-sm-size (hints). They grow in light, so check a
                          layout in both modes. Controls keep --t-label-*. */
/* Sizes via classes: .t-display (the page title, 64px, 48px on a phone), .t-headline-lg/md, .t-body-lg/md, .t-label-md/sm */
/* Type utilities set size + line-height only; compose vertical rhythm
                          with .stack (gap-owned), not margins. */
/* Prose / doc-chrome utilities: .meta (--font-body, body-md, fg-secondary,
                          max-width 66ch), .note (sister of .meta — label-sm
                          fg-secondary; interface face on a tool surface, body
                          face on a document), .num
                          (tabular-nums), .section-title (--font-body 500 22px/--t-headline-md-size mixed case
                          --fg border-bottom — doc-page h2 chrome). */

/* Radius */
var(--radius-sm) /* 3 — inputs, badges */
var(--radius-md) /* 4 — cards, popovers */
var(--radius-lg) /* 6 — modals */
var(--radius-pill) /* 999 — fully-rounded pills: toggle track, chip */

/* Line and depth: lines carry structure, depth has three jobs (§ Line and depth) */
var(--rule-stepped) /* three gold lines, thick to thin: stops for a linear-gradient().
                          Header, side menu, article title and sections only */
var(--metal) /* brass line: banner frame, header and menu rules, field edge. Never text */
var(--bg-plate) + var(--shadow-lift) /* a step up: the banner, the thing that needs you */
var(--bg-sheet) + var(--shadow-overlay) /* floats: modal, palette (popovers use --shadow-popover) */
var(--bg-well) + var(--shadow-sink) /* a step down: inputs, search, code */
var(--bg-rail) /* side navigation */
var(--border-control) /* edge of a control, at least 3:1 */
var(--fg-placeholder) /* placeholder text, at least 4.5:1 on a well */

/* Motion */
var(--dur-instant) /* 80ms — hover/focus */
var(--dur-fast) /* 160ms — default */
var(--dur-max) /* 300ms — modal entry. Ceiling. */
var(--ease) /* cubic-bezier(.2,.7,.3,1) — single curve */
var(--ease-linear) /* linear — continuous translation ONLY (pattern #02) */

/* Focus ring — geometry tokenized; color is --accent */
var(--focus-width) /* 2px */
var(--focus-offset) /* 2px — outside the box (default) */
var(--focus-offset-loose) /* 4px — sliders/thumbs */
var(--focus-offset-inset) /* -2px — nav items, table rows, tabs */

/* Stroke weights — drawn marks (diagrams, charts, linework) pick a rung */
var(--stroke-hair) /* 1px — outlines, rails, leaders */
var(--stroke-fine) /* 1.5px — the emphasized line */
var(--stroke-bold) /* 3px — the one heavy rule in a drawing; no shipped class reads it yet */

/* z-index — six rungs, no improvising */
var(--z-base) var(--z-raised) var(--z-overlay) var(--z-popover) var(--z-modal) var(--z-toast)

/* Breakpoints (v0.10.0) — max-width, mobile-first-down. CSS @media CANNOT
   read these vars, so tokens.json is the source of truth (JS/Tailwind/Figma)
   and the literal @media widths in artificer.css are kept equal to them. */
var(--bp-mobile) /* 640 — phone; stacks grids, .table--responsive reflows */
var(--bp-tablet) /* 800 — split-pane + appbar collapse, drawer takes over */
var(--bp-wide)   /* 1200 — wide desktop */
```

```css
/* Chart / categorical scale — exist in CSS + tokens.json (chart object).
   Series are aliases of semantic tokens, so they track theme. */
var(--series-1) /* …5 — categorical, 5 max. 1=gold 2=steel 3=purple 4=green 5=rose */
var(--ramp-1)   /* …5 — single-hue sequential (magnitude). NOT --series-ramp-* */
var(--diverge-low|mid|high) /* signed deltas: brick → neutral → green */
var(--chart-grid|chart-grid-strong|chart-axis) /* chart chrome */
```

**Responsive & touch.** The **44px target is a NAV rule** (a11y #8: "in
nav") — desktop form controls stay dense on purpose. Every other pointer
target floors at **≥24×24px** or the WCAG spacing exception (SC 2.5.8);
dense-table affordances are the audited exception below that. Touch devices escalate
automatically via `@media (pointer: coarse)` (btn/inputs/checkbox/radio/
toggle/slider grow to ≥44px on a finger; mouse desktops are untouched).
**The coarse-pointer floor covers BARE `<button>`s too** — a small indicator
button (pagination pip, dot) inflates to 44px on a real touch device (and
only there: emulators report `pointer: fine`). That's intended for real
controls; an indicator that must stay visually small overrides
`min-width`/`min-height` back down and carries its ≥44px hit area on a
`::before` overlay (`position:absolute; inset:-18px` on an 8px dot).
Sticky/fixed chrome (`.appbar`, `.nav-drawer`) clears the notch with
`env(safe-area-inset-*)` — set `viewport-fit=cover`. Wide data tables reflow
to cards below 640px with `.table--responsive` + `data-label` on each `<td>`.
Type **sizes are `rem`** (root is never overridden) so text honors the
browser font-size preference, not just zoom — **never set a px `html`/`:root`
font-size** (it silently re-breaks this). Spacing/radii/component-internal
padding stay px. Fluid `clamp()` type is allowed **only** on editorial hero
titles (an editorial-hero carve) — never the
core scale or tool UI.

## Line and depth

**Lines carry structure.** Group with space and a hairline, not a filled box. A
stepped gold line (`--rule-stepped`) edges the header, the side menu and a page's
title block. **Stepped corners** mark what needs a person: `.banner--attention`,
`.banner--urgent` and the one `.btn--primary`. The classes draw both. Never add
stepped corners to a card, a field or a banner that asks for nothing.

**Depth has three jobs, and no others:**

| Job | Looks like | Use |
|---|---|---|
| What needs you, and what floats | A step up | `.banner`; `.modal`, `.palette`, `.popover` |
| What you type into, and code | A step down | `.input`, `.search`, `.workbench`, `.code-block`, `.log` |
| What you press | Moves down 1px | `.btn--primary`, `.btn--destructive` |

A stat, a table, a chart, a filter bar or a list never gets a shadow or a fill.

**Mono marks data:** ids, code, commands, numbers in cells. Titles use the body
face (`.t-display` for the page title); labels, hints and navigation use the
interface face.

**In a table a status is a word and a dot**, not a filled pill, so finished rows
stay quiet. The word takes the cell's type and the dot follows it, so a status
lines up with the plain words above and below. The same `.badge` outside a table keeps its fill.

## The short checklist (owner-picked 2026-12-24)

Hold every screen to these nine before it ships.

1. **No colored left borders.** Mark a tier with a line above and below, or in
   the title. Mark the current item with a gold line under its label.
2. **Delete extra text.** If the screen works without a sentence, cut it.
3. **Never open a modal from a modal.** Change the first one, or use a page.
4. **Write plain copy.** Short, common words.
5. **Critique it, then delete more.**
6. **Badges are for exceptions.** Passed, running and on time are plain words.
   Failed, waiting and slow get the badge.
7. **No layout shift.** A state change never changes weight, border width or
   padding. Loading takes the same space as the loaded content.
8. **Make the full row clickable.** A list row is one `<a>` or `<button>`. A table
   row gets one `.row-link` in its name cell.
9. **Use one skeleton.** One per view, in the shape of what replaces it.

### The rest of the checklist (owner-shared 2026-12-27)

The nine above are the ones people miss most. A screen passes these too.

**Words**

- Use one word per idea, everywhere. No code names.
- Put extra help in a tooltip, not under the label.
- Say each fact once per page.
- Give a field one label. Add a hint only for a limit people can't guess.
- Name the action on a button: "Create project", not "Submit".
- No small label above a heading, no all caps.
- Number only real steps, and write 1, not 01.
- Say what went wrong and what to do. Never "Oops! Something went wrong".
- No arrows in a button's label.

**Honest details**

- Never make up a number, a quote or a customer.
- Write dates one way and numbers one way.
- Use real photos and real logos. Never draw a stand-in.
- Pick an icon for its meaning. No sparkles, no emoji.
- Show a live dot only on data that is live.
- No symbols between words, and no odd characters.

**Less**

- Use as few borders as you can. Never put a box in a box.
- Use color only for meaning. Size and weight come first.
- Use as few type sizes as you can.
- No glows, no gradients and no grid backgrounds. The Texture layer's grids are fine when someone asks for one.
- Drop counts, times and tiles nobody acts on. Hide a section that doesn't apply.

**Layout**

- Keep related things close and groups apart.
- Put a control next to what it changes.
- Let one thing stand out per view, above the fold on a laptop.
- Keep every page the same width.
- Line up every edge. Buttons side by side are the same height.
- Style the scrollbar inside a panel.

**Behavior**

- Use one filled button per view.
- Show a summary first, then "Show more".
- Keep tabs and filters in the URL.
- Make it feel like one app: reuse the component, and change its sibling pages too.
- No toast for what the person can already see happened.

**What moves**

- Only the thing that changed.
- A menu grows from the button that opened it.
- A card lifts while it is held, not when pointed at.
- Waiting shows a skeleton or real progress, never a spinner.
- With reduced motion on, nothing.

**How it moves**

- Three speeds: 80ms for small, 160ms for most, 300ms for big.
- Fast start, soft landing. Never a slow start.
- A staggered list lands within 300ms in total.
- Bounce belongs to a finger, so it is left to the device.
- Move, scale or fade. Don't animate size or position.

**Where Artificer differs:** a gradient or a glow is allowed only in Whimsy, on
request. Size may animate in two places: a bar filling its own fixed track, and
the gap closing after a delete. `.eyebrow` stays only as a callout's or a figure
bar's own title.

**Charts:** straight lines, square marks, and every isolated point visible.

## Recipe — when asked to build…

| Ask | Use |
|---|---|
| "A whole screen to start from" | Copy a room from `live-spec/`: `room-console.html`, `room-workbench.html`, `room-comparison.html`, `room-settings.html`, `room-reader.html`. Keep the classes, swap the data. |
| "App shell / full-viewport layout" | `.app-shell` + `.app-shell__content` — appbar + sidenav + content skeleton for tool surfaces; collapses to the drawer under `--bp-tablet`. Tune with knobs, never redefine the grid: `--shell-rail` (rail width), `--shell-gap` (rail↔content gap). Sticky rail: `.sidenav--sticky` (+ `--sidenav-sticky-top` to clear sticky chrome). |
| "Top app bar" | `.appbar` + `__brand`/`__search`/`__actions`/`__menu-btn`/`__spacer` — sticky tool chrome; clears the notch via `safe-area-inset`. |
| "Side navigation" | `.sidenav` + `.sidenav__group` (+ `.label`/`.count` slots) — the section spine; one level deep, `.tree` for deeper. |
| "Mobile nav drawer" | `.nav-drawer` + `.nav-scrim` — takes over below `--bp-tablet`. |
| "Collapsible drawer groups / dense drawer nav" | `<details class="sidenav__section">` wrapping each group — `<summary>` takes the group-label treatment + twisty, rows keep full sidenav styling. The section holding `[aria-current="page"]` MUST be rendered `open` (consumer JS owns the attribute). Drawer/full-width only — never compose with `.sidenav--rail`. |
| "Theme switch in the drawer (mobile)" | `.sidenav__footer` holding `<div class="theme-switch" data-theme-switch></div>` — the last row of the side menu, on desktop and in the drawer. |
| "Add a settings page" | `.page-shell` + `.container--md` + `<fieldset class="card">` (a `.stack` that starts with an `h2`) + `.field` blocks, 3–5 fields per group. From 720px the group name sits beside its fields. |
| "Breadcrumb" | `.crumb` + `.crumb__sep` — where-am-I; nav's first rung. |
| "Button" | `.btn` + `--primary`/`--secondary`/`--ghost`/`--icon` — one primary per view (Hard rule #3). |
| "Search input" | `.search` — the icon-slotted search box; `.appbar__search` in the bar. |
| "Chip / facet tag" | `.chip` (+ `.chip__count`) — faceted filters in a `.filter-bar` or `.cluster`. |
| "Confirmation dialog" | `.scrim` + `.modal` + `ArtificerFocus.trap()` — see `overlay.html` in live system |
| "Tooltip" | Wrap a trigger + `.tooltip` in `.has-tooltip`; the tooltip reveals on `:hover` AND `:focus-within` (keyboard path, WCAG 1.4.13) and hides on blur. Place + draw the arrow with `.tooltip--top/bottom/left/right`. A bare `.tooltip` with no `.has-tooltip` ancestor stays a static always-visible box (backward compatible). |
| "Toast" | `.notif` + tier modifier; pick by action-required not severity. For transient on-screen placement, mount the `.notif` in a `.toast-region` (fixed corner-anchored stack on `--z-toast`; `--top-right`/`--bottom-left`/… + `.toast-region__more`). A toast IS a `.notif` in the region — no separate toast class. |
| "Status pill" | `.badge--{tier}` + `.dot--{tier}` inside. Coming from Bootstrap/Tailwind `warning`? That tier is `--attention` here (badge, dot, card, notif, banner) — one name per tier, no `warning` alias. Meta/info (versions, languages, maturity): `.badge--steel` — a whisper tint, never a solid steel fill (no text color clears AA on solid `--steel-fill`). |
| "Dense table status / ✓✗~– cells" | `.glyph--{success\|muted\|attention\|na}` — the themeable anti-emoji for comparison grids (✓ `--success`, ✗ `--fg-muted`, ~ `--attention`, – `--fg-secondary`). Emoji are OS-rendered and ignore the theme; glyphs are real text tinted by a token. They're graphical objects (WCAG SC 1.4.11, 3:1 floor): each pairs with `role="img"` + `aria-label`, never the mark alone. Sparse/labeled status stays `.badge`+`.dot`. |
| "Loading state" | Pick by duration: <100ms nothing · 100–500ms disabled label · 500ms–2s `.skeleton` · >2s `.progress` with concrete copy · >10s background. Long wait with nothing to count: `.progress--indeterminate` + concrete copy ("Deploying to us-east-1…", never bare "Deploying…"). |
| "Horizontal bar / meter / usage bar" | `.bar` (row) + `.bar__track` + `.bar__fill` (width inline; fill background is any semantic token — `--accent-fill`, a `--series-*`, or a `--diverge-*`). The fill bakes `display:block; height:100%` so it never collapses to zero. Determinate progress with a % → `.progress`; a static magnitude/usage bar → `.bar`. |
| "Scale under a quota bar / tick gauge" | `.tick-scale` under a `.progress` (+ `.tick-scale--threshold` with `style="--tick-at: 80%"`, + `.tick-scale__labels`) — `aria-hidden`; name the limit in the bar's text. Tick spacing on `--tick-step` (5%). |
| "Refreshing a value in place" | `.live-value[data-refreshing]` recedes the stale value + `.live-value__dot` pulses; fresh value fades in on `.live-value`'s transition. NOT `.skeleton` (would blank it). |
| "Live data indicator" | `.live-tick` (pulsing dot) + `.last-updated` (timestamp) — auto-updating regions still need an in-UI pause (a11y #13). |
| "Stage board / kanban" | `.board` > `.board__col` (`.board__head` + `.board__count`, `.board__list` of `.board__item`, `.board__empty`); stacks below 800px, many stages go in a `.scroll-x`. Demo: `status.html#board`. |
| "Lifecycle / where in the process is it" | `.pips` (one line) or `.lifecycle` on inline SVG (names, side loop, off-ramp); `.is-done` is filled, `.is-current` is a ring, the rest are hollow, so it reads without color. `role="img"` + a label naming the stage. Demo: `status.html#lifecycle`. |
| "Command to copy" | `.cmd-row` + `.cmd-row__text`/`.cmd-row__status` with `data-copy-row` + `artificer-copy.js`; the status names what was copied. Demo: `status.html#command`. |
| "Hold to delete" | `.btn--destructive.btn--hold` + `data-hold` + `artificer-motion.js`; listen for `artificer:hold`. Held 1 second, or pressed twice. For a delete that cannot be undone; when undo is possible, prefer undo. Demo: `details.html#hold`. |
| "Removing a row" | `ArtificerMotion.collapse(row)` fades it, closes the gap, and moves focus to the next row; returns a promise. Demo: `details.html#collapse`. |
| "Swipe actions on a row" | `.swipe-row` > `.swipe-row__main` (with a visible `data-swipe-more` button) + `.swipe-row__actions`; never the swipe alone. Demo: `details.html#swipe`. |
| "Menu that grows from its button" | `.popover.popover--grow` with `style="--grow-from: top right"` naming the corner nearest the button. Demo: `details.html#grow`. |
| "Submenu" | `.menu-host` + `data-submenus`; the parent item has `aria-haspopup="menu"` + `aria-controls`, and the panel is `.popover.menu__sub` beside the `.menu`, `hidden`. One level. Demo: `details.html#triangle`. |
| "Number that changes / count that confirms" | `ArtificerMotion.roll(el, value)` on a `.num`; digits roll up or down. For changes the person made, not live feeds (`.live-value`). Demo: `details.html#roll`. |
| "Icon that confirms (copy to check)" | `.icon-swap` around two icons, `.is-swapped` shows the second; `artificer-copy.js` sets it for you. Demo: `details.html#swap`. |
| "Progress ring with a check" | `.progress-ring` (`role="progressbar"`, `--progress` 0 to 1, `.is-done`) for a small upload or save with a real percentage; otherwise `.progress`. Demo: `details.html#ring`. |
| "Wrong code / refused submit" | `ArtificerMotion.shake(input)` once on submit, plus `aria-invalid` and a message that says what to do. Never while typing. Demo: `details.html#shake`. |
| "Like / star / toggle that saves" | `ArtificerMotion.optimistic({ value, show, save, onError })`; shows at once, puts the last saved value back if the save fails. Demo: `details.html#optimistic`. |
| "Card that opens into a page" | `ArtificerMotion.expand(card, () => page)`; the card grows into what you return. Call it the other way round to close. Demo: `details.html#expand`. |
| "More items on request" | `.stagger` on the list when someone pressed "Show more". Never on page load. Demo: `details.html#stagger`. |
| "Rounded box inside a rounded box" | `.nest` with `--nest-radius` (inner) and `--nest-gap`; outer radius is their sum. Demo: `details.html#nest`. |
| "Drag to reorder" | `.drag-row` of `.drag-row__grip`, `.drag-row__name` and Move up and Move down icon buttons; add `.is-lifted` while held. Demo: `details.html#drag`. |
| "Group of people" | `.avatar-group` of up to five `.avatar`, `role="group"` + a label that names them; spreads on hover. Demo: `details.html#avatars`. |
| "Carousel" | `.carousel` (`tabindex="0"`, a label, `--carousel-item` width) of `.carousel__item`, with `data-carousel-step` buttons beside it. Last resort: use a list or grid when every item matters. Demo: `details.html#carousel`. |
| "Scrambled text / decode" | `Whimsy.decode(el)` (`artificer-whimsy.js`) on short display text, on request. It is the view's one Whimsy moment. Demo: `details.html#still`. |
| "Make the wordmark playful / hopping stop" | `<button class="wordmark" data-whimsy="hop">`: a press sends the gold stop along the word and back. Not in an app bar, which clips it, and not on a link that leaves the page. One Whimsy moment per view. Demo: `details.html#hop`. |
| "Sploot that naps / wakes when pressed" | `<button class="sploot-wake sploot-host" aria-label="Wake Sploot"><span data-sploot="sleep" data-sploot-nap data-sploot-decorative></span></button>`. One Whimsy moment per view. Demo: `details.html#nap`. |
| "Something to play with on an empty page / constellation" | `<div data-whimsy="constellation">`: stars to join with gold lines. Clear with `<button data-constellation-clear aria-controls="…">`. One Whimsy moment per view. Demo: `details.html#constellation`. |
| "A checklist worth finishing / gilded finish" | `data-whimsy="gild"` around the checkboxes: the last tick draws a double gold line. For a list a person works through, never a form or a status. One Whimsy moment per view. Demo: `details.html#gild`. |
| "Log tail / live output" | `.log` + `.log__body`/`.log__line`/`.log__time`/`.log__new` with `data-log` + `artificer-log.js`; follows the end until the reader scrolls up, then counts new lines. Demo: `status.html#log`. |
| "Slide-over inspector / detail drawer" | `.modal.modal--side` in a `.scrim.scrim--flush`, `ArtificerFocus.trap()`, and `inert` on the page behind; a pane that stays beside the list is `.split-pane--inspector`. Demo: `status.html#inspector`. |
| "Age / time in stage" | Plain `.num` text on time; `.badge--attention` + `.dot` + the word "slow" past the threshold. Demo: `status.html#board`. |
| "Empty state" | `.empty-state` — title + body + ONE primary action |
| "Table" | `.table`, right-align numerics with `.num`, em-dash for empty cells. `.table--inset` when rows hold buttons. `.table--responsive` + `data-label` to reflow to cards <640px (a `<th scope="row">` becomes the card header; unlabeled `<td>`s span the card) |
| "Wide table / diff / anything wider than the phone" | `<div class="scroll-x" tabindex="0">` — the content scrolls inside it, never the page; the `tabindex="0"` is load-bearing (axe `scrollable-region-focusable`). Add `.scroll-x--fade` for "there's more" edge shadows that self-hide at scroll end. |
| "Wide comparison matrix (tools × features)" | Two treatments, never both below 640px. Row-per-item matrices (glyph/text cells): `.table--responsive` + `data-label` + `<th scope="row">` card headers. Interactive or score grids (cell buttons, heatmaps — the grid gestalt is the point): stay a table inside `.scroll-x.scroll-x--fade` + `.table--sticky-col` (covers `tbody th:first-child` row headers too). |
| "Table row that opens something" | One `<a class="row-link">` in the row's name cell; the whole row becomes the link. Other controls in the row stay clickable. |
| "Key-value list" | `.kv` — mono `<dl>` grid for metadata pairs; `.table` for real data. |
| "Properties / metadata block" | `.kv.kv--props` — bordered raised `<dl>`, one divider per row, optional `<i data-icon>` on each key, tags as plain words. |
| "Embedded diagram / media card" | `.figure.figure--frame` + `.figure__bar` (`.eyebrow` kind label, optional `.btn--ghost.btn--icon` reset with `aria-label`) + `.figure__body` (centered content). |
| "Tabs / view switcher" | `.tabs` + `role=tablist`/`tab`/`tabpanel` + `aria-controls`; then `ArtificerTabs.enhance(el)` (or `data-tabs` + `observe()`) for the APG keyboard model — the CSS alone is style-only. NOT `.timerange`. |
| "Segmented control / view-param switch" | `.timerange` (time window, density) — NOT `.tabs` (tabs switch the whole view) |
| "Filter bar" | `.filter-bar` + `.grow` — ALL filters in one top bar, never sprinkled into panels. |
| "Blog / editorial / document top nav / masthead" | `.masthead` (artificer-editorial.css) + `.masthead__brand`/`__nav`/`__meta` — non-sticky document counterpart to `.appbar`; compose brand with `.wordmark`; the theme switch goes at the foot of the page, not here; `[aria-current="page"]` marks the page. |
| "Title block for an article, with a drawing" | `.editorial-hero.editorial-hero--sky` (`artificer-editorial.css`) — a line-drawn sunrise in light and moonrise in dark, in `--metal`. No JS, never moves. One per view; on phones it sits under the words. |
| "Reading progress bar on an article" | `.reading-progress` (`artificer-editorial.css`) + `data-reading-progress="<article id>"` + `aria-hidden="true"` with `artificer-reading.js`, then call `ArtificerReading.observe(document)`; a fixed 3px `--accent` bar, separate from the masthead. Opt-in, long articles only, one per page, never on a tool surface. Demo: `navigation.html#reading-progress`. |
| "Dim what you are not on (dark only)" | `.focus-dim` on `.prose` (with `artificer-reading.js`, then `ArtificerReading.observe(document)`), on a `.table`, or on the parent of a form's fieldsets. In dark, what you are on stays lit and the rest steps back to `--fg-quiet`; light never dims. Badges, errors and buttons keep their color. For a long article, a table people work row by row, or a form with several groups. Demo: `room-reader.html`. |
| "Brand wordmark" | `.wordmark` (renders `artificer.` — § Brand). |
| "Brand critter / mascot / Sploot" | `<span data-sploot="stand">` + `artificer-sploot.js` — Sploot the corgi, drawn in block glyphs; poses `stand`/`droopy`/`sleep`/`sniff`/`mini`, sizes `.sploot--mini`/`--sm`/`--lg`, `data-sploot-helmet`; `ArtificerSploot.markup()` for static builds. One per view (§ Brand). |
| "Theme switch" | `<div class="theme-switch" data-theme-switch></div>` — the module fills it with Dark, Light and Auto as words, a gold line under the one in use. **Always last:** the foot of the side menu, or the foot of the page. Never in a header, never floating, never an icon. `ThemeSwitch` in React. The older `[data-theme-toggle]` button still works and shows the mode as a word. |
| "Stat card" | `.stat` (core) — `.stat__label` + `.stat__value` (large and thin; in a `.kpi-strip` it shrinks to fit six digits, so write a longer number short: `1.2M`) + `.stat__row` + `.stat__delta`(`.down`). Optional `.stat__scale` (`--at`, `--limit` from 0 to 1, `aria-hidden`) shows the value against its limit; say the limit in a `.note` too. The cell of a `.kpi-strip`: no box, a hairline between cells. |
| "KPI strip" | `.kpi-strip` of `.stat` cells over a chart — the KPI dashboard recipe's top band. |
| "Form field" | `<div class="field">` with label, input, and EITHER hint OR error (with `aria-describedby`) |
| "Avatar" | `.avatar` (image or initials) + `--sm`/`--lg`/`--xl`/`--square`. Not `.dot` (8px status) or `.badge` (pill). |
| "Accordion / disclosure" | `.accordion` wrapping native `<details><summary>` + `.accordion__body` — keyboard + a11y for free, no JS |
| "Combobox / dropdown / palette" | One option-popover (`.menu`/`.listbox` + `__option`/`__label`/`__sep`/`__hint`/`--danger`; `.is-active` is the roving cursor) — don't hand-roll a floating list. Behavior: `data-options` / `ArtificerOptions.enhance()` |
| "Command palette / ⌘K" | `.palette` (= `.palette__search` header + a `.listbox` body) on a `.scrim`, focus-trapped via `ArtificerFocus.trap()`; Esc closes. Cursor + Enter dispatch: `ArtificerOptions.combobox(input, list, {onSelect})`. A recipe over the option-popover — see `components-extended.html`. |
| "Tree / file explorer / nested nav" | `.tree` > `.tree__group` > `.tree__row` (+ `.tree__twisty`, `.tree__leaf`); `role=tree`/`treeitem`/`group`. Nested disclosure beyond `.accordion` (flat) + `.sidenav` (one level). `artificer-tree.js` ships expand/collapse + arrow-key roving (`data-tree` / `ArtificerTree.enhance()`). |
| "Static / no-JS tree (SSR, docs)" | `.tree--static` — nested `<details><summary class="tree__row">`; disclosure semantics, no JS. Deliberately not `role="tree"`; `ArtificerTree.enhance()` is inert on it. |
| "Dense file tree / long docs tree" | `.tree--dense` on any `.tree` (composes with `.tree--static`) — 24px rows for a mouse, also for links inside a `.sidenav`; touch rows keep their normal height. Trailing `.count` in a `.tree__row` sits at the row's end. |
| "Split pane / master-detail" | `.split-pane` + `.pane--active`/`.pane--inactive` — Rule #6 recession marks the unfocused pane. |
| "Text workbench / editor panes / paste target" | `.workbench` + `.workbench__pane` (`.workbench__header` + `.workbench__editor`) — a row of equal-width `.textarea` panes for text-in/text-out surfaces; the label lives in `.workbench__header` as a real `<label for>`, never a placeholder. A `.dash` BODY, not a sixth dash recipe — the five-recipe ceiling (§ Dashboards) stands. |
| "Pagination" | `.pagination` + `.pagination__gap`; `[aria-current=page]` marks the page; prev/next disable at ends. Counted, jumpable ranges only — unbounded sets use "load more". |
| "Persistent page banner" | `.banner` + `--info/attention/urgent/success` + `.banner__body`/`.banner__actions`. A standing layout band (read-only mode, degraded nodes), NOT the transient toast-tier `.notif`. The one raised plate on the page, closed by a double rule in the tier color; `--attention` is gold. |
| "Footer / colophon / fine print / attribution" | **Three zones, in order — 1 and 3 optional, the spine always present.** (1) a `.grid-auto` of `.colophon__label` sections; (2) `.colophon__spine` — three POSITIONAL slots, **identity · sign-off · links** (first child starts, last ends, middle centres *on the page*, so a long identity can't shove the sign-off off-centre); (3) `.colophon__fine` for the legal tier. Every site uses the same primitive and differs only in which zones it fills. Any slot may be empty — keep the element to hold its column. In the links slot use `<a>` to navigate and `<button class="btn btn--link">` for a control that *acts* — never an `<a>` carrying a click handler, which makes the a11y tree announce a link that doesn't link. Prose auto-flips to `--font-body` even inside `.surface-tool`; `.surface-document` flips a prose island elsewhere back to `--font-body`. |
| "Selected card / selected row / active choice" | Mark it on the edge, not as a fill: `.card--active` (`background: var(--bg)` + a full 1px accent ring — never a `border-left` on a rounded box) for a card, the option-list `.is-active` treatment (`background: var(--bg-raised)`) for a row. NEVER `--accent-fill` as a large surface background — its only rated text color is `--on-accent`, so default body text on it fails contrast. |
| "Bracket corners on the selection" | `.brackets` beside `.card--active`, or on the selected `<tr>` of a `.table` — opt-in, one selection per group; still say it in markup (`aria-selected`, `aria-current` or `.sr-only`). |
| "File upload / dropzone" | `.file-field` (click-to-browse) → add `.file-field--drop` for a drag well; toggle `.is-dragover` on drag events. Color marks the drag state, not texture. |
| "Animation" | Only animate state changes. `transition: prop var(--dur-fast) var(--ease)`. Never invent durations. |
| "Live-spec / doc-page example container" | `<figure class="figure">` + `<figcaption class="meta">…</figcaption>`. Modifiers: `.figure--frame` (relative-positioned, padding 0), `.figure--flush` (padding 0, edge-to-edge). Captions reuse canonical `.meta`. |
| "Doc-page section header" | `<h2 class="section-title">` — body face 500, `--t-headline-md-size` (22px), mixed case, `--fg`, border-bottom rule (dropped by itself above a block that brings its own top line, such as `.accordion`). Doc/spec chrome; on tool surfaces prefer the structural `h2` already styled. |
| "Divider / horizontal rule" | `<hr>` between sections, `<hr class="divider--end">` (double) at the end of a sheet, `<hr class="divider--aside">` (dotted) before an aside. Three styles, no more. |
| "Syntax-highlighted code block" | `.code-block` + the `.tok-*` roles. |
| "Tabular number" | `.num` utility — sets `font-variant-numeric: tabular-nums`. Drop on the cell, or on the parent for a whole table. |
| "Short hint paragraph under a figure or field" | `.note` — sister of `.meta`, smaller (label-sm). Interface face on a tool surface, body face on a document. Use for one-sentence asides; escalate to `.meta` when it grows past a sentence. |
| "Eyebrow / overline label" | `.eyebrow` (+ `.eyebrow--accent`) — interface face, `--t-label-md-size`, `--fg-secondary`. No label in the system is uppercase. It is the only title of a callout or a figure bar. Never above a heading, and never body copy. |
| "Numbered section head / index label" | `<h2 class="index-label"><span class="index-label__n">03</span> queue</h2>` renders `03 / queue.` — for pages that already have one. New screens leave the number out. |
| "Doc-page subsection header" | `<h3 class="subsection-title">` — body face 600 at `--t-body-lg-size`, `--fg`; the sibling under a `.section-title`. |
| "Callout / standing note" | `.callout` + `.callout__title` (compose with `.eyebrow`) — a note between two hairlines in the tier color; `--steel` / `--attention` / `--urgent` recolor the lines and the title. The title names the tier in text. Not a toast or banner: no action, no dismissal. |
| "Inline static alert inside a card or form" | `.alert` + `.alert__body` / `.alert__title` / `.alert__msg` (+ `--urgent`/`--attention`/`--info`/`--success`) — static in-flow notice inside a card or form (`Alert` in React). |
| "Joined/segmented button row" | `.btn-group` wrapping `.btn` siblings (`ButtonGroup` in React) — collapses interior radii and lifts focused buttons onto `--z-raised`. |
| "Bordered vertical stack of rows" | `.list-group` + `.list-group__item` (+ `--active`) (`ListGroup`/`ListGroupItem` in React) — bordered stack of static or interactive rows. |
| "Dashboard shell" | `.dash` + `.dash__topbar` (`.dash__title` + `.dash__actions`) — one frame, five recipes (§ Composition). |
| "Chart / sparkline / gauge" | `.chart` scaffold, `.sparkline`/`.sparkbars` (in tables, no axes), `.gauge`; series via `--series-1..5` (§ Charts). |
| "Glyph sparkline / segmented progress (copies as text)" | `.glyph-spark` (`role="img"` + `aria-label`, block eighths `▁` to `█`) in a table cell; `.glyph-meter` (`role="progressbar"`, `██ ██ ` then `░░` in `.glyph-meter__rest`) for a few countable steps. Block glyphs only. For a smooth percentage keep `.progress`. |
| "Stats card / chart / badge as a static SVG (README image)" | No script or outside file loads inside `<img>`. Paste `artificer inline` into the SVG's own `<style>`; template, bar scale, and rules in `docs/recipes/static-svg.md`. |
| "Text art / block glyphs / box drawing" | Real text in JetBrains Mono at a whole-pixel size (20px on a 26px line), spacing reset, a thin stroke to close seams, `role="img"` + `aria-label`. Faint decoration goes in `content: attr(data-art)`. Sizes and CSS: `docs/recipes/block-glyph-art.md`. |
| "Architecture / flow diagram" | `.dia-node`/`.dia-edge` on inline SVG (§ Diagrams). |
| "User-defined fun element / celebration / long 'thinking' state / brand wordmark" | `.whimsy` + `artificer-whimsy.css` & `.js` — the ONE sanctioned exception to the motion + raw-color rules. **See § Whimsy.** Never reach for it on chrome, status, data, or errors. |
| "Make it fun / playful / celebratory / rainbow" | The **Whimsy** layer — see § Whimsy. `.whimsy` / `data-whimsy="wave"` / `Whimsy.celebrate()`. Don't hand-roll a one-off. |
| "Make it feel like paper / give it grain / material / texture / depth" | The **Texture** layer (`artificer-texture.css`) — see § Texture. `.tex-grain` / `.tex-dots` / `.tex-line--hatch` / `.tex-grid` / `.tex-ruled` / `.tex-perf` / `.tex-paper` / `.tex-raised`. Hueless + motionless; never on data/status/errors. |
| "Skipped row / disabled control hatching" | `.tex-off` (`artificer-texture.css`) on the skipped `<tr>` or a disabled button (not a `.select`) — a second channel; the word ("Skipped") still carries the state. |
| "HTML diagram node / React Flow node / boxes-and-arrows in DOM" | `.dia-box` — the HTML/CSS twin of the SVG `.dia-node`, reading the same `--dia-*` tokens. `--accent` (one per diagram), `--ghost` (planned/optional, dashed), `--tab` + `style="--dia-tab: var(--series-3)"` (any series token) for a colored top edge. Inline SVG diagrams stay on `.dia-node`. |
| "Flow / pipeline / horizontal step-chain" | `.flow` (row) + `.flow__step` (each IS a `.dia-box`) + `.flow__link` (connector, mirrors `.dia-edge`; `--dashed` for async/return) + `.flow-frame` (dashed, labeled phase-group). Left-to-right chain — for a vertical numbered timeline of grouped steps use `.spine`/`.phase`. |
| "Phased timeline / numbered stages where each step is a set" | `.spine` (rail down the marker gutter) + `.phase` (`.phase__marker` numbered badge + `.phase__body` holding a `.stack` of `.dia-box` nodes) + `.phase--accent` (the pivotal station, accent marker + ring, one per timeline). Vertical + grouped — for a horizontal single-node chain use `.flow`. |

## Composition — dashboards, charts, diagrams

When you're past primitives and assembling product surfaces, three more rule-sets kick in. The full reference lives in `live-spec/composition.html`, `live-spec/charts.html`, `live-spec/diagrams.html`.

### Dashboards (`composition.html`)

- **One frame, five recipes — `.dash` + a density + a primitive body. Don't invent a sixth recipe.** The shell is `.dash` (framed surface) with `.dash__topbar` (`.dash__title` + `.dash__actions`); the body (1fr) is built from shipped primitives. The five: **KPI** = `.kpi-strip` over a chart · **ops console** = `.split-pane` + log + `.table` · **observability** = a chart grid (`.grid-2`/`.grid-auto`) · **table-first** = `.table` is the body · **split** = `.split-pane` (master/detail). They are recipes, **not** classes — there is no `.dash-kpi-strip`/`.dash-ops`/etc.
- **Density is a container choice.** Set `.density-compact|cozy|comfortable` on the page or panel. Compact for ops/log views, cozy default, comfortable for docs.
- **Filters live in one bar at the top — `.filter-bar`.** Time-range (`.timerange`), search, faceted chips (`.chip`), and the density toggle. Don't sprinkle filters into individual panels.
- **Live data uses `.live-tick` (pulsing dot) + `.last-updated` (timestamp) atoms.** No spinning refresh icons; the dot pulses and the timestamp updates. (No `.streaming`/`.live-dot` class — those names were doc drift.) Auto-updating regions still need an in-UI pause control — see the a11y checklist's pause rule; `prefers-reduced-motion` doesn't cover content updates.

### Charts (`charts.html`)

- **No new chart libraries without forwarding tokens.** ECharts, Recharts, Chart.js, vanilla SVG — all read `--chart-grid`, `--chart-axis`, `--series-1..5`. Snippets in `charts.html`.
- **Five series max.** If you need more, you have two charts or you have a sequential ramp problem. Use `--ramp-1..5` (single-hue sequential) for magnitude. *(The token is `--ramp-*`, not `--series-ramp-*`.)*
- **No pies/donuts above 3 slices.** Bar chart instead. Hard rule.
- **Sparklines have no axes** and use `.sparkline` / `.sparkbars`. They live in tables, not standalone. *(A static SVG card may carry one bar strip: `docs/recipes/static-svg.md`.)*
- **Two gridlines max** — baseline and one mid. Bars start at zero; lines may use a fitted Y range.
- **Straight lines and square marks.** No smoothed curves, no rounded ends. A point with no neighbor still gets a mark.
- **Don't animate chart entry by default.** Honor `prefers-reduced-motion`. The data is the point, not the reveal.
- **The muted series palette is a stance, not an oversight.** Series slots stay aliases of semantic tokens — the system deliberately fails color-alone chroma/CVD validators. A **second channel** (direct label, shape, line style, or position) is mandatory on every multi-series categorical chart; color never carries series identity alone.
- **Light mode has fewer distinguishable channels than dark** — attention collapses toward the gold family. A surface combining categorical series with an attention-tier marker must let a glyph or label carry that distinction across the theme flip, not color alone.
- **Valenced scales with two charged ends use `--diverge-low|mid|high`.** `--ramp-*` is for magnitude, where one end is neutral — a 0–2 rubric where 0 is bad and 2 is good is a diverge, not a ramp.

### Diagrams (`diagrams.html`)

- **Use `.dia-node` / `.dia-edge` / `.dia-edge-label` on inline SVG.** They inherit theme; you don't restyle.
- **One accent node per diagram** (`.dia-node--accent`) — the thing the diagram is *about*. Everything else is the default surface.
- **Ghost nodes for "planned/optional"** (`.dia-node--ghost` — dashed border, transparent fill). No legend needed.
- **Edge weight encodes resolution, not importance.** `.dia-edge--strong` for the message that closes a flow; default for everything else; `.dia-edge--dashed` for async/return.
- **No more than 9 nodes per diagram.** Group into sub-systems and link out.
- **Mermaid:** call `mermaid.initialize({ theme: 'base', themeVariables })` once at boot, reading from CSS vars. Snippet in `diagrams.html`.
- **React Flow:** wrap in `.rf-artificer` — class-scoped overrides forward all tokens.
- **SVG `<defs>` ids are document-scoped, not component-scoped.** Define shared markers once at the app root, or namespace per instance (`arrow-<instance-id>`) when rendering N copies of one diagram component — never hard-code one id inside a repeated component.
- **Interactive nodes carry the same keyboard contract as any control.** `tabindex="0"` + `role="button"` + `aria-label` + Enter/Space handling; the focus ring comes free from the global `[role="button"]:focus-visible` catch-all.

## Voice & microcopy

- **Literal, not gestural.** "No runs yet" beats "Nothing to see here."
- **Name what's missing**, **why** (briefly), **what to do.** Three sentences max for empty states.
- **First-run empty states teach, not just describe.** State what the feature is *for*, not only that it's empty. When the system can infer the fix — a typo'd search, a filter that zeroed the results — surface it as a one-tap action above the prose, not buried in it.
- **Errors say what to do**, not just what went wrong. "Add a digit" beats "Invalid."
- **No loading verbs alone.** "Loading…" → "Indexing 1,247 of 8,300 files."
- **Tabular > narrative for data.** Tables before paragraphs.
- **Plain language, not average language.** Target a 6th–8th-grade reading level: short common words, subject-verb-object order, verbs over noun-piles ("delete the file" beats "perform file deletion"). Split any sentence that runs past ~25 words.

## Anti-patterns

```html
<!-- Don't -->
<div onclick="..." style="padding:12px;background:#3c4150">Click</div>
<input placeholder="Email" /> <!-- placeholder-as-label -->
<div class="my-stack">...</div> <!-- bespoke layout -->
<button style="border-radius:24px">Save</button> <!-- non-token radius -->
<span class="text-red-500"></span> <!-- color-only signal -->
<div class="row"><button>OK</button><button>Cancel</button></div> <!-- two primary CTAs -->

<!-- Do -->
<button class="btn btn--secondary">Click</button>
<div class="field">
  <label class="field__label" for="e">Email</label>
  <input class="input" id="e" type="email" />
</div>
<div class="stack">...</div>
<button class="btn btn--primary">Save</button>
<span class="badge badge--urgent"><span class="dot dot--urgent"></span>Failed</span>
<div class="cluster"><button class="btn btn--primary">Save</button><button class="btn btn--ghost">Cancel</button></div>
```

## Before shipping a UI change

1. Did you use existing tokens for every color/space/duration?
2. Did you add a new utility class only if no existing one fits?
3. Does the page work at 200% zoom without horizontal scroll?
4. Tab through — every interactive element reachable, focus order matches visual order?
5. Set OS to reduced-motion — does anything still animate?
6. Squint test — can you tell what's active without color?
7. Run axe DevTools — zero violations?
8. New live-spec page? Wire its inbound links — `README.html` nav card,
   `INDEX.md` tree, the skill file-map enumeration. A page nothing links to
   ships unreachable (the components-extended lesson).

---

## The 5 motion patterns

| # | Pattern | When | Spec |
|---|---|---|---|
| 01 | **State change** | Hover, focus, theme toggle, toggle/switch | `var(--dur-fast) var(--ease)` (160ms) |
| 02 | **Continuous translation** | Loading bars, scrubbers, progress | `var(--ease-linear)` (the one place linear is allowed); everything else stays on `--ease` |
| 03 | **Attention pulse** | **Urgent only.** Blocking errors. | `.pulse` class — 1.6s, low contrast, suppressed under reduced-motion |
| 04 | **Skeleton shimmer** | Wait states > 1s | `.skeleton` — 1.4s horizontal sweep |
| 05 | **Modal entry** | `.modal` opening | Slide-up 8px + fade, 160ms — already wired |

**Rules.** Three speeds: `--dur-instant` for hover and press, `--dur-fast` for most changes, `--dur-max` for a whole view. 300ms is the ceiling. Move, scale or fade; don't animate size or position (§ The short checklist names the two exceptions). One easing — don't invent `cubic-bezier`s, use `--ease`. No parallax, no auto-play, no looping decoration. Honor reduced-motion (already wired). Animate state, not arrival — never animate things appearing on page load. **The one sanctioned exception is Whimsy (§ Whimsy) — opt-in, user-defined fun only.**

---

## Brand — the wordmark and Sploot

The mark is **`artificer.`** — lowercase, set in `--font-mono`, tight
tracking, closed by a **burnished full stop** (the period in `--accent`).
That stop is the signature; it's the same period that caps display page
titles ("Navigation."). Use `.wordmark` (core `artificer.css`):

`<a class="wordmark" href="/">artificer</a>`  → renders `artificer.`

Rules: lowercase always; mono always; never stretch the tracking; the stop
may recolor per surface but stays present. The wordmark is also a sanctioned
`.whimsy` home (§ Whimsy) — a flowing `artificer.` is on-brand; nothing else
in the chrome around it is. Prose may capitalize "Artificer" as a proper
noun; the *mark* is lowercase-with-stop.

**The period denotes a mark, and marks are lowercase.** That's the rule that
unifies the wordmark with the display page titles: a title that takes the
burnished full stop ("navigation.", "accessibility.", "data display.") is a
mark, so it's set lowercase. Section headers and labels that *don't* take the
stop are ordinary sentence case and stay as they are — the period
is the tell.

### Sploot — the critter

The system's face is **Sploot**, a Pembroke corgi named for the flat-out,
back-legs-behind lounge corgis are known for. Sploot is **real text**:
quadrant block glyphs, two by two pixels per character, rendered in JetBrains
Mono (the block glyphs ship as a unicode-range subset of the family) and
copy-pasteable into a terminal. `artificer-sploot.js` hydrates a host;
`.sploot` in `artificer.css` styles it. Full reference: `live-spec/sploot.html`.

```html
<script src="artificer-sploot.js" defer></script>
<span data-sploot="sleep"></span>
```

| Ask | Use |
|---|---|
| Sploot, standing | `data-sploot="stand"` (the default) |
| Tired / low energy | `data-sploot="droopy"` |
| Empty state | `data-sploot="sleep"` — the namesake sploot, with z's |
| Not-found page | `data-sploot="sniff"` — nose down on a scent |
| A marker beside a label (e.g. the current TOC entry) | `data-sploot="mini"` + `data-sploot-decorative` |
| Space / astronaut | `data-sploot-helmet` on any pose |
| Smaller or larger | `.sploot--sm` (15px) / `.sploot--lg` (25px); default 20px |
| Static build, no client JS | `import '@cameronsjo/artificer/sploot.js'` then `ArtificerSploot.markup(pose, opts)` |

**Rules:**

1. **One Sploot per view.** It's the brand's face, not wallpaper.
2. **Never on load-bearing UI** — errors, status, data, destructive actions.
   Empty states and not-found pages are fine; the copy stays literal (§ Voice)
   and Sploot carries the mood.
3. **Always `--accent`, single-tone.** Costumes (the helmet, the winter scarf in
   `--brand-purple`) are overlay layers in existing tokens, never a recolor.
4. **Static.** The hover hop is the only motion — a one-shot state change on
   `--dur-max`, off under reduced motion. Hover a `.sploot-host` ancestor to
   hop from a larger target. A napping Sploot (`data-sploot-nap`) changes pose
   when woken, and does not move.
5. **The four sizes only.** The `--sploot-*` knobs are set by the size
   modifiers; any other value breaks the whole-pixel arithmetic that keeps the
   glyphs seamless.
6. **New poses are new grids** in `artificer-sploot.js` — never a hand-drawn
   variant. Keep the side view and its five cues: body about 3× longer than
   tall, wide-based triangle ears, pointed snout, one-row legs, rounded rump.

**Static brand art is the one multi-tone home.** `ArtificerSploot.TONES` (a
tone map per pose) and `ArtificerSploot.rects(tones, coat, {x, y, px})` draw a
Sploot with a coat as SVG rects, for a rendered image such as a wallpaper or
a social card. The coat colors come from tokens. Rule 3 still governs every
live surface: no multi-tone Sploot in a page or an app.

## Whimsy — the sanctioned exception

Whimsy is the **one** place Artificer relaxes "no looping decoration" and "no raw color": a flowing, burnished rainbow on text — the feeling of Claude Code's `ultrathink` shimmer. It exists for **user-defined fun elements** and **whimsical operations** — and nowhere else. Lives in `artificer-whimsy.css` + `artificer-whimsy.js` (in both `src/` and `live-spec/`); full interactive reference + playground at `live-spec/whimsy.html`.

**Load it (after `artificer.css`):**

```html
<link rel="stylesheet" href="artificer-whimsy.css" />
<script src="artificer-whimsy.js" defer></script>
```

### When to reach for it

- A **user-defined fun element** — a feature a person chose to light up, a brand wordmark, an easter egg.
- A **whimsical operation** — a celebration (deploy succeeded, streak hit), the `ultrathink` trigger-word gesture, a long "thinking" state.

That's the whole list. If it's not user-chosen delight, it doesn't get whimsy.

**Where whimsy goes.** This is the right home for *any* request to make
something "fun," "playful," "celebratory," or "rainbow." Don't invent a one-off
animation — point it here.

| Ask | Use |
|---|---|
| Flowing wordmark / feature name | `.whimsy` on short, large, bold text |
| Travelling sine wave (per-char bob) | `data-whimsy="wave"` + `Whimsy.hydrate()` |
| Rainbow divider / flourish | `.whimsy-rule` (or `--sm`) |
| "Type ultrathink…" trigger gesture | `Whimsy.watch(input, {triggers})` |
| One-shot "operation succeeded" joy | `Whimsy.celebrate(el)` — auto-clears |
| Long "thinking" state that should rest | `Whimsy.run(el, {loops, settle})` |
| Artificer colors, not full spectrum | `.whimsy--brand` |
| Metal sheen for a header (static) | `.whimsy--silver.whimsy--no-flow` |
| Focus ring on a control (on explicit request) | `.whimsy-focus` — spins *over* the focus outline, never replaces it |
| Flowing rainbow underline under a `.whimsy` link/wordmark | `.whimsy-underline` — tiling sine draws in on hover/focus, in lockstep with the mark's flow (the sanctioned replacement for a flat underline) |
| Brushed-metal gold fill (cousin of silver) | `.whimsy--gold` — slow (16s) near-static metal; add `.whimsy--no-flow` for a still gold fill |
| Just the personal pair — gold + purple (wordmark, footer) | `.whimsy--signature` |
| Night sky behind a hero or header band (flowing field + seeded stars) | `data-whimsy="sky"` (every site shares one sky by default; `data-whimsy-seed` picks another) or `.whimsy-sky` + `Whimsy.starfield(el)` — dark only, the backdrop form of whimsy; the wordmark inside rests with it |
| Sunrise on that sky's horizon (a launch or landing hero) | `.whimsy-sky--dawn` beside `data-whimsy="sky"` — a still half sun and rays in `--accent` on the band's bottom edge; `--whimsy-dawn-r` sizes it, `--whimsy-dawn-x` places it; **dark only**, needs the starfield (`live-spec/whimsy.html` pattern 10) |
| Aurora in that sky | `.whimsy-sky--aurora` beside `data-whimsy="sky"` — the field drifts `--success` → `--steel` → `--brand-purple` instead of the brand cycle; same rules and same one moment |
| A footer greeting the reader can finish | `data-whimsy-greeting-counter="so is cruelty"` beside `data-whimsy-greeting` — the greeting becomes a button; a press or a mouse over it shows the second line once, for good. One extra tab stop, so each page opts in; June ignores it |
| Your own palette | override `--whimsy-gradient` in one line |
| Maximum saturation (rare) | `.whimsy--vivid` |
| Whimsy in a static SVG (README card, OG image, email) | No DOM, no JS — `.whimsy--brand`'s CSS+JS mechanism doesn't port. See `docs/recipes/whimsy-static-svg.md` for the `<linearGradient>` + keyframed `stop-color` recipe. |

### The three effects (the whole motion vocabulary)

- **Flow** — the hue gradient slides sideways through the glyphs. On by default on every `.whimsy`. (Tiles seamlessly — never scrolls off / pops.)
- **Bob** — per-character sine bob; wave elements only (`data-whimsy="wave"`, hydrated into `.whimsy-char` spans).
- **Glow** — a static halo (`.whimsy--glow`). Not motion.

Toggle any layer off independently: `.whimsy--no-flow`, `.whimsy--no-bob`. Freezing a wave needs **both** off.

### Palettes (color, not motion)

- **Spectrum** (default) — burnished full-spectrum, generated in oklch at the palette's own chroma; walks the palette's hues (gold, green, steel, purple, rose) with cyan and amber as bridges.
- **`.whimsy--brand`** — cycles the real semantic tokens (gold → rose → purple-bright → steel); tracks light/dark for free. Deep purple (1.67:1) and green (3.39:1) stay out: too weak as gradient text on dark.
- **`.whimsy--signature`** — gold + purple-bright only, the personal pair. Narrower than brand; for the wordmark and footer.
- **`.whimsy--silver`** — near-neutral metal sheen: silver/grey on dark, warm graphite on cream. The most restrained variant — the only one calm enough to consider for headers (and only as a **static fill**: `.whimsy--silver.whimsy--no-flow`).
- **`.whimsy--gold`** — brushed-metal gold, silver's warm cousin. Slow (16s) so it reads as near-static metal; pairs best with a CHARACTER gradient (per-glyph = faceted). Add `.whimsy--no-flow` for a still gold fill.

Knobs are all custom properties (`--whimsy-c` chroma, `--whimsy-speed`, `--whimsy-angle`, `--whimsy-gradient`, …). Override on any scope — no new tokens, no hex.

### Settle — whimsy rests

Long-lived whimsy must not loop forever. After N hue-cycles it settles: **static** (motion off, gradient frozen) or **glacial** (one hue drift over `--whimsy-settle-speed` ≈ 2.5 min, all secondary motion off). `Whimsy.run(el, {loops, settle})`, `Whimsy.watch(input, {…, loops, settle})`, or `Whimsy.scheduleSettle(el, n, mode)`.

### API

```js
Whimsy.hydrate(root?)            // split [data-whimsy~="wave"] into bobbing chars
Whimsy.watch(input, opts)        // ignite a target when a trigger word is typed
Whimsy.celebrate(el, ms?)        // one-shot, auto-clears
Whimsy.run(el, {loops, settle})  // ignite, then settle after N loops
Whimsy.settle(el, mode) / .unsettle(el)   // mode: "static" | "glacial"
Whimsy.starfield(el, opts?)      // seeded stars in a night sky; one settle timer for sky + wordmark
Whimsy.starPositions(seed, opts?)  // PURE — the same seed always gives the same stars
Whimsy.SKY_SEED                  // the fleet seed: the default sky, the same for everyone
Whimsy.hop(wordmark)             // the gold stop hops along the word and back
Whimsy.gild(list, done?)         // double gold line under a finished checklist
Whimsy.constellation(el)         // stars to join by pressing; returns {clear}
Whimsy.ignite(el) / .clear(el)   // manual toggle
```

### Doctrine — do not break

1. **Opt-in only.** Never on chrome, nav, or anything automatic. The hop, the nap, the constellation and the gilded finish answer a press and then stop.
2. **One whimsy moment per view.** Like one-primary-CTA. Whimsy everywhere is wallpaper. The API doesn't coordinate flowing slots for you — exclusivity is the caller's responsibility, same as one-primary-CTA. A **night sky and the wordmark it frames are one moment**, and they rest on one timer. The **seasonal footer greeting** (`[data-whimsy-greeting]` in the colophon) is a **fleet fixture**, not a moment: every Artificer site carries it, and it does not count against the one. Off-season it is the glacial line; in June it is the "happy pride" wave.
3. **Never on load-bearing UI.** No whimsy on errors, destructive actions, status, or data. **One sanctioned exception:** the `.whimsy-focus` ring (artificer-whimsy.css) — a burnished ring that *augments* a control's standard `:focus-visible` outline on **hover or focus**, never replacing it (the outline still carries the WCAG focus signal). Opt-in, on explicit request only, one per view, reduced-motion holds it still-but-visible. The **night sky** sits only behind a header or hero band — never behind data, status, errors, or body copy, and never inside a small mark (at icon size stars and glow turn to noise beside flat chrome) — and the text on it stays on solid ground.
4. **Burnished by default.** `.whimsy--vivid` is a conscious choice, not a reflex.
5. **Display + bold only.** Gradient text drops contrast — keep it large. Never body copy. This governs gradient *text*. The night sky (`.whimsy-sky`) is a non-text backdrop: `aria-hidden` stars, **dark only** (light mode shows plain `--bg`), and never stacked with a texture. The one drawn mark a sky may carry is its own **dawn** (`.whimsy-sky--dawn`): a still sunburst in `--accent` on the bottom edge, one per sky, never `.tex-line--ray` laid over it. It is still whimsy, not a fourth carve.
6. **Reduced-motion is sacred.** Flow stops, burnish stays. Already wired — don't undo it.
7. **Whimsy rests.** Anything long-lived settles. A rainbow that never stops is just noise. The **night sky rests** too: after N sky cycles (default 3 × 40s) the drift goes glacial (or static) and the stars stop twinkling, together with the wordmark inside.

---

## Texture — the third (and ceiling) carve

Artificer's surfaces are **flat solid fills by doctrine** (the small shadows in
§ Line and depth mark a job, not a material). Texture is the one bounded place
that relaxes that — **material honesty, not decoration**. It is the
**third carve** (after Whimsy and Editorial) and the system's **ceiling: no
fourth carve.** Lives in `src/artificer-texture.css` (+ `live-spec/` mirror);
full interactive reference at `live-spec/texture.html`.

**Load it (after `artificer.css`):**

```html
<link rel="stylesheet" href="artificer-texture.css" />
```

It adds **no hue** (grain is desaturated; lines are drawn from `--border`/`--fg`
only) and **no motion** (texture is static; page-grain travels with the page, it
does not animate). Opt-in only — **the class IS the switch**; a surface is flat
until you reach for a texture.

### The vocabulary

| Ask | Use |
|---|---|
| Engineered dot lattice for a **tool** surface | `.tex-dots` (pitch on `--tex-dot-gap`) |
| Irregular paper tooth for a **document** surface | `.tex-grain` (strength on `--tex-fiber-strength`) |
| Whole-page "printed on something" substrate | `.tex-paper` on the page wrapper (+ `.tex-paper--whisper` — the loudest that ships) |
| Deco line-texture (ink only, no color) | `.tex-line` + `--hatch` / `--cross` / `--flute` / `--pinstripe` / `--arc` (compass arcs, empty states) / `--dial` (graduated instrument dial from the top-left corner, empty states; size on `--tex-dial-r`) / `--ray` (sunburst — one launch moment only) |
| Raised tile (outer-glow depth, flat face, lit from above) | `.tex-raised` |
| Engineering paper for a **tool** canvas | `.tex-grid` (`--tex-grid-minor` 8px / `--tex-grid-major` 40px) |
| Notebook rules locked to the text (notes, journals) | `.tex-ruled` on the text element (`--tex-ruled-lh`) |
| Tear line on a receipt / ticket card | `.tex-perf` between sections (`--tex-perf-ground` = the card's backdrop) |
| Pressed-in display type (colophon, watermark) | `.tex-deboss` — decorative only, always `aria-hidden` |

### Bounds — do not break

1. **Never on data, status, or errors** — the same load-bearing exclusion as Whimsy.
   **One sanctioned exception:** `.tex-off`, the hatch for *skipped* and
   *disabled*. It is a second channel only: the word still carries the state,
   and it never marks a failure or a live status.
2. **One texture per surface.** Don't stack grain + line + depth.
3. **Heroes stay flat + type-led.** The flowing wordmark IS the hero's texture; a
   grain/plate field behind a full-bleed hero fights it. (Page-grain is the one
   exception — a whole-page substrate, opt-in, capped at "whisper".)
4. **Web layer only.** The editor themes are generated from the palette and can't
   carry CSS texture — `build.mjs` never emits this file, and the editor themes
   don't consume it.

---

## The 12 form rules

Every task carries irreducible complexity (Tesler's Law). It moves into the
component — smart defaults, auto-fill, behavior modules — never onto the
person filling out the form.

1. **Label every field.** Placeholder is not a label — it disappears.
2. **A hint states a limit people can't guess** ("2–32 chars") *before* they type, not after. Otherwise the field has a label and nothing else.
3. **Error text says what to do**, not just what went wrong. "Add a digit" beats "Invalid."
4. **Wire `aria-invalid` + `aria-describedby`** to the error message id. Screen-reader users need this.
5. **Validate on blur**, not on every keystroke — except for password strength and async checks (e.g. username taken).
6. **One primary button per form.** If you need two, the secondary is "Cancel" or a ghost variant.
7. **Submit on `Enter`** from any text input. Multi-line forms: `⌘ Enter`.
8. **Don't reset the form on error.** Preserve everything the user typed.
9. **Never ask for the same information twice in a flow.** Carry answers forward — auto-fill or pick-list from what the user already gave, never re-type it (WCAG 2.2 SC 3.3.7).
10. **Authentication allows paste and passkeys.** Never demand puzzle-solving or memory gymnastics — no CAPTCHA, no cognitive-test gates (WCAG 2.2 SC 3.3.8).
11. **Anything drag-based offers a single-pointer alternative.** Reorder, slider, swipe — ship a click/tap path too, for tremor, trackball, and eye-gaze users (WCAG 2.2 SC 2.5.7).
12. **Destructive and committing actions prefer undo or a clearly-marked exit over confirm-alone.** This is a judgment call, not a mandate: where undo is genuinely impractical to implement, a confirm dialog naming the specific consequence is the documented fallback. Never demand what a backend can't feasibly support.

---

## The 13-point a11y shipping checklist

Design for the most-constrained user first — that constraint anchors the best default for everyone.

1. **One `<h1>` per page;** headings nest in order (no h2 → h4 jumps).
2. **Every form input has a `<label for>`.** Placeholder is not a label.
3. **Errors use `aria-invalid="true"` + `aria-describedby`** pointing to the error id.
4. **Color is not the only signal.** Status badges include a dot AND text. Required fields say "required."
5. **All interactive elements reachable by keyboard.** No `onclick` on bare divs. Every actionable element carries a perceptible actionable cue — gesture-only or hover-only interactions are a violation.
6. **Focus order matches visual order.** No CSS `order` tricks that desync Tab.
7. **Modals trap focus** via `artificer-focus.js`; Esc closes; focus returns to trigger.
8. **Touch targets ≥ 44 × 44 px in nav** — that rule stays as-is. Every other pointer target floors at ≥24 × 24 px or the WCAG spacing exception (SC 2.5.8); dense-table affordances are the audited exception below that. Sticky/fixed chrome must never cover the element that currently holds focus (SC 2.4.11).
9. **Images have `alt`** — empty `alt=""` for decorative, descriptive otherwise. Icons-as-labels need `aria-label` on the parent.
10. **Honor `prefers-reduced-motion`** — already wired; durations collapse to 0ms.
11. **Page works at 200% zoom** without horizontal scroll.
12. **Content readable without JavaScript.** Forms can require JS; content shouldn't.
13. **Auto-updating regions offer an in-UI pause.** Live ticks, refreshing values, log tails — `prefers-reduced-motion` doesn't cover content updates (SC 2.2.2). Expiring sessions autosave and warn-and-extend before timeout; never drop work to a silent expiry (SC 2.2.1).

**Test it.** Tab through. Turn off your mouse. Run axe DevTools (zero violations). VoiceOver/NVDA once per major view. Set OS reduced-motion, reload — nothing should jump.

---

## The 7-point voice & tone checklist

1. **Name the surface or object.** "No projects yet" beats "Nothing here."
2. **Front-load the verb.** The first word of a button is what it does.
3. **Three jobs for an error:** what broke · why · how to fix.
4. **No emoji** in product copy. (Wordmarks and avatars are fine.)
5. **No metaphor in failures.** "Gremlins" / "magic" / "sideways" are confusing under stress.
6. **Don't celebrate.** A success message is a receipt, not a parade: facts
   first. A receipt or an empty state may then end on one warm clause ("Run 0411
   finished, tests pass. Good run."). Never in an error.
7. **Read it back at 1.5× speed.** If anything feels like filler, cut it.

---

## Where to read more

- `README.md` (this folder) — system overview, install paths
- `docs/STATE.md` — maturity baseline (clay / materials / rooms / trust), re-assessed each minor version
- `reference/SKILL.md` — single-file handoff (token cheatsheet, recipe table, anti-patterns); the `artificer-design-system` skill is canonical
- `live-spec/` — every HTML preview page, copied verbatim from the source project. Open any of them in a browser alongside `src/artificer.css`.
- `themes/` — Artificer ported to editors, terminals, and CLI tools, all generated from one palette; install paths in `themes/README.md`.
- `gradients/` — language-agnostic perceptual (OKLab) gradient primitive for terminal text. `SPEC.md` is the contract, `reference.mjs` the runnable proof + CLI (`npm run gradient -- --list`/`--swatch`), `presets.json` the data, `conformance.json` the cross-language test table. Repo-only — not part of the published `src/` bundle.
