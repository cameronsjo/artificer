#!/usr/bin/env node
// artificer — the design-system CLI shipped inside @cameronsjo/artificer.
//
// One bin, subcommand router (adherence kit #219). See HELP for the commands;
// `doctor` slots in later behind the same COMMANDS map. Plain Node builtins (plus
// the `npm` on PATH for `vendor --check`) — zero dependencies, so `npx @cameronsjo/artificer …` stays
// install-light.
//
// `vendor` copies the package's runtime (CSS/JS + tokens.json +
// primitives.json, the #199 mint ledger) and — opt-in — the fonts, into a
// consumer's repo, and stamps a provenance.json sidecar so a vendored copy can
// answer "where did this come from, is it current?" from the dest folder alone.
//
// `lint` runs Hard rule #1 (raw values that have a token) over the consumer's
// own CSS, version-locked to their vendored tokens.json. Engine: ./lint-core.mjs.
//
// `inline` prints the token block for a page that can load no files (#541).
// Engine: ./token-block.mjs.

import {
  existsSync,
  statSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  realpathSync,
} from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { lintText, report, buildTokenMaps, FONT_SCALE_EXEMPT } from './lint-core.mjs';
import { buildTokenBlock } from './token-block.mjs';

const BIN_DIR = dirname(fileURLToPath(import.meta.url));

// Distinct non-zero codes so a caller (or CI) can branch on the failure kind.
export const EXIT = {
  OK: 0,
  USAGE: 1, // bad/unknown command or flag; --help is a clean 0
  SRC_MISSING: 3, // the package's src/ dir is not where it should be
  NO_MATCH: 4, // the runtime glob matched nothing (never vendor an empty tree)
  DEST_ESCAPE: 5, // --dest (or a symlink inside it) resolved outside the cwd
  DEST_UNWRITABLE: 6, // could not write the dest tree
  DRIFT_STRICT: 7, // --strict + a vendored file drifted from its stamp
  COLLISION_STRICT: 8, // --strict + a pre-existing untracked file would be clobbered
  LINT_VIOLATIONS: 2, // `lint` found raw-value violations (the engine's contract)
  LINT_NO_FILES: 9, // `lint` glob matched no CSS files (never a silent green)
  NO_PROVENANCE: 10, // `vendor --check` found no usable provenance.json in the dest
};

// The runtime globs. Class-closure invariant (#205): a future
// `src/artificer-<new>.css|js` rides automatically — never a hand-list.
// `print.css` is a named exception: a documented runtime stylesheet (Path-A
// consumers link it as media="print") that predates the `artificer*` naming
// convention. It is one enumerated file, not hand-list creep. `primitives.json`
// is the second named entry (#199 Phase 4): the mint ledger the upgrade skill
// consumes — enumerated like tokens.json because the globs can't match it.
// `--fonts` additionally pulls the woff/woff2 assets by discovery, preserving
// their path under src/ so the CSS's relative `@font-face` URLs still resolve.
const RUNTIME_GLOBS = ['artificer*.css', 'artificer*.js', 'tokens.json', 'primitives.json', 'print.css'];
const FONT_GLOBS = ['**/*.woff', '**/*.woff2'];

// The interim cheatsheet ride-along (#78) is RETIRED (#199 PR-5): the
// primitives.json ledger is the machine-readable successor and the upgrade
// skill consumes it directly. reference/SKILL.md still ships in the npm
// package for humans. A previously vendored ARTIFICER-CHEATSHEET.md is left
// in place (vendor never deletes) — consumers may delete it freely.

const PROVENANCE = 'provenance.json';
const DEFAULT_DEST = 'public/artificer';

// ── glob ──────────────────────────────────────────────────────────────────
// A tiny POSIX-style matcher — enough for the fixed pattern set above, so the
// kit adds no glob dependency. `*` spans one segment, `**` spans any depth,
// `{a,b}` alternates, `?` one non-slash char.
const escapeRe = (s) => s.replace(/[.+^${}()|[\]\\]/g, '\\$&');

export function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        re += '.*';
        i++;
        if (glob[i + 1] === '/') i++; // `**/` also matches zero leading dirs
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else if (c === '{') {
      const close = glob.indexOf('}', i);
      if (close < 0) {
        // Unbalanced brace — treat the `{` as a literal rather than mis-slicing
        // (and re-entering the loop from a negative index).
        re += '\\{';
      } else {
        const alts = glob.slice(i + 1, close).split(',').map(escapeRe);
        re += `(?:${alts.join('|')})`;
        i = close;
      }
    } else {
      re += escapeRe(c);
    }
  }
  return new RegExp(`^${re}$`);
}

export function matchGlobs(files, patterns) {
  const res = patterns.map(globToRegExp);
  return files.filter((f) => res.some((r) => r.test(f)));
}

// Every file under `root`, as POSIX-relative paths. Uses lstat and skips
// symlinks — a symlinked dir could cycle (stack overflow) or point the walk
// outside the package root.
export function walkRelFiles(root) {
  const out = [];
  const rec = (dir, prefix) => {
    for (const name of readdirSync(dir)) {
      const abs = join(dir, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      const st = lstatSync(abs);
      if (st.isSymbolicLink()) continue;
      if (st.isDirectory()) rec(abs, rel);
      else out.push(rel);
    }
  };
  rec(root, '');
  return out;
}

// Dirs never worth descending when expanding a consumer's lint/scan glob (#584).
const LINT_SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '_site', 'out']);

