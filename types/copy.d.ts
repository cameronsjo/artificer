/**
 * Types for artificer-copy.js — the clipboard behavior for the `.cmd-row`
 * primitive. Import for effect: `import '@cameronsjo/artificer/copy.js';`
 */
export interface ArtificerCopyHandle {
  /** Copy the row's command. Resolves true when it reached the clipboard. */
  copy(): Promise<boolean>;
  destroy(): void;
}

export interface ArtificerCopyApi {
  /** Wire the row's button to copy its `.cmd-row__text`. */
  enhance(
    row: Element | null,
    opts?: { onCopy?: (text: string) => void; onError?: (err: unknown) => void },
  ): ArtificerCopyHandle;
  /** enhance() every [data-copy-row] under `root` (SPA). Returns a disconnect fn. */
  observe(root?: Element | Document | null): () => void;
  /** Pure: the status line for a copied command, cut at 40 characters. */
  copiedLabel(text: string): string;
}

declare global {
  interface Window {
    ArtificerCopy?: ArtificerCopyApi;
  }
}
export {};
