# Artificer · Design System Handoff

Cameron's personal design system, packaged for use in real codebases.
**v2.0.1 · 2026** — big stat numbers fit their cell and long breadcrumbs wrap. From 2.0.0: a new look, with thin lines in place of boxes, a little depth, titles in Poiret One, headings in Bricolage Grotesque and mono kept for data. The theme control is three words, Dark, Light and Auto. New pieces for consoles: a stage board, progress pips, a log tail and a command row. A page that upgrades from 0.29.1 looks different, so read `docs/UPGRADE.md` first. See `CHANGELOG.md` for what changed.

---

## What this is

A complete, self-contained design system you can drop into any project. Five files do the heavy lifting:

| File | What it gives you |
|---|---|
| `src/artificer.css` | All tokens (color, type, space, radius, motion, z) + every component class. **Just add this stylesheet and you have the system.** |
| `src/artificer-theme.js` | Persistent theme control — three modes (`dark` / `light` / `auto`), `auto` follows `prefers-color-scheme` live. Fills an empty `[data-theme-switch]` with Dark, Light and Auto. |
| `src/artificer-focus.js` | `ArtificerFocus.trap(el, {onEscape})` — focus-trap helper for modals, dialogs, command palettes. |
| `src/artificer-icons.js` | Lucide-rooted icon set, keyed by Lucide's canonical names (legacy names alias). Hydrates `<i data-icon="search">` placeholders into inline SVG; unknown names render a dashed placeholder box. |
| `src/tokens.json` | Machine-readable token export. For Tailwind, Figma, Style Dictionary, anything non-CSS. |

Plus `src/print.css` (paper-mode for PDF/print) and two SVG assets (favicon, OG card).

The optional **Whimsy** layer (`src/artificer-whimsy.css` + `src/artificer-whimsy.js`) is the *one sanctioned exception* to the no-looping-decoration / no-raw-color rules — a flowing burnished rainbow on text, for **user-defined fun elements** and whimsical operations only. Opt-in; load it after `artificer.css`. It also ships `Whimsy.greeting()` — a seasonal footer line (`<span data-whimsy-greeting>`) that lights up for Pride every June. Full doctrine in `CLAUDE.md` § Whimsy; interactive reference + playground at `live-spec/whimsy.html`.

The full live spec for every component lives at the project URL (the HTML pages — `colors.html`, `typography.html`, `components.html`, etc). This bundle ships the source; visit the live system for the visual reference.

---

## What Artificer is for

**Use it for** — internal tools, dashboards, IDE-adjacent UI, terminals, dev/devops products, configuration UIs, productivity apps targeting power users.

**Don't use it for** — marketing sites, hero/landing pages, kid-facing UI, lifestyle/consumer-emotional brands. It's deliberately serious.

If you're not sure: Artificer treats the user as a peer with a job to do. If your audience is closer to "delight me" than "stop wasting my time," reach for a different system.

---

## Install — three integration paths

### Path A · Vanilla HTML / static site (zero build)

Copy the `src/` folder into your project, then:

```html
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <link rel="stylesheet" href="/artificer/artificer.css" />
  <link rel="stylesheet" href="/artificer/print.css" media="print" />
  <link rel="icon" type="image/svg+xml" href="/artificer/favicon.svg" />
  <script src="/artificer/artificer-theme.js" defer></script>
  <script src="/artificer/artificer-icons.js" defer></script>
</head>
<body>
  <a href="#main" class="skip-link">Skip to content</a>
  <main id="main" class="container container--md">
    …
    <div class="theme-switch" data-theme-switch></div>
  </main>
</body>
</html>
```

That's it. Use the utility classes (`.btn`, `.card`, `.stack`, `.cluster`, etc.).

**Vendor it with one command.** Instead of copying `src/` by hand, run the
bundled `vendor` bin — it globs the runtime (including `primitives.json`,
the machine-readable mint ledger) and stamps a provenance sidecar so you can
tell later what version you're on and whether anything drifted:

```bash
npx @cameronsjo/artificer vendor            # → public/artificer/
npx @cameronsjo/artificer vendor --dest static/artificer --fonts
```

