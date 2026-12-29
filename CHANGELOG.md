# Artificer · Changelog

User-visible changes to the Artificer web design system, published to npm as
`@cameronsjo/artificer`. Cameron-first and unsupported — see `docs/UPGRADE.md`
for the pin / versioning contract and the step-by-step migration table.

## v2.0.1

Big stat numbers fit their cell in a KPI strip, and a long breadcrumb wraps.

## v2.0.0

Thin lines, no boxes and a little depth: a new look for every surface, the three-word theme switch, and status patterns for consoles.

- **Breaking (remove):** .theme-toggle--icon. Was: added to every [data-theme-toggle] button by artificer-theme.js. Now: gone. A rule or a test that selects it no longer matches; style .theme-toggle, or move to .theme-switch.
- **Breaking (remove):** .reveal. Was: a 300ms fade when an editorial page opened. Now: gone. Pages show at once; a leftover class does nothing, so remove it when convenient.
- **Breaking (repurpose):** [data-theme-toggle]. Was: an icon, visible as soon as the page loads. Now: a word (Dark, Light or Auto), visibility: hidden until artificer-theme.js sets data-theme-mode. A page that drives the button with its own script must set data-theme-mode or the button stays hidden.
- **Breaking (rebind):** .stat, .chart, .filter-bar, .callout, .list-group and fieldset.card. Was: a raised box with a border on every side. Now: hairlines, no fill, and little or no side padding. Content now lines up with the page edge, so padding or a background you added to match the old box looks wrong.
- **Breaking (rebind):** .section-title, .subsection-title, .dash__title, .modal__title and labels. Was: --font-mono titles; labels in capitals. Now: --font-body titles; --font-interface labels in sentence case. Text widths change, so re-check dense layouts.
- **Breaking (rebind):** --radius-sm, --radius-md and --radius-lg. Was: 4px, 8px and 12px. Now: 3px, 4px and 6px. Anything of yours that uses the tokens gets tighter corners.
- **Breaking (rebind):** --shadow-overlay and --shadow-popover. Was: one soft shadow. Now: an inset top edge plus a deeper shadow. A surface of yours that uses them gains a light line along its top.
- **Breaking (rebind):** .sidenav [aria-current="page"] and .dia-box--tab. Was: a colored mark on the left edge. Now: a gold line under the label; a colored top edge. An override of the left mark no longer does anything.
- **Breaking (rebind):** .badge inside .table. Was: a filled pill. Now: a dot and a word with no fill. A background override on a badge in a table shows again as a pill.
- **Breaking (repurpose):** .whimsy-sky with no data-whimsy-seed. Was: seed 1. Now: Whimsy.SKY_SEED (20260925). The stars move; set data-whimsy-seed="1" to keep the old sky.

## v0.29.1

Tailwind v4 hotfix: Artificer moves to the standard components layer and the @theme names stop colliding; primary hover and steel badge contrast.

- **Breaking (rename):** the cascade layer in artificer.css. Was: @layer artificer. Now: @layer components. A custom @layer order that names artificer no longer places the system; 0.29.1 declares @layer theme, base, components, utilities itself.
- **Breaking (rename):** spacing names in tailwind.css. Was: --spacing-{xs,sm,md,lg,xl,2xl,3xl} (p-md, gap-lg). Now: --spacing-s-* (p-s-md, gap-s-lg). The old names replaced Tailwind's container widths, so max-w-md became 16px; old utilities now use Tailwind's own scale or emit nothing.
- **Breaking (rename):** shadow names in tailwind.css. Was: --shadow-overlay, --shadow-popover (shadow-overlay). Now: --shadow-art-overlay, --shadow-art-popover (shadow-art-overlay). The old names referred to themselves; the CSS custom properties in artificer.css keep their names.

## v0.29.0

Cascade layer and Tailwind v4 export, .alert, .btn-group and .list-group, React interactive wrappers, and the CLI search, lookup and scan commands.