// Walk `root`, emitting paths POSIX-relative to `relBase`, skipping heavy/hidden
// dirs, build outputs, vendored Artificer dirs (containing provenance.json),
// and symlinks — so a consumer `lint "**/*.css"` never descends node_modules,
// build output, or upstream vendored Artificer files (#584).
function walkForLint(root, relBase) {
  const out = [];
  const rec = (dir) => {
    if (dir !== root && (existsSync(join(dir, PROVENANCE)) || (dir.endsWith(`${sep}artificer`) && existsSync(join(dir, 'artificer.css'))))) return;
    let names;
    try {
      names = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of names) {
      if (LINT_SKIP_DIRS.has(name) || name.startsWith('.')) continue;
      const abs = join(dir, name);
      let st;
      try {
        st = lstatSync(abs);
      } catch {
        continue;
      }
      if (st.isSymbolicLink()) continue;
      if (st.isDirectory()) rec(abs);
      else out.push(relative(relBase, abs).split(sep).join('/'));
    }
  };
  rec(root);
  return out;
}

// Normalize a consumer glob and locate the static dir the walk starts from.
// A single leading `./` is stripped (idiomatic CI globs write it, but walk
// paths never carry it, so the regex would otherwise match nothing). `meta` is
// the index of the first wildcard, or -1 for a literal path.
export function globStaticBase(cwd, rawGlob) {
  const glob = rawGlob.startsWith('./') ? rawGlob.slice(2) : rawGlob;
  const meta = glob.search(/[*?{]/);
  const staticPart = meta === -1 ? glob : glob.slice(0, meta);
  const baseRel = staticPart.includes('/') ? staticPart.slice(0, staticPart.lastIndexOf('/')) : '';
  return { glob, meta, baseAbs: resolve(cwd, baseRel) };
}

// Expand consumer globs (relative to cwd) into a sorted, de-duped file list.
// A literal path (no wildcard) is an O(1) existence check; a wildcard glob
// bounds the walk to its static prefix. `**` crosses directories, `{a,b}`
// alternates (both via globToRegExp).
export function listFilesForGlobs(cwd, globs) {
  const seen = new Set();
  for (const raw of globs) {
    const { glob, meta, baseAbs } = globStaticBase(cwd, raw);
    if (meta === -1) {
      const abs = resolve(cwd, glob);
      if (existsSync(abs) && statSync(abs).isFile()) seen.add(relative(cwd, abs).split(sep).join('/'));
      continue;
    }
    if (!existsSync(baseAbs)) continue;
    const re = globToRegExp(glob);
    if (statSync(baseAbs).isFile()) {
      const rel = relative(cwd, baseAbs).split(sep).join('/');
      if (re.test(rel)) seen.add(rel);
      continue;
    }
    for (const rel of walkForLint(baseAbs, cwd)) {
      if (re.test(rel)) seen.add(rel);
    }
  }
  return [...seen].sort();
}

// ── dest containment (symlink-aware) ─────────────────────────────────────────
const within = (child, parent) => child === parent || child.startsWith(parent + sep);

// The deepest ancestor of `p` that exists on disk (p itself if it exists).
export function deepestExistingAncestor(p) {
  let cur = p;
  while (!existsSync(cur)) {
    const parent = dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return cur;
}

// The first symlinked path component of `fileAbs` at or below `baseAbs`, or
// null. `resolve` is lexical — it does not deref symlinks — so a shipped
// symlink (dir OR file) inside the dest could redirect a write outside the
// repo. This catches it before any mkdir/write follows it.
export function firstSymlinkComponent(baseAbs, fileAbs) {
  const parts = relative(baseAbs, fileAbs).split(sep).filter(Boolean);
  let cur = baseAbs;
  for (const part of parts) {
    cur = join(cur, part);
    let st;
    try {
      st = lstatSync(cur);
    } catch {
      st = null; // does not exist yet — nothing to follow
    }
    if (st && st.isSymbolicLink()) return cur;
  }
  return null;
}

// ── provenance ──────────────────────────────────────────────────────────────
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// Walk up from the bin's own location to the package root — npx-cache-safe,
// because it never consults the consumer's cwd or node_modules.
export function resolvePackageRoot(startDir) {
  let dir = startDir;
  for (;;) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) {
      throw new Error(`artificer: no package.json found upward from ${startDir}`);
    }
    dir = parent;
  }
}

// Prefer the readable `node_modules/@scope/pkg/package.json` tail when the
// package resolved from an install tree; otherwise a cwd-relative path.
export function computeResolvedFrom(pkgJsonAbs, cwd) {
  const marker = `${sep}node_modules${sep}`;
  const idx = pkgJsonAbs.lastIndexOf(marker);
  if (idx >= 0) return pkgJsonAbs.slice(idx + 1).split(sep).join('/');
  const rel = relative(cwd, pkgJsonAbs).split(sep).join('/');
  return rel || 'package.json';
}

// Re-hash the currently-present vendored files and compare to a prior stamp.
// A mismatch/absence is a consumer hand-edit the re-vendor would clobber.
export function computeDrift(destDir, provenance) {
  const drift = [];
  for (const [name, hash] of Object.entries(provenance.files ?? {})) {
    const abs = join(destDir, name);
    if (!existsSync(abs)) {
      drift.push({ name, reason: 'missing' });
      continue;
    }
    if (sha256(readFileSync(abs)) !== hash) drift.push({ name, reason: 'edited' });
  }
  return drift;
}

// ── registry check (`vendor --check`) ─────────────────────────────────────────
const PACKAGE = '@cameronsjo/artificer';
const VERSION_RE = /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?$/;