It copies `artificer*.css`, `artificer*.js`, `print.css`, `tokens.json`, and
`primitives.json` (the mint ledger the upgrade skill consumes) into the dest,
plus a `provenance.json` recording the source, the version, and a `sha256` for
each file. (The interim `ARTIFICER-CHEATSHEET.md` ride-along is retired; an old
vendored copy can be deleted.) Fonts are opt-in (`--fonts`) — off by default, since a bundler resolves
them for you. Re-run to update; a vendored file you hand-edited (or an untracked
file already sitting in the dest) is flagged, and `--strict` turns that into a
non-zero exit that refuses to overwrite. Re-vendoring adds and overwrites but
never removes — if a version bump relocates a file, delete the dest and re-run
for a clean tree. Bundler consumers on **Path B** don't need this — they import
from `node_modules` directly.

**Is it current? — `vendor --check`.** Compares the version stamped in
`provenance.json` with npm's latest and writes nothing:

```bash
npx @cameronsjo/artificer vendor --check --dest static/artificer
# artificer vendor: behind: static/artificer is v0.25.0, npm latest is v2.0.0
```

It is advisory: `current`, `behind`, `ahead`, and `unknown` (npm could not be
read) all exit 0. A dest with no usable `provenance.json` exits 10, so a wrong
`--dest` never passes for a clean check.

> The bin vendors the published `src/`. A minified `dist/` channel
> (`--channel=min`) is a documented extension point, not yet shipped.

**One HTML file that can load nothing — `artificer inline`.** For a page locked
down by a CSP, print every page-wide token as one version-stamped CSS block and paste it
into the page's `<style>`. It has no component classes and no `@font-face`:

```bash
npx @cameronsjo/artificer inline > artificer-tokens.css
```

**Keep your own CSS honest — `artificer lint`.** The same bin lints Hard rule #1
(raw hex, on-scale spacing/radius px, near-scale `font-size` px that map to a
token) over *your* CSS, so consumers hold the line the workshop holds:

```bash
npx @cameronsjo/artificer lint "src/**/*.css"              # strict: exit 2 on a violation
npx @cameronsjo/artificer lint "src/**/*.css" --advisory   # report only, exit 0
```

It reads the token inventory — the exact scale a violation is measured against —
from the first of: `--tokens <path>`, then your vendored
`public/artificer/tokens.json`, then the installed package's own
`src/tokens.json` (version-locked to what you pinned), then a built-in fallback.
The chosen source is printed on every run, so the lint stays in lockstep with
your version. Custom-property definitions and lines marked `/* tuned */` are
skipped. There is deliberately **no config file** — the discipline is the
system's, not per-consumer.

`lint` only reads files **within** the project — a glob whose base resolves
outside the working directory is refused. Don't feed it attacker-controlled
globs in privileged CI.

Wire it into CI so drift can't merge. Add a script and a step:

```jsonc
// package.json
"scripts": { "lint:artificer": "artificer lint \"src/**/*.css\"" }
```

```yaml
# .github/workflows/ci.yml
- run: npx @cameronsjo/artificer lint "src/**/*.css"
```

### Path B · Modern bundler (Vite / Webpack / Next / Nuxt)

```bash
# Drop src/ into your design system folder
cp -r src/ packages/artificer/
```

```ts
// In your app entry (e.g. src/main.ts, app/layout.tsx)
import 'artificer/artificer.css'      // tokens + .tabs .appbar .crumb .sidenav .split-pane …
import 'artificer/artificer-theme.js'
import 'artificer/artificer-focus.js' // only if using modals
import 'artificer/artificer-icons.js' // only if using <i data-icon>
import 'artificer/artificer-tabs.js'  // only if using .tabs (ships the APG keyboard model)
import 'artificer/artificer-options.js' // only if using .menu/.listbox/.palette (option navigation)
import 'artificer/artificer-tree.js'  // only if using .tree (ships the APG tree keyboard)
import 'artificer/artificer-log.js'   // only if using .log (follow the end, count new lines)
import 'artificer/artificer-copy.js'  // only if using .cmd-row (copy a command)
import 'artificer/artificer-motion.js' // only for the scripted details (live-spec/details.html)
import 'artificer/artificer-reading.js' // only if using .reading-progress (needs artificer-editorial.css)
import 'artificer/artificer-sploot.js' // only if drawing Sploot (<span data-sploot>)
```

The CSS uses CSS custom properties (variables) and `data-theme` attribute — no preprocessing needed.

**Nav primitives.** `.tabs`, `.appbar`, `.crumb`, `.sidenav`, and `.split-pane` ship in `artificer.css`. The `.tabs` CSS is style-only — load `artificer-tabs.js` for the WAI-ARIA keyboard behavior (roving tabindex, arrows, Home/End). Full reference: `live-spec/navigation.html`.