- **Breaking (repurpose):** artificer.css's place in the cascade. Was: unlayered: a consumer rule won only on specificity or source order. Now: inside @layer artificer: any unlayered consumer rule wins, whatever its specificity (for !important rules the order reverses). An unlayered reset or element rule (button { border: 0 }) that used to lose now overrides .btn and friends; put resets in an earlier layer.
- **Breaking (repurpose):** the hidden attribute. Was: no system rule: a class that sets display (.btn, .cluster) kept the element visible. Now: [hidden] { display: none !important }. An element that carries hidden and still showed now disappears; remove the attribute where it should show, and delete a local [hidden] override.

## v0.28.0

New body and interface faces (Bricolage Grotesque, Recursive), Sploot the brand critter, and the drafting-set textures.

- **Breaking (asset):** @font-face files for --font-body and --font-interface. Was: assets/fonts/ia-writer-quattro-{s,v}-*.woff2 (6 files). Now: assets/fonts/bricolage-grotesque-variable.woff2, assets/fonts/recursive-variable.woff2; jetbrains-mono-blocks.woff2 is new alongside them. A consumer that copies the CSS but not the new files gets 404s and a silent system-font fallback; re-vendor with --fonts, or copy all three.
- **Breaking (rebind):** --font-body and --font-interface. Was: iA Writer Quattro V / iA Writer Quattro S. Now: Bricolage Grotesque / Recursive. Text widths change, so re-check dense layouts; Bricolage Grotesque has no italic, so italic prose is synthesized.
- **Breaking (rebind):** .callout and .sidenav [aria-current="page"] edge bars. Was: border-left / inset box-shadow. Now: a ::before bar. An override of border-left-color or box-shadow no longer recolors the bar; style ::before.
- **Breaking (rebind):** .card--active, .card--attention, .card--urgent, .card--success and .pane--active. Was: a colored left edge. Now: a ring on all four sides (.pane--active: an inset outline). An override of the left border now changes one side of a full ring, or nothing on .pane--active.
- **Breaking (rebind):** .section-title. Was: uppercase, weight 700. Now: mixed case, weight 500. Headings typed in lower case now show in lower case.
- **Breaking (rebind):** .whimsy--brand gradient stops. Was: --brand-purple and --success. Now: --brand-purple-bright; the green stop is gone. A token subset without --brand-purple-bright gets the dark fallback purple in light mode too.

## v0.27.0

Page and doc-chrome primitives (.eyebrow, .subsection-title, .callout, .container--page, .kv--props, the .figure bar) and the night-sky whimsy.

## v0.26.0

touch-hover guard on crumb, tabs, accordion, tree and masthead, plus editor, terminal, dashboard and browser themes; never published to npm, so npm users get it in 0.27.0.

## v0.25.0

Chrome, Edge and Firefox themes, and the comparison-matrix pass: .badge--steel, .scroll-x--fade, sticky row headers and responsive-table card titles.

## v0.24.2

React adapter hardening: safeHref decides on the URL as the browser parses it; one ArtificerFocus global type.

## v0.24.1

The republish: the 0.24.0 npm tarball shipped without dist/react, so its ./react export resolved to nothing; take 0.24.1 or later.

## v0.24.0

Chrome components: the compiled React adapter (@cameronsjo/artificer/react) single-sources the app shell; ambient d.ts for the vanilla modules; app-shell knobs + sticky rail.

- **Breaking (remove):** useTheme React hook (framework-adapters/react-components.tsx, copy-consumed only — never npm-imported). Was: 2-state dark/light hook duplicating the module's persistence. Now: canonical &lt;ThemeToggle /> (artificer-theme.js owns state) + useThemeMode() for reactive reads. The hook predated the 3-state canonical cycle and desynced from module-owned toggles.

## v0.23.0

The phone check: mobile chrome (appbar truncation, drawer safe area, collapsible sidenav sections and footer), the body/interface font split, and four mints.

