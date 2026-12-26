import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIRROR, EXCLUDED, syncMirror, syncLandingPage, parseChangelogReleases, renderReleasesHtml, syncBootstrap, bootstrapProblem, insertBootstrap } from './build-livespec.mjs';

// Test Plan for scripts/build-livespec.mjs
// Mirrors src/ -> live-spec/ for byte-identical assets; --check mode for CI (#78).
//   [x] MIRROR and EXCLUDED are disjoint (a file is either mirrored or parked, never both)
//   [x] MIRROR is non-empty and alphabetized (stable diffs, no dupes)
//   [x] editorial.css is now IN the mirror set (#109 reconciled)
//   [x] reconciled files (tokens.json, v0.10.2-v0.12.0 wave) and new shared assets
//       (artificer-tabs.js, v0.11.0) are IN the mirror set
//   [x] a release with a Highlights section shows only those items
//   [x] every live-spec page carries the pre-paint theme bootstrap (#534)
//   [x] a missing, commented-out, edited, or late bootstrap is reported
//   [x] syncMirror({check:true}) reports zero drift against the committed tree (live parity)

test('MIRROR and EXCLUDED are disjoint', () => {
  const overlap = MIRROR.filter((f) => EXCLUDED.includes(f));
  assert.deepEqual(overlap, [], `a file cannot be both mirrored and excluded: ${overlap}`);
});

test('MIRROR is non-empty, unique, and alphabetized', () => {
  assert.ok(MIRROR.length > 0);
  assert.equal(new Set(MIRROR).size, MIRROR.length, 'no duplicate entries');
  assert.deepEqual(MIRROR, [...MIRROR].sort(), 'keep MIRROR alphabetized');
});

test('editorial.css is now mirror-protected (#109 reconciled)', () => {
  // #109 reconciled artificer-editorial.css from src/ — it graduates to MIRROR.
  assert.ok(MIRROR.includes('artificer-editorial.css'));
  assert.ok(!EXCLUDED.includes('artificer-editorial.css'));
});

test('reconciled and new shared assets are mirror-protected', () => {
  // tokens.json was reconciled by the v0.10.2–v0.12.0 merge wave (both sides
  // resynced it; the merge kept them byte-identical) — it graduates to MIRROR.
  assert.ok(MIRROR.includes('tokens.json'));
  // artificer-tabs.js shipped in v0.11.0 (#92), after the MIRROR list was authored.
  assert.ok(MIRROR.includes('artificer-tabs.js'));
  // the option-navigation + tree behavior modules shipped in the v0.15.x
  // hardening wave (#173/#174/#176 follow-up, the #92 precedent).
  assert.ok(MIRROR.includes('artificer-options.js'));
  assert.ok(MIRROR.includes('artificer-tree.js'));
  // Sploot, the brand critter module (#524).
  assert.ok(MIRROR.includes('artificer-sploot.js'));
});

test('syncMirror(--check) finds zero drift in the committed tree', () => {
  // The locked set must be byte-identical at rest; this is the same invariant
  // CI enforces via `npm run check:livespec`.
  assert.deepEqual(syncMirror({ check: true }), []);
});

test('parseChangelogReleases parses versions after cutoff and skips workshop-only bullets', () => {
  const md = [
    '# Changelog',
    '## v0.30.0 — New stuff & `code`',
    '- **feat(css): added `.widget`.** Details.',
    '- **docs: character study (workshop only).** Internal.',
    '## v0.28.0 — Cutoff release',
    '- **feat: old.**',
  ].join('\n');
  const parsed = parseChangelogReleases(md, { after: '0.28.0' });
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].version, '0.30.0');
  assert.deepEqual(parsed[0].summaries, ['added `.widget`']);
  const html = renderReleasesHtml(parsed);
  assert.match(html, /v0\.30\.0/);
  assert.match(html, /New stuff &amp; <code>code<\/code>/);
  assert.doesNotMatch(html, /character study/);
});

test('parseChangelogReleases shows only the Highlights of a release that has them', () => {
  const md = [
    '## v2.0.0 — Big one',
    '### Highlights',
    '',
    '- **a new look.**',
    '',
    '### Everything',
    '',
    '- **feat(css): maintainer detail.**',
    '## v1.0.0 — Small one',
    '- **feat: plain bullet.**',
    '### Highlights',
    '- **last section, no heading after it.**',
  ].join('\n');
  const [big, small] = parseChangelogReleases(md, { after: '0.28.0' });
  assert.deepEqual(big.summaries, ['a new look']);
  assert.deepEqual(small.summaries, ['last section, no heading after it']);
});

test('syncLandingPage(--check) finds zero drift in the committed tree', () => {
  assert.equal(syncLandingPage({ check: true }), false);
});

const SNIPPET = `<script>
  (function () {
    var saved = localStorage.getItem('artificer.theme'); /* note */
  })();
</script>`;
const page = (head) => `<!doctype html>\n<html><head>\n<meta charset="utf-8" />\n${head}\n</head><body></body></html>`;
const CSS = '<link rel="stylesheet" href="artificer.css" />';

test('every live-spec page carries the pre-paint theme bootstrap (#534)', () => {
  assert.deepEqual(syncBootstrap({ check: true }), []);
});

test('bootstrapProblem accepts a re-indented copy and names each way to be wrong', () => {
  assert.equal(bootstrapProblem(page(SNIPPET.replace(/\n/g, '\n    ') + CSS), SNIPPET), null);
  assert.match(bootstrapProblem(page(CSS), SNIPPET), /^no pre-paint/);
  assert.match(bootstrapProblem(page(`<!-- ${SNIPPET} -->${CSS}`), SNIPPET), /^no pre-paint/);
  assert.match(bootstrapProblem(page(SNIPPET.replace('var', 'let') + CSS), SNIPPET), /differs/);
  assert.match(bootstrapProblem(page(CSS + SNIPPET), SNIPPET), /before every stylesheet/);
  assert.match(bootstrapProblem(page('<script src="x.js"></script>' + SNIPPET), SNIPPET), /before every stylesheet/);
});

test('a bootstrap written another way is recognized, never duplicated', () => {
  const ok = (html) => assert.equal(bootstrapProblem(html, SNIPPET), null);
  ok(page(SNIPPET.replace("*/", "*/ // why") + CSS));
  ok(page(`<!-- before </head> -->${SNIPPET}${CSS}`));
  ok(page(SNIPPET + CSS).replace('</head>', ''));
  // Reported as different, not missing: the build only fills in a missing one.
  assert.match(bootstrapProblem(page(SNIPPET.replace('<script>', '<script data-x>') + CSS), SNIPPET), /differs/);
  assert.match(bootstrapProblem(page(SNIPPET.replaceAll("'", '"') + CSS), SNIPPET), /differs/);
});

test('bootstrapProblem ignores a theme read in <body>, which runs after first paint', () => {
  const late = page(CSS).replace('<body>', `<body>${SNIPPET}`);
  assert.match(bootstrapProblem(late, SNIPPET), /^no pre-paint/);
});

test('insertBootstrap puts the snippet between charset and the first stylesheet', () => {
  const fixed = insertBootstrap(page(CSS), SNIPPET);
  assert.equal(bootstrapProblem(fixed, SNIPPET), null);
  assert.ok(fixed.indexOf('charset') < fixed.indexOf('<script>'));
});