```html
<div class="tabs" data-tabs role="tablist">
  <button class="tabs__tab" role="tab" aria-controls="p1">Overview</button>
  <!-- … -->
</div>
```
```ts
ArtificerTabs.observe(document) // wires APG keyboard for every [data-tabs]
```

### Path C · Tailwind / utility-first

The CSS already provides utility classes for layout (`.stack`, `.cluster`, `.grid-auto`, `.container`). For Tailwind shops, see `framework-adapters/tailwind.config.js` — it imports `tokens.json` so your Tailwind utilities use Artificer values.

---

## The non-negotiable rules

These came from research on AuDHD users; they are the system's spine. Don't refactor them away.

1. **Dark is default.** Cream/light is a paper alternative. Never auto-switch on system theme without storing user preference.
2. **One primary CTA per screen.** Always. If you need two equal-weight actions, you have a flow problem, not a design problem.
3. **Lists ≤ 7 items.** Beyond that: progressive disclosure, search, or grouping. Default to 5.
4. **Bold anchor words** in body copy — 3–5 per paragraph. They are the primary scan mechanism.
5. **Tier notifications by *action required*, not severity.** A blocking error and a casual heads-up are not the same shape.
6. **Active state is dramatic.** Inactive panes drop to 55% opacity + desaturated. Subtle differences fail the squint test.
7. **Tabular numbers everywhere.** `font-variant-numeric: tabular-nums` on every numeric column.
8. **Honor reduced-motion.** Already wired — durations collapse to 0ms. Don't re-introduce hard-coded transitions.
9. **WCAG 2.2 AA floor, AAA on body text.** Every contrast pairing is pre-measured. Don't introduce new color combos without checking.
10. **Pass the squint test.** If a visual hierarchy disappears at squint, the contrast is wrong.

---

## The decision recipe

When you need to build something, find it here first instead of improvising:

| You're building… | Reach for… |
|---|---|
| A page with sidebar + main | `.page-shell` + `.container--{sm,md,lg}` |
| Stacking children vertically | `.stack` (with `--xs/sm/md/lg/xl/2xl`) |
| Horizontal toolbar / chip row | `.cluster` |
| Card grid | `.grid-auto` with `--min: 240px` |
| Form field | `<div class="field">` with `.field__label` + `.input` + `.field__hint` |
| Validation error | `.field--invalid` + `aria-invalid="true"` + `aria-describedby` |
| Modal / dialog | `.scrim` + `.modal`, wire `ArtificerFocus.trap()` |
| Tooltip (label) | `.tooltip` |
| Popover (body content) | `.popover` |
| Toast / notification | `.notif` + tier modifier (`--urgent`, `--attention`, `--info`, `--background`) |
| Status pill | `.badge` + tier + `.dot` inside |
| Table of data | `.table` (add `.table--zebra` for dense data) |
| Headline number | Stat card pattern (see `data-display.html` in the live spec) |
| Empty state | `.empty-state` + `.empty-state__title` + `.empty-state__body` |
| Loading | Pick by *duration*: nothing → disabled label → `.skeleton` → `.progress` → background notification |
| Icon | `<i data-icon="name" aria-hidden="true"></i>` |
| Animation | `var(--dur-fast) var(--ease)`. Don't invent durations. |
| z-index | Six rungs only: `--z-{base,raised,overlay,popover,modal,toast}` |
| Print/PDF output | Add `<link rel="stylesheet" href="print.css" media="print">` |

For the full surface area (every component, every variant, voice & tone, accessibility checklist) read the live system or `reference/SKILL.md`.

---

## Framework adapters

The `framework-adapters/` folder has minimal starting points:

- `tailwind.config.js` — Tailwind v3 starter mapping Artificer CSS custom properties (`bg-bg`, `text-fg`, `text-accent`, `font-mono`, `rounded-md`, etc.). For Tailwind v4, import `@cameronsjo/artificer/tailwind.css` (`@theme` block).
- `react/` (`@cameronsjo/artificer/react`) — compiled TypeScript React wrappers for layout, forms, modal, and app chrome (`AppShell`, `Appbar`, `NavDrawer`, `SideNav`, `ThemeToggle`, `Button`, `Field`, `Stack`, `Cluster`, `Modal`, `Notification`). Thin — they emit the canonical classes.
- `vue-components.md` — copy-pasteable Vue 3 SFC starters for the same patterns.