- **Breaking (asset):** bare 'iA Writer Quattro' font files. Was: assets/fonts/ia-writer-quattro-{400,400-italic,700,700-italic}.woff2. Now: the S and V cuts, already in the package: assets/fonts/ia-writer-quattro-{s,v}-*.woff2. The four files and their @font-face rules are gone; CSS that names the bare 'iA Writer Quattro' family falls back to a system font.
- **Breaking (rebind):** --font-sans. Was: the face every component read. Now: an alias of --font-body that no component reads. Overriding --font-sans no longer changes any text; override --font-body (prose) and --font-interface (chrome) instead.

## v0.22.1

btn--link: an action that reads as text — the missing way to render a &lt;button> as a link, and the reason the colophon spine had to special-case buttons.

## v0.22.0

The spine: .colophon__spine extends the colophon primitive with the identity/sign-off/links row two consumer sites had each built themselves.

## v0.21.0

The install grows up: four new theme targets (herdr, flux, glamour, gum), gated install coverage, and the greeting reworded to "kindness is a choice".

## v0.20.0

The mint ledger: primitives.json provenance + check:primitives gate + upgrade-skill adoption sweep (.masthead + .colophon mint).

## v0.19.0

Lane 2 unification (one version, one rhythm) · .glyph anti-emoji mint · terminalBg elevation (ADR 0036, terminal themes).

## v0.18.1

reduced-motion patch: the whimsy glacial settle goes still.

## v0.18.0

The re-true: every --t-*-size renders at its labeled px.

- **Breaking (repurpose):** root font-size + every --t-*-size binding. Was: root silently 87.5% (labels rendered at ~0.875x). Now: html { font-size: 100% } — labels true. Everything token-bound grows ~14.3% (body 12.25 -> 14px); re-check dense layouts and any px assumptions.

## v0.17.0

The fix wave: gates grow contracts · --radius-pill · canonical chrome.

## v0.16.0

Behavior modules (ArtificerOptions / ArtificerTree) · a11y floor · export gate.

## v0.15.0

A1 conformance gate · the component mints (option-popover keystone + what it unlocks) · loading-feedback.

## v0.14.0

.notif primitive · trust-layer follow-through · gradients · encapsulation doctrine.

## v0.13.0

Trust layer · texture carve · whimsy attention · greeting · brand refresh.

## v0.12.0

Responsive layer: app-shell, overflow-safe tracks, wide-screen tier.

## v0.11.0

Nav wave-2: .tabs keyboard behavior + .sidenav hierarchy-at-scale.

## v0.10.2

Palette hygiene: light --accent-bright reaches AA, attention/success fills, the diagram rail.

## v0.10.1

v0.10.0 + v0.10.1 — navigation wave, SPA lifecycle, brandPurple ramp split (shipped as ONE commit; no consumer was ever on 0.10.0).

- **Breaking (repurpose):** --t-*-size type-scale tokens. Was: px values. Now: rem values. Px overrides fight the scale and break browser zoom.
- **Breaking (rename):** localStorage theme key. Was: artificer-theme. Now: artificer.theme. Custom toggles/React adapters on the hyphen key silently desync persisted theme.
- **Breaking (rebind):** .code-block .tok-keyword. Was: --brand-purple. Now: --brand-purple-bright. Keywords render 1.67:1 (illegible) on the bare token.

## What's in the package

- **`src/`** — every design token and component class in one stylesheet
  (`artificer.css`), plus the optional Whimsy, texture, and editorial layers, the
  machine-readable token export (`tokens.json`), and the small a11y helpers
  (theme persistence, modal focus-trap, tabs keyboard model, icon hydration).
- **`CLAUDE.md`** — the consumer rules for Claude Code: hard rules, token
  cheatsheet, recipes, the five motion patterns, Brand, Whimsy, and the form /
  a11y / voice checklists.
- **`live-spec/`** — every visual reference page; **`framework-adapters/`** —
  Tailwind / React / Vue starters; **`themes/`** — the same palette ported to
  Claude Code, Ghostty, VS Code, and friends.
- **`reference/SKILL.md`** and the Claude plugin (skills + the
  `/palette-preview` command) for AI-assisted adoption.

Install: `npm install @cameronsjo/artificer`, or pin a CDN build (see
`README.md` → CDN). Themes install from the repo via `./install.sh`.
