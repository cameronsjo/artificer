/**
 * App chrome — the shared shell every Artificer tool-SPA composes: appbar,
 * nav drawer, sidenav (flat or collapsible sections), and the theme switch.
 *
 * One implementation, canonical markup, behavior from the shipped vanilla
 * modules (artificer-theme.js, artificer-focus.js) — never re-implemented
 * here. Born from the 2026-08 mobile sweep, where hand-copied chrome drifted
 * into divergent bugs across consumers.
 */

import * as React from 'react';
import { cx, safeHref } from './primitives.js';
import {
  defaultSectionOpen,
  onNavigationActivates,
  onUserToggle,
  onViewportChange,
  type SectionOpenState,
  type Viewport,
} from './sidenav-sections.js';

// ─── ThemeSwitch ─────────────────────────────────────────────────────────
//
// The canonical control is an EMPTY host. artificer-theme.js observes the DOM,
// fills it with three buttons (Dark, Light, Auto), and keeps every instance on
// the page in sync. React must render it childless and never manage its state.
// It goes last: in SideNavFooter, or at the foot of the page.

export function ThemeSwitch({
  className,
  ...rest
}: Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>) {
  return <div data-theme-switch="" {...rest} className={cx('theme-switch', className)} />;
}

/** The older one-button control. The module writes the current mode in it as a
 *  word. New code uses ThemeSwitch. */