These are starters, not the whole system. They cover the 80% case; for new patterns, write the markup directly and use the CSS classes.

**Read [`framework-adapters/README.md`](framework-adapters/README.md) first** — the one rule for using Artificer's interactive behavior from a framework: the pure keyboard state machines (`ArtificerTabs.nextIndex`, `ArtificerOptions.nextOption`, `ArtificerTree.nextVisible`, …) are *imported* and you drive your own DOM; `enhance()`/`observe()` are for non-framework DOM. It also covers the SPA lifecycle (what auto-hydrates, and the imperative-vs-declarative Whimsy pattern) and the shared theme key (`window.ArtificerTheme.KEY`).

---

## Fonts

Artificer ships four SIL OFL font families, self-hosted as WOFF2 in `src/assets/fonts/`. **Pick the face by role** (see CLAUDE.md → "First decision — what surface is this?"):

- **JetBrains Mono** (weights 400 / 500 / 700) — body face on **tool surfaces** (dashboards, consoles, terminals, settings panels, data tables). Always used for code, identifiers, file paths, and numerals — even in document surfaces.
- **Poiret One** — `--font-display`, page titles and big single numbers, 2rem and up. One thin weight.
- **Bricolage Grotesque** — `--font-body`, the prose face on **document surfaces** (writeups, READMEs, reports, design docs). One variable file, weights 200–800, with an optical-size axis that tightens headlines automatically.
- **Recursive** — `--font-interface`, the chrome face: labels, controls, badges, form fields, nav, tabular UI numerals — on **both** tool and document surfaces. One variable file, weights 300–1000, with a slant axis for italics; its digits are fixed-width by default.

Both replaced iA Writer Quattro S/V (ADR 0046). `--font-sans` remains resolvable as a legacy alias of `--font-body`.

A useful rule of thumb: if the page has more than ~3 paragraphs of running prose, it's a document — set body in `--font-body`. If it's mostly chrome around data, it's a tool — set body in JetBrains Mono. Mixing within a project is normal: the settings page is a tool, the README explaining it is a document.

All four are self-hosted from the bundled WOFF2 files (they are also on Google Fonts and Fontsource). The stacks fall back through Source Sans 3 → system-ui, so the page still renders if fonts haven't loaded yet.

