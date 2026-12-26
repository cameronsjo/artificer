# Recipe — block-glyph art (text pictures, boxes, dot matrices)

Pictures drawn with characters: `▛▀▜▛▀▜`, `╭──╮`, `●`. In a terminal they
line up for free. In a browser, gaps open between the glyphs unless the numbers
below are right. For Sploot use `artificer-sploot.js`, which already does this.

## 1. The font

`artificer.css` ships U+2500–25FF (box drawing, blocks, geometric shapes) as
part of `"JetBrains Mono"`, at weights 400, 500 and 700. Copy
`assets/fonts/jetbrains-mono-blocks.woff2` along with the sheet. Without it the
glyphs come from the system mono, with other widths and heights, and the
picture falls apart.

Stay inside that range. Braille (U+2800) and the newer sextant blocks (U+1FB00)
are not in it.

## 2. The CSS

```css
.block-art {
  display: block;
  white-space: pre;
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 1.25rem;      /* 20px: cells are 12px wide */
  line-height: 1.625rem;   /* 26px: just under the 26.4px glyph */
  letter-spacing: 0;
  word-spacing: normal;
  font-kerning: none;
  font-variant-ligatures: none;
  color: var(--accent);
  -webkit-text-stroke: 0.03em currentColor;
}
```

| Part | Why |
|---|---|
| Whole-pixel cells | A glyph is 0.6em wide. If that is not a whole pixel, the columns drift and seams open. |
| Whole-pixel line height, just under 1.32em | A block is 1.32em tall. A larger line height leaves gaps between rows. A fractional one snaps each row differently and opens hairlines. |
| Spacing and kerning reset | The page's own letter and word spacing pry the glyphs apart. |
| A thin stroke in the same color | Two soft edges that meet do not add up to a solid pixel. The stroke covers the seam. It shows most on a light page. |

Leave the stroke off for line drawing and dots, where it only thickens the marks.

Use one of these sizes. Others break the arithmetic:

| Font size | Line height | Cell |
|---|---|---|
| 10px (`0.625rem`) | 13px (`0.8125rem`) | 6px |
| 15px (`0.9375rem`) | 19px (`1.1875rem`) | 9px |
| 20px (`1.25rem`) | 26px (`1.625rem`) | 12px |
| 25px (`1.5625rem`) | 32px (`2rem`) | 15px |

They assume the browser's default 16px text. A reader who changes that keeps
the art in proportion, and may see faint seams.

## 3. The markup

If the picture means something, name it. A screen reader would otherwise read
the glyphs one by one.

```html
<span class="block-art" role="img" aria-label="A window with two panes">▛▀▜▛▀▜
▙▄▟▙▄▟</span>
```

If it is only decoration, use `aria-hidden="true"` instead.

## 4. Faint background art

Art that is meant to sit below text contrast, such as a field of dim dots, still
counts as text to a contrast checker, even under `aria-hidden`. Draw it as
generated content, so it is not text in the page:

```html
<div class="dot-field" aria-hidden="true" data-art="●  ·  ●&#10;  ●  ·  "></div>
```

```css
.dot-field::before {
  content: attr(data-art);
  white-space: pre;
  font: 400 0.9375rem/1.1875rem var(--font-mono);
  letter-spacing: 0;
  word-spacing: normal;
  color: var(--fg-disabled);
}
```

`&#10;` is the line break. Keep `aria-hidden`: screen readers can read generated
content. Only decoration may go here. Anything a reader needs stays real text at
4.5:1, or 3:1 for a graphic.

## 5. Check it

Look at it in dark and light, at 1x and 2x pixel density. Seams show first on a
light page at 2x.