// Ask npm rather than fetch() the registry: npm already honours the consumer's
// .npmrc, mirror, and proxy. One constant string through the shell, because
// Windows needs a shell to run npm.cmd and an args array there prints a Node
// deprecation warning; no consumer input reaches it. No retries: npm's default
// backoff would hold every offline run for the whole timeout.
function latestFromRegistry(cwd) {
  return execSync(`npm view ${PACKAGE} version --fetch-retries=0`, {
    cwd,
    encoding: 'utf8',
    timeout: 20_000,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
}

// <0, 0, >0. Both must match VERSION_RE. A prerelease sorts below its release;
// two different prereleases of one release compare as text, which is enough
// for an advisory line.
export function compareVersions(a, b) {
  const pa = a.match(VERSION_RE);
  const pb = b.match(VERSION_RE);
  for (let i = 1; i <= 3; i++) {
    if (pa[i] !== pb[i]) return Number(pa[i]) - Number(pb[i]);
  }
  if (pa[4] === pb[4]) return 0;
  if (!pa[4]) return 1;
  if (!pb[4]) return -1;
  return pa[4] < pb[4] ? -1 : 1;
}

// Advisory: a verdict, or an unreachable registry, exits 0. A dest with nothing
// to compare exits non-zero, because a mistyped --dest would otherwise look
// like a passing check forever.
function checkVendored({ destAbs, destLabel, cwd, latestVersion, out, err }) {
  let vendored;
  try {
    vendored = JSON.parse(readFileSync(join(destAbs, PROVENANCE), 'utf8'))?.version;
  } catch (e) {
    const why = e.code === 'ENOENT' ? 'not found' : 'unreadable';
    err(`artificer vendor: ${PROVENANCE} ${why} in ${destLabel}. Run vendor first, or point --dest at the vendored copy.`);
    return EXIT.NO_PROVENANCE;
  }
  if (typeof vendored !== 'string' || !VERSION_RE.test(vendored)) {
    err(`artificer vendor: ${PROVENANCE} in ${destLabel} has no valid version. Re-run vendor to restamp it.`);
    return EXIT.NO_PROVENANCE;
  }

  let latest = null;
  try {
    latest = latestVersion(cwd);
  } catch {
    // Offline, no npm, or a registry error: reported below as unknown.
  }
  if (typeof latest !== 'string' || !VERSION_RE.test(latest)) {
    out(`artificer vendor: unknown: ${destLabel} is v${vendored}, npm latest could not be read`);
    return EXIT.OK;
  }
  const order = compareVersions(vendored, latest);
  const verdict = order === 0 ? 'current' : order < 0 ? 'behind' : 'ahead';
  out(`artificer vendor: ${verdict}: ${destLabel} is v${vendored}, npm latest is v${latest}`);
  return EXIT.OK;
}

// ── arg parsing ───────────────────────────────────────────────────────────
export function parseVendorArgs(argv) {
  const opts = { dest: DEFAULT_DEST, fonts: false, strict: false, check: false, help: false, errors: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--fonts') opts.fonts = true;
    else if (a === '--strict') opts.strict = true;
    else if (a === '--check') opts.check = true;
    else if (a === '--dest') {
      const v = argv[++i];
      if (v === undefined) opts.errors.push('--dest requires a directory argument');
      else opts.dest = v;
    } else if (a.startsWith('--dest=')) {
      opts.dest = a.slice('--dest='.length);
    } else if (a === '--channel' || a.startsWith('--channel=')) {
      // Documented extension point (owner ruling #7): only src/ ships today.
      // --channel=min waits on #112's dist/ build.
      opts.errors.push('--channel is a documented extension point, not implemented (only src/ ships today)');
    } else {
      opts.errors.push(`unknown option "${a}"`);
    }
  }
  if (opts.check && (opts.fonts || opts.strict)) {
    opts.errors.push('--check only reads; it cannot be combined with --fonts or --strict');
  }
  return opts;
}

// ── help ────────────────────────────────────────────────────────────────────
const HELP = `artificer — the Artificer design-system CLI

Usage:
  npx @cameronsjo/artificer <command> [options]

Commands:
  vendor    Copy the runtime + a provenance sidecar into your project
  lint      Check your CSS for raw values that have a token (Hard rule #1)
  inline    Print the tokens as one CSS block, for a page that can load no files
  search    Search Artificer primitives and tokens offline
  lookup    Inspect one primitive or token by exact name
  scan      Scan a consumer repo for retired/legacy Artificer workarounds

Run "artificer <command> --help" for a command's options.`;

const VENDOR_HELP = `artificer vendor — copy the Artificer runtime into a no-bundler project

Usage:
  npx @cameronsjo/artificer vendor [--dest <dir>] [--fonts] [--strict]
  npx @cameronsjo/artificer vendor --check [--dest <dir>]

Copies the design-system runtime (artificer*.css, artificer*.js, tokens.json,
primitives.json — the machine-readable primitives ledger), and — with --fonts —
the woff2 assets, into your repo, then writes ${PROVENANCE} recording the
source, version, and a sha256 per file. (The ARTIFICER-CHEATSHEET.md ride-along
is retired; an old vendored copy can be deleted.) Re-run to update; a drifted (hand-edited) vendored file,
or an untracked file already in the dest, is reported, and --strict turns that
into a hard failure that does not overwrite. Re-vendoring adds and overwrites
but never deletes — delete the dest and re-run for a clean tree.

Options:
  --dest <dir>   Destination inside your repo (default: ${DEFAULT_DEST})
  --fonts        Also vendor the font files (off by default; bundlers resolve them)
  --strict       Exit non-zero, without overwriting, on drift or an untracked collision
  --check        Write nothing; compare the vendored version with npm's latest and
                 print one line: current, behind, ahead, or unknown (npm could not
                 be read). All four exit 0; a dest with no usable ${PROVENANCE}
                 exits ${EXIT.NO_PROVENANCE}
  --help, -h     Show this help

Bundler (import) consumers do not need this — import from node_modules directly.`;

// ── vendor ───────────────────────────────────────────────────────────────────
// `latestVersion` is a test seam: the unit tests never reach the registry.
export function vendor({
  argv = [],
  cwd = process.cwd(),
  packageRoot,
  out = console.log,
  err = console.error,
  latestVersion = latestFromRegistry,
} = {}) {
  const opts = parseVendorArgs(argv);
  if (opts.help) {
    out(VENDOR_HELP);
    return EXIT.OK;
  }
  if (opts.errors.length) {
    for (const e of opts.errors) err(`artificer vendor: ${e}`);
    err(VENDOR_HELP);
    return EXIT.USAGE;
  }

  // Traversal guard, two layers. (1) Lexical: the resolved dest must sit
  // inside cwd. (2) Symlink-aware: realpath the deepest existing ancestor of
  // the dest and require it inside the realpath'd cwd — `resolve` never derefs
  // symlinks, so a shipped `public -> ../outside` dir symlink passes the
  // lexical check but escapes here.
  const cwdAbs = resolve(cwd);
  const destAbs = resolve(cwd, opts.dest);
  if (!within(destAbs, cwdAbs)) {
    err(`artificer vendor: refusing to vendor outside the current directory: ${destAbs}`);
    return EXIT.DEST_ESCAPE;
  }
  const cwdReal = realpathSync(cwdAbs);
  const ancestorReal = realpathSync(deepestExistingAncestor(destAbs));
  if (!within(ancestorReal, cwdReal)) {
    err(`artificer vendor: dest resolves outside the current directory via a symlink: ${ancestorReal}`);
    return EXIT.DEST_ESCAPE;
  }

  if (opts.check) {
    const destLabel = relative(cwdAbs, destAbs).split(sep).join('/') || './';
    return checkVendored({ destAbs, destLabel, cwd, latestVersion, out, err });
  }

  const root = packageRoot ?? resolvePackageRoot(BIN_DIR);
  const srcDir = join(root, 'src');
  if (!existsSync(srcDir) || !statSync(srcDir).isDirectory()) {
    err(`artificer vendor: package source dir not found: ${srcDir}`);
    return EXIT.SRC_MISSING;
  }

  const patterns = opts.fonts ? [...RUNTIME_GLOBS, ...FONT_GLOBS] : RUNTIME_GLOBS;
  const matched = matchGlobs(walkRelFiles(srcDir), patterns).sort();
  if (matched.length === 0) {
    err(`artificer vendor: no runtime files matched ${patterns.join(', ')} under ${srcDir}`);
    return EXIT.NO_MATCH;
  }

  // Plan the copies: runtime only (dest path == src-relative path, so
  // relative @font-face URLs survive). primitives.json rides in RUNTIME_GLOBS.
  const copies = matched.map((rel) => ({ srcAbs: join(srcDir, rel), rel }));

  const pkgJsonAbs = join(root, 'package.json');
  const version = JSON.parse(readFileSync(pkgJsonAbs, 'utf8')).version;

  // Prior stamp (if any) — read once for both the drift and collision passes.
  const provAbs = join(destAbs, PROVENANCE);
  let prev = null;
  if (existsSync(provAbs)) {
    try {
      prev = JSON.parse(readFileSync(provAbs, 'utf8'));
    } catch {
      prev = null;
    }
  }
  const prevFiles = prev?.files ?? {};

  // Drift: a stamped file whose bytes no longer match — a consumer hand-edit
  // the re-vendor would clobber.
  const drift = prev ? computeDrift(destAbs, prev) : [];

  // Pre-write pass over every planned dest: (1) refuse a symlinked path
  // component (traversal via a shipped symlink), and (2) collect collisions —
  // a real file already present that NO prior stamp tracks (a first-vendor
  // clobber, sharp with `--dest .`).
  const collisions = [];
  for (const { rel } of copies) {
    const dstAbs = join(destAbs, rel);
    const link = firstSymlinkComponent(destAbs, dstAbs);
    if (link) {
      err(`artificer vendor: refusing to write through a symlink in the dest: ${link}`);
      return EXIT.DEST_ESCAPE;
    }
    if (existsSync(dstAbs) && !(rel in prevFiles)) collisions.push(rel);
  }

  if (drift.length) {
    err(`artificer vendor: ${drift.length} vendored file(s) drifted from ${PROVENANCE}:`);
    for (const d of drift) err(`    ${d.name}  (${d.reason})`);
  }
  if (collisions.length) {
    err(`artificer vendor: ${collisions.length} existing file(s) not tracked by ${PROVENANCE} would be overwritten:`);
    for (const c of collisions) err(`    ${c}`);
  }
  // --strict: refuse to overwrite anything the consumer might own. Drift takes
  // precedence over a first-vendor collision in the exit code.
  if (opts.strict && drift.length) {
    err('artificer vendor: --strict — refusing to overwrite; reconcile or drop the edits, then re-run.');
    return EXIT.DRIFT_STRICT;
  }
  if (opts.strict && collisions.length) {
    err('artificer vendor: --strict — refusing to overwrite untracked files; move them or pick a clean --dest.');
    return EXIT.COLLISION_STRICT;
  }
  if (drift.length || collisions.length) {
    err('artificer vendor: overwriting with the canonical bytes (re-run with --strict to block instead).');
  }

  // Copy + stamp. Bytes are copied verbatim — the sha256 is of exactly what
  // both source and dest hold.
  const files = {};
  try {
    mkdirSync(destAbs, { recursive: true });
    // Post-mkdir re-check: the created dest must still realpath inside cwd.
    if (!within(realpathSync(destAbs), cwdReal)) {
      err(`artificer vendor: dest resolves outside the current directory via a symlink: ${realpathSync(destAbs)}`);
      return EXIT.DEST_ESCAPE;
    }
    for (const { srcAbs, rel } of copies) {
      const dstAbs = join(destAbs, rel);
      mkdirSync(dirname(dstAbs), { recursive: true });
      const buf = readFileSync(srcAbs);
      writeFileSync(dstAbs, buf);
      files[rel] = sha256(buf);
    }
    const provenance = {
      source: 'cameronsjo/artificer',
      version,
      resolvedFrom: computeResolvedFrom(pkgJsonAbs, cwd),
      vendoredAt: new Date().toISOString(),
      files,
    };
    writeFileSync(provAbs, `${JSON.stringify(provenance, null, 2)}\n`);
  } catch (e) {
    if (['EACCES', 'EPERM', 'EROFS', 'ENOSPC'].includes(e.code)) {
      err(`artificer vendor: cannot write to ${destAbs}: ${e.message}`);
      return EXIT.DEST_UNWRITABLE;
    }
    throw e;
  }

  out(`artificer vendor: wrote ${copies.length} file(s) → ${relative(cwd, destAbs) || '.'}  (v${version})`);
  for (const { rel } of copies) out(`    ${rel}`);
  out(`    ${PROVENANCE}`);
  return EXIT.OK;
}

// ── lint ─────────────────────────────────────────────────────────────────────
export function parseLintArgs(argv) {
  const opts = { globs: [], advisory: false, tokens: null, help: false, errors: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--advisory') opts.advisory = true;
    else if (a === '--tokens') {
      const v = argv[++i];
      if (v === undefined) opts.errors.push('--tokens requires a path argument');
      else opts.tokens = v;
    } else if (a.startsWith('--tokens=')) {
      opts.tokens = a.slice('--tokens='.length);
    } else if (a.startsWith('-')) {
      opts.errors.push(`unknown option "${a}"`);
    } else {
      opts.globs.push(a);
    }
  }
  return opts;
}

// Resolve the token inventory in priority order, surfacing WHICH source won so a
// consumer can see the lockstep: --tokens > vendored dest > the package's own
// tokens.json (version-locked) > built-in workshop scale (last resort). A bad
// EXPLICIT --tokens is an error; a missing/broken DISCOVERED source falls
// through to the next.
export function resolveTokenMaps({ tokensArg, cwd, packageRoot }) {
  const load = (abs, label) => {
    try {
      const json = JSON.parse(readFileSync(abs, 'utf8'));
      const v = json.$version ? ` (tokens v${json.$version})` : '';
      return { maps: buildTokenMaps(json), source: `${label}${v}` };
    } catch {
      return null;
    }
  };
  if (tokensArg) {
    const abs = resolve(cwd, tokensArg);
    if (!existsSync(abs)) return { error: `--tokens path not found: ${abs}` };
    return load(abs, `--tokens ${tokensArg}`) ?? { error: `--tokens file is not valid JSON: ${abs}` };
  }
  const vendored = resolve(cwd, DEFAULT_DEST, 'tokens.json');
  if (existsSync(vendored)) {
    const r = load(vendored, `vendored ${relative(cwd, vendored).split(sep).join('/')}`);
    if (r) return r;
  }
  const own = join(packageRoot, 'src', 'tokens.json');
  if (existsSync(own)) {
    const r = load(own, 'package src/tokens.json');
    if (r) return r;
  }
  // Last resort: lintText's own built-ins (pass no maps).
  return { maps: undefined, source: 'built-in workshop scale (no tokens.json found)' };
}

const LINT_HELP = `artificer lint — check your CSS for raw values that have a token (Hard rule #1)

Usage:
  npx @cameronsjo/artificer lint <glob...> [--advisory] [--tokens <path>]

Flags raw hex, on-scale spacing/radius px, and near-scale font-size px that map
to a token, outside custom-property definitions and comments. A trailing
/* tuned */ exempts a line. The token inventory is read from (in order):
  --tokens <path>  →  ./public/artificer/tokens.json (your vendored copy)  →
  the installed package's own src/tokens.json  →  the built-in scale.
The chosen source is printed, so the lint stays in lockstep with your version.
There is deliberately NO config file — the discipline is not per-consumer.

Options:
  --advisory        Report violations but exit 0 (default is strict: exit 2)
  --tokens <path>   Read the token inventory from this tokens.json
  --help, -h        Show this help`;

export function lint({ argv = [], cwd = process.cwd(), packageRoot, out = console.log, err = console.error } = {}) {
  const opts = parseLintArgs(argv);
  if (opts.help) {
    out(LINT_HELP);
    return EXIT.OK;
  }
  if (opts.errors.length) {
    for (const e of opts.errors) err(`artificer lint: ${e}`);
    err(LINT_HELP);
    return EXIT.USAGE;
  }
  if (opts.globs.length === 0) {
    err('artificer lint: no glob given (e.g. "src/**/*.css")');
    err(LINT_HELP);
    return EXIT.USAGE;
  }

  // Containment: lint only reads within the project. A glob whose static base
  // resolves outside cwd (a literal `../secret/*`, an absolute path, or a
  // symlinked base) is refused loudly — not a silent "no files matched".
  const cwdAbs = resolve(cwd);
  const cwdReal = realpathSync(cwdAbs);
  for (const raw of opts.globs) {
    const { baseAbs } = globStaticBase(cwd, raw);
    const ancestorReal = realpathSync(deepestExistingAncestor(baseAbs));
    if (!within(baseAbs, cwdAbs) || !within(ancestorReal, cwdReal)) {
      err(`artificer lint: glob resolves outside the project: ${raw}`);
      return EXIT.USAGE;
    }
  }

  const root = packageRoot ?? resolvePackageRoot(BIN_DIR);
  const resolved = resolveTokenMaps({ tokensArg: opts.tokens, cwd, packageRoot: root });
  if (resolved.error) {
    err(`artificer lint: ${resolved.error}`);
    return EXIT.USAGE;
  }
  err(`artificer lint: token source — ${resolved.source}`);

  const files = listFilesForGlobs(cwd, opts.globs);
  if (files.length === 0) {
    err(`artificer lint: no files matched ${opts.globs.join(', ')} under ${cwd}`);
    return EXIT.LINT_NO_FILES;
  }

  let total = 0;
  for (const rel of files) {
    let text;
    try {
      text = readFileSync(join(cwd, rel), 'utf8');
    } catch {
      continue;
    }
    const v = lintText(text, { fontScale: !FONT_SCALE_EXEMPT.test(rel), tokens: resolved.maps });
    if (v.length) {
      report(rel, v, err);
      total += v.length;
    }
  }

  if (total === 0) {
    out(`artificer lint: 0 violations across ${files.length} file(s)`);
    return EXIT.OK;
  }
  if (opts.advisory) {
    err(`artificer lint: ${total} violation(s) across ${files.length} file(s) — advisory (exit 0)`);
    return EXIT.OK;
  }
  err(`artificer lint: ${total} violation(s) across ${files.length} file(s) — run with --advisory to report without failing`);
  return EXIT.LINT_VIOLATIONS;
}

// ── inline (token block for a page that can load no files) ───────────────────
const INLINE_HELP = `artificer inline — print the Artificer tokens as one CSS block

Usage:
  npx @cameronsjo/artificer inline > artificer-tokens.css

For a single HTML file that can load no stylesheet, such as one locked down with
a Content-Security-Policy. Paste the output into the page's <style>. It holds
every page-wide token in artificer.css (dark, light, auto, reduced motion) and no
component classes and no @font-face rules. The first line names the version, and
--art-version carries it too. To update, run it again and replace the block.

If the page uses Artificer classes (.btn, .card, …), inline the whole
artificer.css instead; it already contains these tokens.

Options:
  --help, -h   Show this help`;

export function inline({ argv = [], packageRoot, out = console.log, err = console.error } = {}) {
  for (const a of argv) {
    if (a === '--help' || a === '-h') { out(INLINE_HELP); return EXIT.OK; }
    err(`artificer inline: unexpected argument "${a}"`);
    err(INLINE_HELP);
    return EXIT.USAGE;
  }
  // Always the package's own CSS, never a vendored copy: a hand-edited copy
  // would come out under a version stamp it does not match.
  const root = packageRoot ?? resolvePackageRoot(BIN_DIR);
  const cssAbs = join(root, 'src', 'artificer.css');
  if (!existsSync(cssAbs)) {
    err(`artificer inline: package stylesheet not found: ${cssAbs}`);
    return EXIT.SRC_MISSING;
  }
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  out(buildTokenBlock(readFileSync(cssAbs, 'utf8'), version));
  return EXIT.OK;
}

// ── catalog helpers (search / lookup) ────────────────────────────────────────
const kebabCase = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export function flattenTokens(tokens) {
  const items = [];
  if (!tokens || typeof tokens !== 'object') return items;

  const pushColorGroup = (group, obj) => {
    for (const [k, v] of Object.entries(obj ?? {})) {
      if (k.startsWith('$') || !v || typeof v !== 'object') continue;
      items.push({
        name: kebabCase(k),
        cssVar: `--${kebabCase(k)}`,
        category: `color.${group}`,
        dark: v.dark ?? null,
        light: v.light ?? null,
        value: v.value ?? null,
        use: v.use ?? '',
      });
    }
  };
  for (const grp of ['surface', 'fg', 'semantic', 'brand', 'anchor', 'onColor']) {
    pushColorGroup(grp, tokens.color?.[grp]);
  }
  for (const [k, v] of Object.entries(tokens.spacing ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `s-${k}`, cssVar: `--s-${k}`, category: 'spacing', value: String(v), use: 'Spacing scale' });
  }
  for (const [k, v] of Object.entries(tokens.radius ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `radius-${k}`, cssVar: `--radius-${k}`, category: 'radius', value: v?.value ?? String(v), use: v?.use ?? '' });
  }
  for (const [k, v] of Object.entries(tokens.breakpoint ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `bp-${k}`, cssVar: `--bp-${k}`, category: 'breakpoint', value: v?.value ?? String(v), use: v?.use ?? '' });
  }
  for (const [k, v] of Object.entries(tokens.typography?.fontFamily ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `font-${k}`, cssVar: `--font-${k}`, category: 'typography.fontFamily', value: v?.value ?? String(v), use: v?.use ?? '' });
  }
  for (const [k, v] of Object.entries(tokens.typography?.scale ?? {})) {
    if (k.startsWith('$')) continue;
    const stem = kebabCase(k);
    items.push({ name: `t-${stem}-size`, cssVar: `--t-${stem}-size`, category: 'typography.scale', value: v?.size ?? '', use: `lh ${v?.lineHeight ?? ''}, weight ${v?.weight ?? ''}, family ${v?.family ?? ''}` });
  }
  for (const [k, v] of Object.entries(tokens.focus ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `focus-${kebabCase(k)}`, cssVar: `--focus-${kebabCase(k)}`, category: 'focus', value: v?.value ?? String(v), use: v?.use ?? '' });
  }
  for (const [k, v] of Object.entries(tokens.shadow ?? {})) {
    if (k.startsWith('$')) continue;
    items.push({ name: `shadow-${k}`, cssVar: `--shadow-${k}`, category: 'shadow', dark: v?.dark ?? null, light: v?.light ?? null, use: v?.use ?? '' });
  }
  return items;
}

