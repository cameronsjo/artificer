/**
 * Types for artificer-reading.js — the scroll tracking for the
 * `.reading-progress` bar in editorial.css. Import for effect:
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
  /** enhance() every [data-reading-progress] under `root` (SPA). Returns a disconnect fn. */
  observe(root?: Element | Document | null): () => void;
  /** Pure: the share read, from the article's box and the viewport height. */
  progress(top: number, height: number, viewport: number): number;
}

declare global {
  interface Window {
    ArtificerReading?: ArtificerReadingApi;
  }
}
export {};
