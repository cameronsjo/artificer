# Recipe — a static SVG (README card, badge, stats image)

An SVG served through `<img>` runs no script and loads no outside stylesheet or font.
GitHub READMEs work this way: every image goes through the camo proxy.
`artificer.css` cannot reach inside, but the SVG's own `<style>` works, and so
do CSS variables, `@media` queries, and keyframes in it.

## 1. Paste the token block, not hex values

```bash
npx @cameronsjo/artificer inline
```

Put the output at the top of the SVG's `<style>` and use `var(--accent)` as you
would in a page. The first line names the version, so an old card is easy to
spot. To update, replace the whole block. If a script builds the card, have it
run this command, and the colors cannot drift.

The block switches between dark and light on its own: `:root` in an SVG is the
`<svg>` element. In Chromium the card follows the `color-scheme` of the page it
sits in, and the system setting when the page declares none; other engines may
use the system setting alone. For a card that stays dark everywhere, put
`data-theme="dark"` on the `<svg>`.

## 2. The template

A header rule, a bar strip, and a legend. Replace the marked line with the token
block.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140" viewBox="0 0 320 140"
     role="img" aria-labelledby="t d">
  <title id="t">Weekly contributions</title>
  <desc id="d">12 weeks, 3 to 1,933 a week. This week so far: 410. Square-root scale.</desc>
  <style>
    /* paste `artificer inline` here */
    .card  { fill: var(--bg-raised); stroke: var(--border); }
    .label { fill: var(--fg-secondary); font: 500 12px var(--font-mono); }
    .rule  { stroke: var(--accent); stroke-width: 1; stroke-opacity: .35; }
    .rule--faint { stroke-opacity: .18; }
    .mark  { fill: var(--accent); }
    .bar   { fill: var(--steel); }
    .bar--now { fill: var(--accent); }
  </style>
  <rect class="card" x=".5" y=".5" width="319" height="139" rx="8"/>
  <text class="label" x="16" y="24">weekly contributions</text>
  <path class="rule" d="M16 36.5H152M168 36.5H304"/>
  <path class="rule rule--faint" d="M16 39.5H152M168 39.5H304"/>
  <path class="mark" d="M160 34l4 4-4 4-4-4z"/>
  <g transform="translate(16 108)">
    <rect class="bar" x="0"   y="-2"  width="16" height="2"/>
    <rect class="bar" x="24"  y="-4"  width="16" height="4"/>
    <rect class="bar" x="48"  y="-8"  width="16" height="8"/>
    <rect class="bar" x="72"  y="-6"  width="16" height="6"/>
    <rect class="bar" x="96"  y="-14" width="16" height="14"/>
    <rect class="bar" x="120" y="-11" width="16" height="11"/>
    <rect class="bar" x="144" y="-24" width="16" height="24"/>
    <rect class="bar" x="168" y="-56" width="16" height="56"/>
    <rect class="bar" x="192" y="-38" width="16" height="38"/>
    <rect class="bar" x="216" y="-30" width="16" height="30"/>
    <rect class="bar" x="240" y="-42" width="16" height="42"/>
    <rect class="bar bar--now" x="264" y="-26" width="16" height="26"/>
  </g>
  <rect class="bar--now" x="16" y="120" width="8" height="8"/>
  <text class="label" x="30" y="128">this week so far · square-root scale</text>
</svg>
```

- **Text falls back to a system font.** An `<img>` loads no font file, so leave
  room for wider glyphs. An `@font-face` with a `data:` URI does work; subset the
  font first, since it adds its full size to the SVG.
- **`<title>` and `<desc>` do not reach the page** through `<img>`. Put the same
  words in the image's `alt`.
- **One accent bar.** `--accent` marks the unfinished period, and a legend says
  so. The rest are `--steel`: `--steel-fill` is 2.07:1 on the dark card, under
  the 3:1 floor for a graphic.
- **Rules and marks frame the chart.** Keep them out of the bars.

## 3. Choosing the bar scale

Start with a **linear** scale from zero. Bar length reads as amount, and any
other scale breaks that.

Use a **square root** only when all of these hold:

1. On a linear scale, ordinary bars would be under 2px.
2. The strip has no axis, and no number sits on a bar.
3. The card says "square-root scale" in visible text and in the `alt`.

```js
const h = v === 0 ? 0 : Math.max(2, Math.round(maxHeight * Math.sqrt(v / maxValue)));
```

Zero stays empty; anything above zero gets at least 2px. Never use a log scale
here, since it has no zero to stand a bar on. If readers need to compare the
amounts, use a linear chart with an axis, or a table.

## 4. A class beats an attribute

Any rule in `<style>` outranks a presentation attribute, however weak its
selector. This line draws at .35, not .18:

```svg
<path class="rule" stroke-opacity="0.18" d="M16 39.5H152"/>
```

Add a modifier class, as `.rule--faint` does above, or use `style="…"`.

## 5. Motion

Bars do not rise on load: the system does not animate chart entry (§ Charts), and
a static image has no state to change. If the card carries something that may
move, such as a flowing wordmark, switch it off in the SVG's own `<style>`:

```css
@media (prefers-reduced-motion: reduce) {
  .moving { animation: none; }
}
```

The token block sets `--dur-*` to 0ms there, but a keyframe with its own duration
needs this rule.