function loadCatalog({ cwd, packageRoot }) {
  const root = packageRoot ?? resolvePackageRoot(BIN_DIR);
  const readJson = (rel) => {
    const vendored = resolve(cwd, DEFAULT_DEST, rel);
    if (existsSync(vendored)) {
      try { return JSON.parse(readFileSync(vendored, 'utf8')); } catch {}
    }
    const own = join(root, 'src', rel);
    if (existsSync(own)) {
      try { return JSON.parse(readFileSync(own, 'utf8')); } catch {}
    }
    return null;
  };
  return {
    primitives: readJson('primitives.json')?.primitives ?? {},
    tokens: flattenTokens(readJson('tokens.json')),
  };
}

const SEARCH_HELP = `artificer search — search Artificer primitives and tokens offline

Usage:
  npx @cameronsjo/artificer search <query...> [--json]

Options:
  --json       Emit machine-readable JSON
  --help, -h   Show this help`;

export function search({ argv = [], cwd = process.cwd(), packageRoot, out = console.log, err = console.error } = {}) {
  let jsonMode = false;
  const terms = [];
  for (const a of argv) {
    if (a === '--help' || a === '-h') { out(SEARCH_HELP); return EXIT.OK; }
    if (a === '--json') jsonMode = true;
    else if (a.startsWith('-')) { err(`artificer search: unknown option "${a}"`); return EXIT.USAGE; }
    else terms.push(...a.toLowerCase().split(/\s+/).filter(Boolean));
  }
  if (terms.length === 0) {
    err('artificer search: query required (e.g. artificer search "modal focus")');
    err(SEARCH_HELP);
    return EXIT.USAGE;
  }
  const { primitives, tokens } = loadCatalog({ cwd, packageRoot });
  const results = [];

  for (const [id, p] of Object.entries(primitives)) {
    const hay = [id, p.kind, ...(p.classes ?? []), ...(p.modifiers ?? []), p.js ?? '', ...(p.react ?? []), p.notes ?? ''].join(' ').toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (id.toLowerCase() === t) score += 10;
      else if ((p.classes ?? []).some((c) => c.toLowerCase() === t.replace(/^\./, ''))) score += 8;
      else if (hay.includes(t)) score += 3;
    }
    if (score > 0) results.push({ type: 'primitive', id, score, kind: p.kind, classes: p.classes ?? [], js: p.js ?? null, react: p.react ?? null });
  }

  for (const tok of tokens) {
    const hay = `${tok.name} ${tok.cssVar} ${tok.category} ${tok.use}`.toLowerCase();
    let score = 0;
    for (const t of terms) {
      const clean = t.replace(/^--/, '');
      if (tok.name === clean) score += 10;
      else if (hay.includes(clean)) score += 3;
    }
    if (score > 0) results.push({ type: 'token', id: tok.cssVar, score, category: tok.category, dark: tok.dark, light: tok.light, value: tok.value, use: tok.use });
  }

  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const top = results.slice(0, 12);
  if (jsonMode) {
    out(JSON.stringify({ query: terms.join(' '), total: results.length, results: top }, null, 2));
    return EXIT.OK;
  }
  if (top.length === 0) {
    out(`artificer search: no matches for "${terms.join(' ')}"`);
    return EXIT.OK;
  }
  for (const r of top) {
    if (r.type === 'primitive') {
      const cls = r.classes.map((c) => `.${c}`).join(', ');
      const extras = [r.js && `js:${r.js}`, r.react && `react:${r.react.join('/')}`].filter(Boolean).join(' · ');
      out(`[primitive] ${r.id} (${r.kind}) — ${cls}${extras ? `  [${extras}]` : ''}`);
    } else {
      const val = r.dark && r.light ? `dark ${r.dark} / light ${r.light}` : (r.value ?? '');
      out(`[token]     ${r.id} (${r.category}) — ${val}${r.use ? `  · ${r.use}` : ''}`);
    }
  }
  return EXIT.OK;
}

