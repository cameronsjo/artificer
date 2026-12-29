#!/usr/bin/env node
// live-spec mirror + landing-page sync (#78).
//
// 1. `src/` -> `live-spec/` verbatim asset mirror (`MIRROR`).
// 2. `live-spec/index.html` auto-synced regions:
//      - `auto:primitives-stat`  : primitive count from src/primitives.json + version from package.json
//      - `auto:releases`         : recent `## vX.Y.Z — ...` entries from CHANGELOG.md (after v0.28.0)
//      - `auto:current-version`  : current version + primitive count in "How it was made"
// 3. Pre-paint theme bootstrap on every live-spec page (#534), copied from
//    src/theme-bootstrap.html so a pinned theme never flashes the default.
//
// Usage:
//   node scripts/build-livespec.mjs           sync mirror + landing page
//   node scripts/build-livespec.mjs --check   verify only; exit 1 on any drift (CI)

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);

// Copied verbatim src/ -> live-spec/. Keep alphabetized.
export const MIRROR = [
  'artificer-copy.js',
  'artificer-editorial.css',
  'artificer-focus.js',
  'artificer-icons.js',
  'artificer-log.js',
  'artificer-motion.js',
  'artificer-options.js',
  'artificer-reading.js',
  'artificer-sploot.js',
  'artificer-tabs.js',
  'artificer-texture.css',
  'artificer-theme.js',
  'artificer-tree.js',
  'artificer-whimsy.css',
  'artificer-whimsy.js',
  'artificer.css',
  'print.css',
  'tokens.json',
];

// All 9 originally-shared files are now reconciled and mirrored (#109).
export const EXCLUDED = [];