Full loading recipes and the axis notes: **[`FONTS.md`](FONTS.md)**. Upstream sources: [arrowtype/recursive](https://github.com/arrowtype/recursive) and [ateliertriay/bricolage](https://github.com/ateliertriay/bricolage).

---

## Accessibility — what's already wired

You don't need to reinvent any of this. Just don't undo it.

- AAA contrast on all body text (11.21:1 dark, 11.4:1 cream)
- Focus-visible outlines on every interactive element (2px `--accent`, 2px offset)
- `:focus-visible` not `:focus` — no rings on mouse clicks
- `prefers-reduced-motion: reduce` collapses all durations to 0ms
- `prefers-color-scheme` honored on first load (overridable via toggle)
- Skip-link styled, just include it on every page
- `.sr-only` for screen-reader-only text
- Custom checkbox/radio/toggle keyboard-navigable, focus-ringed
- Selection color (`::selection`) themed
- Scrollbar styled to match (Webkit + Firefox)

The `live-spec/a11y.html` page (in the live system) has the 13-point shipping checklist.

---

## Theming

```html
<html data-theme="dark"> <!-- default; reads from localStorage -->
<html data-theme="light"> <!-- cream paper mode -->
```

`artificer-theme.js` handles persistence. To toggle programmatically:

```js
document.documentElement.setAttribute('data-theme', 'light');
localStorage.setItem('artificer.theme', 'light');
```

To read theme preference:

```js
const theme = document.documentElement.getAttribute('data-theme'); // 'dark' | 'light'
```

The CSS uses `color-scheme: dark` / `light` so form controls and scrollbars match without extra work.

---

## What's NOT in this bundle

- **Live preview pages.** Open the project URL to see every component rendered, with code samples next to each.
- **Logo files** in raster formats. Logo is `assets/cameron-logo.jpg` in the project; not included here because it's Cameron's personal mark, not a system component.
- **Storybook config.** Add your own — Artificer is framework-agnostic.
- **Tests.** Add your own — components are CSS classes, test what you build with them.

---

## Editor, terminal & browser themes

Artificer also ships as themes for the surfaces where Cameron actually
lives — same palette, every surface. The editors and agent CLIs:

- **Claude Code** — `themes/claude-code/artificer-{dark,light}.json`
- **VS Code / Cursor** — `themes/vscode/` (sideload or `vsce package`)
- **Helix** — `themes/helix/artificer-{dark,light}.toml` (+ `-opaque` twins)
- **Neovim** — `themes/neovim/colors/artificer.lua` (one file, both modes)
- **Vim** — `themes/vim/colors/artificer-{dark,light}.vim`
- **Zed** — `themes/zed/artificer.json` (one theme family, both variants)
- **JetBrains IDEs** — `themes/jetbrains/` (IntelliJ Platform theme plugin; `npm run pack:jetbrains` → install the jar from disk)
- **Codex CLI** — `themes/codex/artificer-{dark,light}.tmTheme`
- **Obsidian** — `themes/obsidian/Artificer/` (drop-in theme folder, hand-authored sister)

And the browser:

- **Chrome / Edge** — `themes/chromium/artificer-{dark,light}/` (one extension package per mode; Chromium's manifest takes only RGB arrays and has no dark/light switch)
- **Firefox** — `themes/firefox/artificer/` (one package, both modes — the sibling `dark_theme` key follows the OS)

`npm run pack:browser` builds the store zips; sideload straight from the
directory without packing at all.

Plus the terminal and TUI surfaces around them — Ghostty, WezTerm, tmux, gitmux, cmux,
bat/delta, glamour, gum, fzf, eza, starship, yazi, lazygit, gh-dash, herdr, the
herdr desktop app, and flux. **`themes/README.md` carries the full list**; it is the one place that
enumerates them, so this section never has to be counted again.

Everything except Obsidian is generated from `themes/_palette.json`. To re-tune
any color across every generated surface in lockstep:

```bash
# 1. Edit the hex in themes/_palette.json
# 2. Regenerate every generated surface:
node themes/build.mjs
# 3. Manually re-check obsidian/Artificer/theme.css (--art-* tokens at top)
```

Obsidian is hand-authored because its aesthetic is intentionally distinct
(gold-as-primary instead of steel, Ghostty-grey background instead of
indigo-ink, dramatic 0.55/0.6 inactive-pane recession). The palette
tokens stay in sync manually.

See `themes/README.md` for install instructions per surface.

---

## Quality gates — two test lanes

Maintainer-facing. Both run in CI on every PR; consumers never need either.

```bash
# Lane 1 · data gates — zero dependencies, instant
npm test               # unit tests (node --test scripts/*.test.mjs)
npm run check:contrast # WCAG floors on $roles.syntax
npm run lint:palette   # every CSS hex is a palette value
npm run check:version  # all version stamps agree
npm run check:livespec # src/ <-> live-spec/ mirror parity + pre-paint theme bootstrap

# Lane 2 · browser trust layer — Playwright (devDependencies only)
npm install                             # once; then:
npx playwright install chromium webkit  # once; downloads engines
npm run test:browser                    # behavioral assertions on live-spec/
npm run test:browser:headed             # watch it run
npm run test:browser:ui                 # interactive debugging
```

The browser lane loads `live-spec/` pages in **Chromium** (Chrome class) and
**WebKit as iPhone 13** (Safari class — on iOS every browser is WebKit) and
asserts behavior: no horizontal overflow, touch-target floors, a11y, keyboard
patterns. The data gates check what the system *says*; the browser lane checks
what it *does*.

---

## Where to ask

- **Live system** — every page is a live spec. Read first, then code.
- **`docs/STATE.md`** — the maturity baseline: where each layer of the system honestly sits (clay / materials / rooms / trust), known gaps, and the backlog policy. Re-assessed each minor version.
- **`reference/SKILL.md`** — the AI-handoff version of these instructions, dense and machine-readable. If you're using Claude Code, point it at that file.
- **`.claude/rules/artificer-consumer.md`** (shipped as `CLAUDE.md` in the public `cameronsjo/artificer` repo) — drop into your repo root; Claude Code reads it automatically and will follow Artificer's rules from then on.

---

## Versioning

- **Apache-2.0** (see `LICENSE`); Cameron-first for personal projects. Current release is tracked in `package.json`.
- Any change to a token value is a **minor version bump**. Adding a new token or component is a **patch**. Removing a token is a **major** (breaking).

---

*This handoff package was generated from the Cameron Personal Design System project.*