const LOOKUP_HELP = `artificer lookup — inspect one Artificer primitive or token by exact name

Usage:
  npx @cameronsjo/artificer lookup <name> [--json]

Examples:
  npx @cameronsjo/artificer lookup modal
  npx @cameronsjo/artificer lookup .app-shell
  npx @cameronsjo/artificer lookup --accent-fill

Options:
  --json       Emit machine-readable JSON
  --help, -h   Show this help`;

export function lookup({ argv = [], cwd = process.cwd(), packageRoot, out = console.log, err = console.error } = {}) {
  let jsonMode = false;
  let target = null;
  for (const a of argv) {
    if (a === '--help' || a === '-h') { out(LOOKUP_HELP); return EXIT.OK; }
    if (a === '--json') jsonMode = true;
    else if (a.startsWith('--') && !target) target = a; // allow CSS custom property like --accent
    else if (a.startsWith('-')) { err(`artificer lookup: unknown option "${a}"`); return EXIT.USAGE; }
    else if (!target) target = a;
    else { err(`artificer lookup: unexpected argument "${a}"`); return EXIT.USAGE; }
  }
  if (!target) {
    err('artificer lookup: name required (e.g. artificer lookup modal)');
    err(LOOKUP_HELP);
    return EXIT.USAGE;
  }
  const { primitives, tokens } = loadCatalog({ cwd, packageRoot });
  const cleanClass = target.replace(/^\./, '').toLowerCase();
  const cleanVar = target.replace(/^--/, '').toLowerCase();

  let primEntry = null;
  if (primitives[target]) primEntry = { id: target, ...primitives[target] };
  else {
    for (const [id, p] of Object.entries(primitives)) {
      if (id.toLowerCase() === cleanClass || (p.classes ?? []).some((c) => c.toLowerCase() === cleanClass)) {
        primEntry = { id, ...p };
        break;
      }
    }
  }

  const tokEntry = tokens.find((t) => t.name === cleanVar || t.cssVar === target.toLowerCase());
  const hit = primEntry ? { type: 'primitive', ...primEntry } : tokEntry ? { type: 'token', ...tokEntry } : null;

  if (!hit) {
    err(`artificer lookup: "${target}" not found (try "artificer search ${target.replace(/^[-.]+/, '')}")`);
    return EXIT.NO_MATCH;
  }
  if (jsonMode) {
    out(JSON.stringify(hit, null, 2));
    return EXIT.OK;
  }
  if (hit.type === 'primitive') {
    out(`${hit.id} (${hit.kind}, minted v${hit.minted ?? '?'})`);
    if (hit.classes?.length) out(`  classes: ${hit.classes.map((c) => `.${c}`).join(', ')}`);
    if (hit.js) out(`  js:      ${hit.js}`);
    if (hit.react?.length) out(`  react:   ${hit.react.join(', ')}`);
    if (hit.notes) out(`  notes:   ${hit.notes}`);
  } else {
    out(`${hit.cssVar} (${hit.category})`);
    if (hit.dark) out(`  dark:  ${hit.dark}`);
    if (hit.light) out(`  light: ${hit.light}`);
    if (hit.value) out(`  value: ${hit.value}`);
    if (hit.use) out(`  use:   ${hit.use}`);
  }
  return EXIT.OK;
}

