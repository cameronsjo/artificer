/**
 * Types for artificer-motion.js — the small interaction details (hold to
 * confirm, submenus, rolling numbers, row removal, and the rest). Import for
 * effect: `import '@cameronsjo/artificer/motion.js';`
 */
export interface ArtificerMotionHandle {
  destroy(): void;
}

export interface ArtificerMotionApi {
  /** Wire [data-hold], [data-submenus], [data-swipe-more], [data-carousel-step] and tooltips, now and on insert. Returns a disconnect fn. */
  observe(root?: Element | Document | null): () => void;
  /** Confirm after a 1-second hold, or two separate presses. Also fires `artificer:hold`. */
  hold(button: HTMLElement | null, opts?: { onConfirm?: () => void }): ArtificerMotionHandle;
  /** Submenus beside a `.menu`; an open one stays open while the pointer heads for it. */
  submenus(host: Element | null): ArtificerMotionHandle & { close?(): void };
  /** The visible button that opens a `.swipe-row`'s actions. */
  swipeMore(button: HTMLElement | null): ArtificerMotionHandle;
  /** A button that moves the `.carousel` named in `aria-controls` by `data-carousel-step` cards. */
  carouselStep(button: HTMLElement | null): ArtificerMotionHandle;
  /** The first tooltip waits 400ms, the next ones show at once. */
  tooltips(): ArtificerMotionHandle;
  /** Set a number; changed digits roll up when it grew and down when it shrank. */
  roll(el: Element | null, value: string | number): void;
  /** Fade a row, close its gap, remove it, and move focus to a neighbor. */
  collapse(el: HTMLElement | null): Promise<void>;
  /** Shake a field once, after a refused submit. */
  shake(el: Element | null): void;
  /** Grow `card` into the element `update()` returns. */
  expand(card: HTMLElement | null, update: () => HTMLElement | null | undefined): Promise<void>;
  /** Show a change at once and save it after; a failed save brings the last saved value back. */
  optimistic<T>(opts: {
    value: T;
    show: (value: T) => void;
    save: (value: T) => unknown;
    onError?: (err: unknown) => void;
  }): { set(value: T): Promise<boolean> };
  /** Pure: which digits changed, and which way the number went. */
  rollPlan(from: string | number, to: string | number): { up: boolean; chars: { char: string; from: string | null }[] };
  /** Pure: is point `p` inside the triangle `a`, `b`, `c`? */
  inTriangle(p: Point, a: Point, b: Point, c: Point): boolean;
}

interface Point { x: number; y: number }

declare global {
  interface Window {
    ArtificerMotion?: ArtificerMotionApi;
  }
}
export {};