export function ThemeToggle({
  inline = false,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { inline?: boolean }) {
  return (
    <button
      type="button"
      data-theme-toggle
      aria-label="Toggle theme"
      {...rest}
      className={cx('theme-toggle', inline && 'theme-toggle--inline', className)}
    />
  );
}

/**
 * Reactive read of the applied theme ('dark' | 'light'). State is OWNED by
 * artificer-theme.js — this hook only observes `data-theme` on <html>; call
 * `toggle()` (which defers to the module) to change it. Replaces the removed
 * 2-state `useTheme`, which duplicated the module's persistence and predated
 * the canonical dark → light → auto cycle.
 */
export function useThemeMode(): { theme: 'dark' | 'light'; toggle: () => void } {
  const subscribe = React.useCallback((onChange: () => void) => {
    const mo = new MutationObserver(onChange);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const theme = React.useSyncExternalStore(
    subscribe,
    () => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'),
    () => 'dark' as const,
  );
  const toggle = React.useCallback(() => {
    (window as unknown as { ArtificerTheme?: { toggle?: () => void } }).ArtificerTheme?.toggle?.();
  }, []);
  return { theme, toggle };
}

// ─── AppShell ────────────────────────────────────────────────────────────

export function AppShell({
  rail,
  gap,
  contained = false,
  className,
  style,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  /** Rail column width — sets --shell-rail (default 240px). */
  rail?: string;
  /** Rail↔content column gap — sets --shell-gap (default 0). */
  gap?: string;
  /** Drop the 100dvh floor when nested inside an outer .container (#532). */
  contained?: boolean;
}) {
  const vars: Record<string, string> = {};
  if (rail) vars['--shell-rail'] = rail;
  if (gap) vars['--shell-gap'] = gap;
  return (
    <div
      {...rest}
      style={{ ...(vars as React.CSSProperties), ...style }}
      className={cx('app-shell', contained && 'app-shell--contained', className)}
    />
  );
}

export function AppShellContent({
  as: As = 'main',
  flush = false,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  as?: React.ElementType;
  /** Zero the bleed-grid inline gutter when an outer .container supplies it (#532). */
  flush?: boolean;
}) {
  return <As {...rest} className={cx('app-shell__content', flush && 'app-shell__content--flush', className)} />;
}

// ─── Appbar ──────────────────────────────────────────────────────────────

export function Appbar({
  brand,
  brandHref = '/',
  brandWhimsy = false,
  contained = false,
  sticky = true,
  search,
  actions,
  menu,
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  /** Brand text/node — rendered inside the canonical `.appbar__brand > .wordmark` composition. */
  brand: React.ReactNode;
  brandHref?: string;
  /** Adds `.whimsy` to the wordmark (the brand is the sanctioned whimsy home in the bar). */
  brandWhimsy?: boolean;
  /** `.appbar--contained` — zero inline padding when the bar sits inside a padded container. */
  contained?: boolean;
  /** false → `.appbar--static` (opts out of sticky positioning). */
  sticky?: boolean;
  search?: React.ReactNode;
  actions?: React.ReactNode;
  /** Hamburger — appears below --bp-tablet via the `.appbar__menu-btn` rule. */
  menu?: { controls: string; open: boolean; onClick: () => void; label?: string };
} ) {
  return (
    <header
      {...rest}
      className={cx('appbar', contained && 'appbar--contained', !sticky && 'appbar--static', className)}
    >
      {menu && (
        <button
          type="button"
          className="btn btn--ghost btn--icon btn--icon-prominent appbar__menu-btn"
          aria-controls={menu.controls}
          aria-expanded={menu.open}
          aria-label={menu.label ?? (menu.open ? 'Close navigation' : 'Open navigation')}
          onClick={menu.onClick}
        >
          <i data-icon="menu" aria-hidden="true" />
        </button>
      )}
      <a className="appbar__brand" href={safeHref(brandHref) ?? '/'}>
        <span className={cx('wordmark', brandWhimsy && 'whimsy')}>{brand}</span>
      </a>
      {search && <div className="appbar__search">{search}</div>}
      <span className="appbar__spacer" />
      {actions && <div className="appbar__actions">{actions}</div>}
      {children}
    </header>
  );
}

// ─── NavDrawer ───────────────────────────────────────────────────────────
//
// Off-canvas drawer + scrim. The `[data-nav-open]` CSS hook lives on a
// display:contents wrapper OWNED by the component, so consumers don't manage
// an ancestor attribute. Closed → `inert` (set via attribute for React 18
// compat); open → focus-trapped via artificer-focus.js, Esc and scrim-click
// close.

export function NavDrawer({
  open,
  onClose,
  id,
  label = 'Navigation',
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** Matches the Appbar menu's aria-controls. */
  id: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLElement>(null);

  // Attribute toggle in a LAYOUT effect — synchronous before paint, so a
  // closed drawer is never focusable-while-aria-hidden for a visible frame.
  // The declarative prop can't serve both React majors: 18 renders only the
  // string form (`inert=""`) and warns on booleans; 19 types it boolean and
  // DROPS the falsy string. CSR contract: pre-hydration SSR markup carries
  // aria-hidden only (both current consumers are CSR SPAs).
  React.useLayoutEffect(() => {
    ref.current?.toggleAttribute('inert', !open);
  }, [open]);

  React.useEffect(() => {
    if (!open || !ref.current || !window.ArtificerFocus) return;
    const trap = window.ArtificerFocus.trap(ref.current, { onEscape: onClose });
    return () => trap.release();
  }, [open, onClose]);

  return (
    <div style={{ display: 'contents' }} {...(open ? { 'data-nav-open': '' } : {})}>
      <div className="nav-scrim" onClick={onClose} />
      <aside
        ref={ref}
        id={id}
        className={cx('nav-drawer', className)}
        aria-label={label}
        aria-hidden={!open}
      >
        {children}
      </aside>
    </div>
  );
}

// ─── SideNav ─────────────────────────────────────────────────────────────

export interface SideNavItem {
  key: string;
  label: React.ReactNode;
  /** Rendered as <a href> when present, else a <button> (SPA state switch). */
  href?: string;
  onSelect?: () => void;
  active?: boolean;
  /** Lucide-canonical icon name, rendered as `<i data-icon>`. */
  icon?: string;
  count?: React.ReactNode;
}

export interface SideNavGroup {
  key: string;
  label: React.ReactNode;
  items: SideNavItem[];
}

function SideNavRow({ item }: { item: SideNavItem }) {
  const inner = (
    <>
      {item.icon && <i data-icon={item.icon} aria-hidden="true" />}
      <span className="label">{item.label}</span>
      {item.count != null && <span className="count">{item.count}</span>}
    </>
  );
  const current = item.active ? ({ 'aria-current': 'page' } as const) : {};
  // safeHref: a scheme-bearing href must be http/https/mailto/tel — a
  // javascript: URL from a dynamic nav source would execute on click.
  const href = safeHref(item.href);
  return href ? (
    <a href={href} {...current} onClick={item.onSelect}>
      {inner}
    </a>
  ) : (
    <button type="button" {...current} onClick={item.onSelect}>
      {inner}
    </button>
  );
}

const TABLET_QUERY = '(max-width: 800px)'; // literal mirror of --bp-tablet (CSS @media can't read tokens)

function currentViewport(): Viewport {
  return typeof window !== 'undefined' && window.matchMedia(TABLET_QUERY).matches ? 'mobile' : 'desktop';
}

function groupIsActive(group: SideNavGroup): boolean {
  return group.items.some((i) => i.active);
}

/**
 * The section spine. Flat groups by default; `sections` renders each group as
 * a collapsible `<details class="sidenav__section">` driven by the pure
 * open-state machine (desktop open, mobile collapsed-except-active,
 * force-open on navigation change, user toggles sticky, viewport changes
 * re-derive untouched sections only).
 */
export function SideNav({
  groups,
  sections = false,
  sticky = false,
  footer,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  groups: SideNavGroup[];
  sections?: boolean;
  /** `.sidenav--sticky` — the pinned rail (set --sidenav-sticky-top to clear sticky chrome). */
  sticky?: boolean;
  /** Bottom-anchored row (SideNavFooter) — the theme toggle's drawer seat. */
  footer?: React.ReactNode;
}) {
  // SSR-agnostic initial state: always the 'desktop' shape (every section
  // open), matching what a server render would have produced — a viewport
  // read here would hydration-mismatch on a mobile client (<details open>
  // disagreement). The mount effect below corrects to the real viewport.
  const [openMap, setOpenMap] = React.useState<Record<string, SectionOpenState>>(() =>
    Object.fromEntries(
      groups.map((g) => [g.key, { open: defaultSectionOpen('desktop', groupIsActive(g)), touched: false }]),
    ),
  );

  // Track per-group active state so a navigation that ACTIVATES a section
  // force-opens it (false→true edge only — a deliberate collapse of the
  // already-active section is never fought).
  const prevActive = React.useRef<Record<string, boolean>>({});
  React.useEffect(() => {
    if (!sections) return;
    setOpenMap((m) => {
      let next = m;
      for (const g of groups) {
        const active = groupIsActive(g);
        const was = prevActive.current[g.key] ?? false;
        prevActive.current[g.key] = active;
        const state = m[g.key] ?? { open: defaultSectionOpen(currentViewport(), active), touched: false };
        if (active && !was) {
          if (next === m) next = { ...m };
          next[g.key] = onNavigationActivates(state);
        } else if (!(g.key in m)) {
          if (next === m) next = { ...m };
          next[g.key] = state;
        }
      }
      return next;
    });
  }, [sections, groups]);

  // Viewport crossings re-derive defaults for untouched sections — and the
  // same correction runs ONCE at mount, because the initial state above is
  // deliberately the SSR-safe desktop shape rather than a viewport read.
  React.useEffect(() => {
    if (!sections || typeof window === 'undefined') return;
    const mq = window.matchMedia(TABLET_QUERY);
    const applyViewport = () => {
      const vp: Viewport = mq.matches ? 'mobile' : 'desktop';
      setOpenMap((m) =>
        Object.fromEntries(
          groups.map((g) => {
            const state = m[g.key] ?? { open: defaultSectionOpen(vp, groupIsActive(g)), touched: false };
            return [g.key, onViewportChange(state, vp, groupIsActive(g))];
          }),
        ),
      );
    };
    applyViewport();
    mq.addEventListener('change', applyViewport);
    return () => mq.removeEventListener('change', applyViewport);
  }, [sections, groups]);

  return (
    <nav {...rest} className={cx('sidenav', sticky && 'sidenav--sticky', className)}>
      {groups.map((g) =>
        sections ? (
          <details
            key={g.key}
            className="sidenav__section"
            open={openMap[g.key]?.open ?? true}
            onToggle={(e: React.SyntheticEvent<HTMLDetailsElement>) => {
              const nextOpen = e.currentTarget.open;
              setOpenMap((m) => {
                const state = m[g.key];
                if (state && state.open === nextOpen) return m; // programmatic echo, not a user toggle
                return { ...m, [g.key]: onUserToggle(nextOpen) };
              });
            }}
          >
            <summary>{g.label}</summary>
            {g.items.map((item) => (
              <SideNavRow key={item.key} item={item} />
            ))}
          </details>
        ) : (
          <React.Fragment key={g.key}>
            <div className="sidenav__group">{g.label}</div>
            {g.items.map((item) => (
              <SideNavRow key={item.key} item={item} />
            ))}
          </React.Fragment>
        ),
      )}
      {footer}
    </nav>
  );
}

/** Last row of the side menu, home of the theme switch. The switch names its own
 *  modes, so there is no label unless you pass one. */
export function SideNavFooter({
  label,
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { label?: React.ReactNode }) {
  return (
    <div {...rest} className={cx('sidenav__footer', className)}>
      {label != null && <span>{label}</span>}
      {children ?? <ThemeSwitch />}
    </div>
  );
}