// ── scan (legacy consumer pattern detector) ──────────────────────────────────
const SCAN_EXT = /\.(?:css|html|js|mjs|cjs|ts|tsx|jsx|astro|vue|svelte)$/i;
const SCAN_RULES = [
  {
    id: 'legacy-font-quattro',
    re: /iA Writer Quattro/i,
    message: 'Retired font family (ADR 0046, v0.28.0) — migrate to Bricolage Grotesque (--font-body) and Recursive (--font-interface), or import @cameronsjo/artificer/tailwind.css.',
  },
  {
    id: 'hidden-attr-workaround',
    re: /\[hidden\]\s*\{[^}]*display\s*:\s*none\s*!important/i,
    message: 'Local [hidden] override is now built into artificer.css (#581) and can be deleted.',
  },
  {
    id: 'app-shell-gutter-workaround',
    re: /\.app-shell__content\s*\{[^}]*grid-template-columns/i,
    message: 'Custom .app-shell__content gutter override is replaced by .app-shell--contained + .app-shell__content--flush (#532).',
  },
  {
    id: 'astro-view-transition-theme-glue',
    re: /astro:before-swap/,
    message: 'Custom Astro view-transition theme glue is now handled automatically by artificer-theme.js (#530).',
  },
];

const SCAN_HELP = `artificer scan — scan a consumer repo for retired/legacy Artificer workarounds

Usage:
  npx @cameronsjo/artificer scan [dir] [--json]

Options:
  --json       Emit machine-readable JSON
  --help, -h   Show this help`;

