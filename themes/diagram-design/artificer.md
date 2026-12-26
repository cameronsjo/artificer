<!-- Artificer v2.0.0 · color and font tables for a diagram-design profile.
Generated from themes/_palette.json — edit there + re-run build.mjs.
Paste these sections over the same ones in your profile. The rest of the
profile (strokes, node treatments, status marks) stays yours. -->

### Semantic roles

| Role | Purpose | Default (light) | Default (dark) | Artificer token |
|---|---|---|---|---|
| `paper` | Page background, default node fill | `#f5ead0` | `#292c33` | `bg` |
| `paper-2` | Diagram container bg, secondary fill | `#eddcc0` | `#313540` | `bgRaised` |
| `ink` | Primary text, primary stroke | `#20203e` | `#e8e6e1` | `fg` |
| `ink-strong` | Text on a solid `accent-fill` | `#20203e` | `#20203e` | `ink` |
| `muted` | Secondary text, default arrow stroke | `#4a3f2a` | `#c5c8c6` | `fgSecondary` |
| `soft` | Sublabels, boundary labels | `#4a3f2a` | `#c5c8c6` | `fgSecondary` |
| `rule` | Hairline borders (decorative only) | `#cbb88a` | `#4a4f5c` | `border` |
| `rule-solid` | Stronger borders (decorative only) | `#b8a674` | `#5a606e` | `borderLifted` |
| `accent` | Focal, 1–2 max per diagram | `#7a5a10` | `#dbbb6f` | `accent` |
| `accent-tint` | Fill for accent-bordered boxes | `rgba(122,90,16,0.08)` | `rgba(219,187,111,0.10)` | `accent` at opacity |
| `accent-fill` | Solid focal fill, labelled with `ink-strong` | `#c4932a` | `#c4932a` | `accentFill` |
| `link` | HTTP/API calls, external arrows | `#2e4a5a` | `#9fb6c4` | `steel` / `steelBright` |

- `soft` has the same value as `muted`: Artificer has no quieter neutral that
  still clears 4.5:1 on all three surfaces. Tell the two apart by size and face, not color.
- Dark `link` is `steelBright`, not `steel`, which is too close to `muted` to
  read as a different arrow.
- `rule` and `rule-solid` are under 3:1. A line that carries meaning (a timeline
  axis, a trust boundary) uses `muted`.

### Contrast

On `paper` / `paper-2` / `accent-tint` over `paper`. Text needs 4.5:1.

| Role | Light | Dark |
|---|---|---|
| `ink` | 13.13 / 11.66 / 11.78 | 11.21 / 9.82 / 9.10 |
| `muted` | 8.63 / 7.66 / 7.74 | 8.29 / 7.26 / 6.73 |
| `soft` | 8.63 / 7.66 / 7.74 | 8.29 / 7.26 / 6.73 |
| `accent` | 5.33 / 4.73 / 4.78 | 7.55 / 6.62 / 6.13 |
| `link` | 7.83 / 6.95 / 7.02 | 6.63 / 5.81 / 5.38 |
| `rule` | 1.63 / 1.45 / 1.46 | 1.71 / 1.50 / 1.39 |
| `rule-solid` | 2.01 / 1.78 / 1.80 | 2.22 / 1.94 / 1.80 |
| `ink-strong` on `accent-fill` | 5.65 | 5.65 |

### Font stacks

```text
title, callout: 'Bricolage Grotesque', 'Source Sans 3', system-ui, -apple-system, sans-serif
node-name:      'Recursive', 'Source Sans 3', system-ui, -apple-system, sans-serif
mono roles:     'JetBrains Mono', 'Berkeley Mono', ui-monospace, 'SF Mono', Menlo, monospace
```

A locally installed Recursive can draw its monospaced form. Set
`font-variation-settings: 'MONO' 0, 'CASL' 0` on `node-name` text to prevent it.