// Releases after this hand-authored milestone in live-spec/index.html are
// auto-generated from CHANGELOG.md (capped to keep the landing page scannable).
export const AUTO_RELEASES_AFTER = '0.28.0';
export const MAX_AUTO_RELEASES = 6;

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function inlineMdToHtml(str) {
  // Escape HTML first, then convert inline `code` spans.
  return escapeHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function compareSemver(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

// Parse `## vX.Y.Z — Title` sections from CHANGELOG.md into structured objects.
export function parseChangelogReleases(markdown, { after = AUTO_RELEASES_AFTER, limit = MAX_AUTO_RELEASES } = {}) {
  const releases = [];
  const sections = markdown.split(/^##\s+/m).slice(1);
  for (const section of sections) {
    const firstNewline = section.indexOf('\n');
    const heading = (firstNewline === -1 ? section : section.slice(0, firstNewline)).trim();
    const m = heading.match(/^v(\d+\.\d+\.\d+)\s+[—–-]\s+(.+)$/);
    if (!m) continue;
    const [, version, title] = m;
    if (after && compareSemver(version, after) <= 0) break;

    const full = firstNewline === -1 ? '' : section.slice(firstNewline + 1);
    // A long release opens with `### Highlights`. The page then shows only those
    // items, because it is public and the rest are maintainer notes.
    const highlights = full.match(/^### Highlights\n([\s\S]*?)(?=^### |(?![\s\S]))/m);
    const body = highlights ? highlights[1] : full;
    const summaries = [];
    // Extract top-level `- **lead.**` items, skipping workshop-only notes.
    for (const line of body.split('\n')) {
      const bm = line.match(/^- \*\*([^*]+)\*\*\s*(.*)$/);
      if (!bm) continue;
      const lead = bm[1].trim();
      const rest = bm[2].trim();
      if (/workshop[- ]only/i.test(lead) || /workshop[- ]only/i.test(rest)) continue;
      // Strip conventional-commit prefix (`fix(css,tailwind): `) for reader prose.
      const cleanLead = lead.replace(/^[a-z]+(?:\([^)]+\))?:\s*/i, '').replace(/\.$/, '');
      summaries.push(cleanLead);
    }
    releases.push({ version, title: title.trim(), summaries });
    if (releases.length >= limit) break;
  }
  return releases;
}

export function renderReleasesHtml(releases) {
  return releases
    .map((rel, idx) => {
      const phase = idx === 0 ? 'Latest release' : 'Release';
      const bodyText =
        rel.summaries.length > 0
          ? rel.summaries.map((s, i) => (i === 0 ? s[0].toUpperCase() + s.slice(1) : s)).join('; ') + '.'
          : rel.title + '.';
      return [
        '      <li class="ad-tl">',
        '        <div class="ad-tl__head">',
        `          <span class="ad-tl__ver">v${escapeHtml(rel.version)}</span>`,
        `          <span class="ad-tl__phase">${phase}</span>`,
        '        </div>',
        `        <h3 class="ad-tl__title">${inlineMdToHtml(rel.title)}</h3>`,
        `        <p class="ad-tl__body">${inlineMdToHtml(bodyText)}</p>`,
        '      </li>',
      ].join('\n');
    })
    .join('\n');
}

function replaceBlock(html, name, replacement) {
  const re = new RegExp(`(<!-- auto:${name}:start -->)[\\s\\S]*?(<!-- auto:${name}:end -->)`);
  if (!re.test(html)) throw new Error(`Missing <!-- auto:${name}:start/end --> marker in live-spec/index.html`);
  return html.replace(re, `$1${replacement}$2`);
}

// Syncs live-spec/index.html's version, primitive count, and recent CHANGELOG
// releases. Returns true if drift was found (and fixed when check=false).
export function syncLandingPage({ check } = {}) {
  const indexUrl = new URL('live-spec/index.html', ROOT);
  const pkg = JSON.parse(readFileSync(new URL('package.json', ROOT), 'utf8'));
  const primitives = JSON.parse(readFileSync(new URL('src/primitives.json', ROOT), 'utf8'));
  const changelog = readFileSync(new URL('CHANGELOG.md', ROOT), 'utf8');

  const version = pkg.version;
  const primitiveCount = Object.keys(primitives.primitives || {}).length;
  const releases = parseChangelogReleases(changelog);

  const before = readFileSync(indexUrl, 'utf8');
  let after = before;

  after = replaceBlock(
    after,
    'primitives-stat',
    `\n          <div class="stat__value">${primitiveCount}</div>\n          <div class="stat__delta">v${escapeHtml(version)} ledger</div>\n          `,
  );

  // Public export ships a stub CHANGELOG without `## vX.Y.Z — Title` sections;
  // only rewrite the releases block when structured changelog entries exist.
  if (releases.length > 0) {
    after = replaceBlock(after, 'releases', `\n${renderReleasesHtml(releases)}\n      `);
  }

  after = replaceBlock(
    after,
    'current-version',
    `<b class="anchor">v${escapeHtml(version)}</b>: ${primitiveCount} primitives`,
  );

  const drifted = after !== before;
  if (drifted && !check) writeFileSync(indexUrl, after);
  return drifted;
}

// ── pre-paint theme bootstrap (#534) ─────────────────────────────────────────

// Pages that do not take the bootstrap. Each entry carries its reason.
export const BOOTSTRAP_EXEMPT = {
  'obsidian-comparison.html': 'standalone mock: links no artificer.css and never reads data-theme',
};

// quickstart-demo.html shows the QUICKSTART.md boilerplate running, so it is
// held to that file's snippet instead of the canonical one.
const BOOTSTRAP_SOURCE = { 'quickstart-demo.html': 'QUICKSTART.md' };

const BOOTSTRAP_NOTE = '<!-- Pre-paint theme bootstrap, verbatim from src/theme-bootstrap.html. -->';

// The first inline <script> that reads the theme key, or null.
function bootstrapScript(html) {
  for (const m of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
    if (/getItem\(\s*(['"])artificer\.theme\1\s*\)/.test(m[0])) return { text: m[0], index: m.index };
  }
  return null;
}

// Indentation and comments may differ between copies; the code may not.
const codeOnly = (script) => script.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').replace(/\s+/g, ' ').trim();

// Why `html` fails to set its theme before first paint, or null when it does.
// `source` is any text holding the snippet the page must carry.
export function bootstrapProblem(html, source) {
  const head = html.replace(/<!--[\s\S]*?-->/g, '').split(/<\/head>|<body\b/i)[0];
  const found = bootstrapScript(head);
  if (!found) return 'no pre-paint theme bootstrap in <head>';
  if (codeOnly(found.text) !== codeOnly(bootstrapScript(source).text)) return 'theme bootstrap differs from its source';
  if (/<(?:link\b[^>]*\bstylesheet|style\b|script\b)/i.test(head.slice(0, found.index))) {
    return 'theme bootstrap must come before every stylesheet and script';
  }
  return null;
}

// Insert the snippet after <meta charset>, which has to stay near the top of
// the file, and before anything that paints. Returns `html` unchanged when
// there is no charset tag to anchor on; the check then reports the page.
export function insertBootstrap(html, source) {
  const { text } = bootstrapScript(source);
  return html.replace(/<meta charset="utf-8"\s*\/?>[ \t]*\n?/i, (tag) => `${tag.trimEnd()}\n${BOOTSTRAP_NOTE}\n${text}\n`);
}

// Returns `page: problem` for every page still wrong. In write mode a page
// with no bootstrap gets one; a misplaced or edited copy is left for a person.
export function syncBootstrap({ check } = {}) {
  const read = (rel) => readFileSync(new URL(rel, ROOT), 'utf8');
  const problems = [];
  const pages = readdirSync(new URL('live-spec/', ROOT)).filter((f) => f.endsWith('.html')).sort();
  for (const page of pages) {
    if (page in BOOTSTRAP_EXEMPT) continue;
    const source = read(BOOTSTRAP_SOURCE[page] ?? 'src/theme-bootstrap.html');
    let html = read(`live-spec/${page}`);
    let problem = bootstrapProblem(html, source);
    if (problem?.startsWith('no ') && !check) {
      html = insertBootstrap(html, source);
      problem = bootstrapProblem(html, source);
      if (!problem) writeFileSync(new URL(`live-spec/${page}`, ROOT), html);
    }
    if (problem) problems.push(`${page}: ${problem}`);
  }
  return problems;
}

// Returns the names whose live-spec copy differs from src. In write mode
// (check=false) it also overwrites the live-spec copy from src.
export function syncMirror({ check } = {}) {
  const drift = [];
  for (const name of MIRROR) {
    const src = readFileSync(new URL(`src/${name}`, ROOT), 'utf8');
    let dst = null;
    try {
      dst = readFileSync(new URL(`live-spec/${name}`, ROOT), 'utf8');
    } catch {
      dst = null; // missing live-spec copy counts as drift
    }
    if (dst !== src) {
      drift.push(name);
      if (!check) writeFileSync(new URL(`live-spec/${name}`, ROOT), src);
    }
  }
  return drift;
}

function run({ check }) {
  const drift = syncMirror({ check });
  const landingDrift = syncLandingPage({ check });
  const bootstrap = syncBootstrap({ check });

  if (check) {
    if (drift.length === 0 && !landingDrift && bootstrap.length === 0) {
      console.log(`✓ live-spec mirror (${MIRROR.length} files) + index.html releases/stats + theme bootstrap in sync`);
      return 0;
    }
    console.error('✖ live-spec out of sync — run `npm run build:livespec`:');
    for (const f of drift) console.error(`    drift: live-spec/${f} ≠ src/${f}`);
    if (landingDrift) console.error('    drift: live-spec/index.html ≠ package.json / primitives.json / CHANGELOG.md');
    for (const p of bootstrap) console.error(`    bootstrap: live-spec/${p}`);
    if (bootstrap.length) console.error('    (the build adds a missing bootstrap; fix an edited or late one by hand)');
    return 1;
  }

  if (drift.length) {
    console.log(`✓ synced ${drift.length} file(s) src/ -> live-spec/:`);
    for (const f of drift) console.log(`    ${f}`);
  } else {
    console.log(`✓ live-spec mirror: already in sync (${MIRROR.length} files)`);
  }
  console.log(landingDrift ? '✓ synced live-spec/index.html (version, primitives count, CHANGELOG releases)' : '✓ live-spec/index.html: already in sync');
  if (EXCLUDED.length) console.log(`  excluded (pending reconciliation): ${EXCLUDED.join(', ')}`);
  if (bootstrap.length) {
    console.error('✖ theme bootstrap needs a manual fix:');
    for (const p of bootstrap) console.error(`    live-spec/${p}`);
    return 1;
  }
  console.log('✓ theme bootstrap: on every live-spec page');
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(run({ check: process.argv.includes('--check') }));
}