export function scan({ argv = [], cwd = process.cwd(), packageRoot, out = console.log, err = console.error } = {}) {
  let jsonMode = false;
  let dirArg = '.';
  for (const a of argv) {
    if (a === '--help' || a === '-h') { out(SCAN_HELP); return EXIT.OK; }
    if (a === '--json') jsonMode = true;
    else if (a.startsWith('-')) { err(`artificer scan: unknown option "${a}"`); return EXIT.USAGE; }
    else dirArg = a;
  }
  const cwdAbs = resolve(cwd);
  const cwdReal = realpathSync(cwdAbs);
  const targetAbs = resolve(cwd, dirArg);
  if (!existsSync(targetAbs)) {
    err(`artificer scan: path not found: ${dirArg}`);
    return EXIT.USAGE;
  }
  const targetReal = realpathSync(targetAbs);
  if (!within(targetAbs, cwdAbs) || !within(targetReal, cwdReal)) {
    err(`artificer scan: path resolves outside the project: ${dirArg}`);
    return EXIT.USAGE;
  }

  const root = packageRoot ?? resolvePackageRoot(BIN_DIR);
  const pkgVersion = (() => {
    try { return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version; } catch { return null; }
  })();

  const findings = [];

  // Check vendored provenance.json version drift against current CLI package version.
  const provAbs = join(cwdAbs, DEFAULT_DEST, PROVENANCE);
  if (pkgVersion && existsSync(provAbs)) {
    try {
      const prov = JSON.parse(readFileSync(provAbs, 'utf8'));
      if (prov.version && prov.version !== pkgVersion) {
        findings.push({
          ruleId: 'vendored-version-drift',
          file: `${DEFAULT_DEST}/${PROVENANCE}`,
          line: 1,
          message: `Vendored Artificer is v${prov.version}, installed CLI is v${pkgVersion} — re-run "npx @cameronsjo/artificer vendor".`,
        });
      }
    } catch {}
  }

  const files = walkForLint(targetAbs, cwdAbs).filter((rel) => SCAN_EXT.test(rel));
  for (const rel of files) {
    let text;
    try { text = readFileSync(join(cwdAbs, rel), 'utf8'); } catch { continue; }
    const lines = text.split('\n');
    for (const rule of SCAN_RULES) {
      // Test whole text for multiline CSS rules, then pinpoint first matching line.
      if (!rule.re.test(text)) continue;
      let lineNo = 1;
      for (let i = 0; i < lines.length; i++) {
        if (rule.re.test(lines[i]) || (i + 3 < lines.length && rule.re.test(lines.slice(i, i + 4).join('\n')))) {
          lineNo = i + 1;
          break;
        }
      }
      findings.push({ ruleId: rule.id, file: rel, line: lineNo, message: rule.message });
    }
  }

  if (jsonMode) {
    out(JSON.stringify({ targetDir: dirArg, scannedFiles: files.length, totalFindings: findings.length, findings }, null, 2));
    return EXIT.OK;
  }
  if (findings.length === 0) {
    out(`artificer scan: 0 legacy findings across ${files.length} file(s)`);
    return EXIT.OK;
  }
  for (const f of findings) {
    out(`  ${f.file}:${f.line}  [${f.ruleId}]  ${f.message}`);
  }
  out(`artificer scan: ${findings.length} finding(s) across ${files.length} file(s)`);
  return EXIT.OK;
}

// ── router ────────────────────────────────────────────────────────────────────
const COMMANDS = { vendor, lint, inline, search, lookup, scan };

export function route({ argv = [], cwd = process.cwd(), packageRoot, out = console.log, err = console.error } = {}) {
  const [cmd, ...rest] = argv;
  if (cmd === '--help' || cmd === '-h') {
    out(HELP);
    return EXIT.OK;
  }
  if (cmd === undefined) {
    err(HELP);
    return EXIT.USAGE;
  }
  const fn = COMMANDS[cmd];
  if (!fn) {
    err(`artificer: unknown command "${cmd}"`);
    err(HELP);
    return EXIT.USAGE;
  }
  return fn({ argv: rest, cwd, packageRoot, out, err });
}

// Run only when invoked as a script (deref symlinks so the npx .bin shim
// still counts as "main"); stay inert when imported by tests.
const invoked = process.argv[1] ? realpathSync(process.argv[1]) : '';
if (invoked === fileURLToPath(import.meta.url)) {
  process.exit(route({ argv: process.argv.slice(2) }));
}
