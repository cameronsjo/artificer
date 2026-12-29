/**
 * Types for artificer-reading.js — the scroll tracking for the
 * `.reading-progress` bar and `.prose.focus-dim` in editorial.css. Import for effect:
 * `import '@cameronsjo/artificer/reading.js';`
 */
export interface ArtificerReadingHandle {
  /** Measure again now, for a change that neither scrolls nor resizes the page. */
  update(): void;
  destroy(): void;
}

export interface ArtificerReadingApi {
  /** Keep `--reading-progress` (0 to 1) on the bar in step with the page scroll. */
  enhance(bar: Element | null): ArtificerReadingHandle;
  /** Mark the block being read with `data-reading-now`, and hold the place when the theme changes. */
  follow(article: Element | null): ArtificerReadingHandle;
  /** enhance() every [data-reading-progress] and follow() every .prose under `root` (SPA). Returns a disconnect fn. */
  observe(root?: Element | Document | null): () => void;
  /** Pure: the share read, from the article's box and the viewport height. */
  progress(top: number, height: number, viewport: number): number;
  /** Pure: the index of the block being read. `scrolled` is the page scroll, 0 to 1. */
  current(boxes: { top: number; bottom: number }[], viewport: number, scrolled: number): number;
}

declare global {
  interface Window {
    ArtificerReading?: ArtificerReadingApi;
  }
}
export {};
