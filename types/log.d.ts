/**
 * Types for artificer-log.js — the follow-the-end behavior for the `.log`
 * primitive. Import for effect: `import '@cameronsjo/artificer/log.js';`
 */
export interface ArtificerLogHandle {
  /** Jump to the newest line and follow again. */
  follow(): void;
  isFollowing(): boolean;
  destroy(): void;
}

export interface ArtificerLogApi {
  /** Follow the end of `.log__body` until the reader scrolls up. */
  enhance(
    logEl: Element | null,
    opts?: { onFollowChange?: (following: boolean) => void },
  ): ArtificerLogHandle;
  /** enhance() every [data-log] under `root` (SPA). Returns a disconnect fn. */
  observe(root?: Element | Document | null): () => void;
  /** Pure: whether a scroll position counts as the end. */
  atEnd(scrollTop: number, scrollHeight: number, clientHeight: number): boolean;
  /** Pure: the button text for `count` unseen lines. */
  newLinesLabel(count: number): string;
}

declare global {
  interface Window {
    ArtificerLog?: ArtificerLogApi;
  }
}
export {};
