#!/usr/bin/env bash
# Installs Artificer themes for VS Code, Ghostty, Claude Code, Helix, Neovim,
# Vim, tmux, gitmux, glamour, gum, fzf, eza, bat, codex, Zed, WezTerm, herdr-app,
# and Obsidian.
#
# Default mode: copy. The installed theme is an independent file, so nothing
# else that manages these paths (chezmoi deploys most of them) is fighting a
# symlink it did not create. Use --symlink if you want repo edits to propagate
# live without reinstalling.
#
# Copy mode is CONTENT-AWARE, and that is what makes it safe to re-run: a
# target whose content already matches the repo is left alone entirely — no
# backup, no rewrite. A backup (<path>.bak.<timestamp>) is written only when
# the installed file DIFFERS, i.e. only when there is a local tweak that would
# otherwise be destroyed. So backups accumulate on real drift, never on a
# no-op re-run. Vault targets back up to ~/.local/state/artificer/obsidian-baks/
# instead, so Obsidian Sync never carries a backup theme to other devices.
#
# --verify prints the actual diff for a drifted target (capped), so a tweak is
# visible as a change rather than merely reported as "differs". That is the
# thing that makes copy mode honest: staleness is loud, not silent.
#
# Existing symlinks that point INTO this repo (from an older --symlink install)
# are replaced without a backup — a link has no content of its own to preserve.
# A symlink that points anywhere else (e.g. a chezmoi `symlink_` source into a
# dotfiles repo) is left alone: writing over it would replace the link with a
# file and orphan the real copy (#470). The installer prints where it resolves
# so the operator updates that file, and --verify reports it the same way.
#
# Obsidian vault path resolution: $ARTIFICER_OBSIDIAN_VAULT > ~/Documents/Obsidian.
# Skipped (with a warning) if no vault is found.

set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
THEMES="$REPO/themes"
COMMANDS="$REPO/commands"

# VS Code rejects a sideloaded extension when the directory suffix disagrees
# with the extension manifest's version. Derive the destination from the
# manifest so a routine version bump cannot silently make the theme disappear.
VSCODE_VERSION="$(sed -nE 's/^[[:space:]]*"version":[[:space:]]*"([^"]+)".*/\1/p' "$THEMES/vscode/package.json")"
if [[ -z "$VSCODE_VERSION" || "$VSCODE_VERSION" == *$'\n'* ]]; then
  echo "Could not read one VS Code extension version from $THEMES/vscode/package.json" >&2
  exit 2
fi
# The version becomes a path suffix that place() now rsyncs --delete into; a
# separator or dot-dot in it would aim that at the wrong directory.
if [[ "$VSCODE_VERSION" == */* || "$VSCODE_VERSION" == *..* ]]; then
  echo "VS Code extension version '$VSCODE_VERSION' is not a plain version string" >&2
  exit 2
fi
VSCODE_EXT="$HOME/.vscode/extensions/cameron.artificer-theme-$VSCODE_VERSION"
GHOSTTY_DIR="$HOME/.config/ghostty/themes"
CLAUDE_DIR="$HOME/.claude/themes"
# Claude Code offers every *.json directly in its themes dir as a theme, so the
# schema goes one level down, where the /theme picker does not look (#372).
CLAUDE_REFERENCE_DIR="$CLAUDE_DIR/reference"
CLAUDE_COMMANDS_DIR="$HOME/.claude/commands"
HELIX_DIR="$HOME/.config/helix/themes"
NVIM_DIR="$HOME/.config/nvim/colors"
VIM_DIR="$HOME/.vim/colors"
# Vim reads ~/.vim/vimrc only when there is no ~/.vimrc.
VIMRC="$HOME/.vimrc"
if [[ ! -e "$VIMRC" && -e "$HOME/.vim/vimrc" ]]; then VIMRC="$HOME/.vim/vimrc"; fi
GLAMOUR_DIR="$HOME/.config/glamour"
GUM_DIR="$HOME/.config/gum"
FZF_DIR="$HOME/.config/fzf"
EZA_DIR="$HOME/.config/eza"
BAT_DIR="$HOME/.config/bat/themes"
CODEX_DIR="$HOME/.codex/themes"
ZED_DIR="$HOME/.config/zed/themes"
WEZTERM_DIR="$HOME/.config/wezterm/colors"
# herdr-app's home, resolved as the app does (src/mods.rs app_dir, 0.1.9):
# $HERDR_APP_HOME, else $XDG_CONFIG_HOME/herdr-app, else ~/.config/herdr-app, on
# every OS. A relative value is skipped, as the XDG spec says, so nothing lands
# under whatever directory install.sh was run from.
if [[ "${HERDR_APP_HOME:-}" == /* ]]; then
  HERDR_APP_HOME_DIR="$HERDR_APP_HOME"
elif [[ "${XDG_CONFIG_HOME:-}" == /* ]]; then
  HERDR_APP_HOME_DIR="$XDG_CONFIG_HOME/herdr-app"
else
  HERDR_APP_HOME_DIR="$HOME/.config/herdr-app"
fi
HERDR_APP_DIR="$HERDR_APP_HOME_DIR/themes"
TMUX_DIR="$HOME/.config/tmux"
GITMUX_DIR="$HOME/.config/tmux"
OBSIDIAN_VAULT="${ARTIFICER_OBSIDIAN_VAULT:-$HOME/Documents/Obsidian}"
# Backups of a vault target live OUTSIDE the vault: a backup folder under
# .obsidian/themes/ is a second "Artificer" theme that Obsidian Sync carries
# to every device. They go to per-user state, not the repo: an install run
# from a worktree would otherwise lose the backup when the worktree is removed.
VAULT_BAK_DIR="${ARTIFICER_VAULT_BAK_DIR:-${XDG_STATE_HOME:-$HOME/.local/state}/artificer/obsidian-baks}"

# Advisory activation probe for --verify: "label:file:pattern" triples. A
# target lands on disk once install.sh runs, but most targets also need a
# line added to a dotfile the user owns (source a fragment, set a theme key)
# before the install actually takes effect — install.sh cannot make that edit
# itself (it would be clobbering a config file it does not own), so this only
# REPORTS whether the activation line is present. Each pattern is drawn from
# the exact advice the install-mode footer prints below — if the footer's
# wording changes, update the matching pattern here.
#
# delta is deliberately absent: it rides bat's tmTheme registry (the footer's
# own delta line points at the [delta] section of ~/.gitconfig, a file this
# probe doesn't reach) rather than a fragment of its own, so there's no
# independent activation line for it to check.
ACTIVATIONS=(
  "helix:$HOME/.config/helix/config.toml:theme = \"artificer"
  # Skips commented lines (a leading double quote) and takes the short forms,
  # colo and colors.
  "vim:$VIMRC:^[[:space:]]*([^\"[:space:]].*)?colo[a-z]*[[:space:]]+artificer-(dark|light)"
  "glamour:$HOME/.zshenv:GLAMOUR_STYLE"
  "gum:$HOME/.zshenv:gum/artificer"
  "fzf:$HOME/.zshrc:fzf/artificer"
  "eza:$HOME/.zshrc:eza/artificer"
  "bat:$HOME/.config/bat/config:theme = \"artificer"
  "codex:$HOME/.codex/config.toml:theme = \"artificer"
  # Anchored to the theme NAME as a quoted value. A bare "Artificer" substring
  # false-matches a project path Zed records in its own settings (e.g. a folder
  # under ~/Projects/artificer/) — the same trap the codex and claude-code
  # probes above are already anchored around.
  "zed:$HOME/.config/zed/settings.json:\"Artificer (Dark|Light)\""
  # WezTerm selects by the scheme's [metadata] name, never the filename, so the
  # probe looks for that NAME. Quoted on both sides because Lua takes either
  # quote style, and an unquoted match would hit a comment or a path.
  "wezterm:$HOME/.config/wezterm/wezterm.lua:['\"]Artificer (Dark|Light)['\"]"
  # Anchored to an UNcommented source-file line — a bare "tmux/artificer"
  # substring also lives in this repo's own path (~/Projects/.../tmux/...),
  # which a looser pattern would false-match on some checkouts.
  "tmux:$HOME/.tmux.conf:^[^#]*source-file.*tmux/artificer"
  "ghostty:$HOME/.config/ghostty/config:theme = artificer"
  # The theme NAME, quoted, so a {light, dark} pair spread over several lines
  # still matches on its own line. A theme picked in Settings is written to the
  # shown layout, not settings.json, so that setup reads as inert here.
  "herdr-app:$HERDR_APP_HOME_DIR/settings.json:\"artificer-(dark|light)\""
  # Anchored to the "theme" key specifically — a bare "artificer" substring
  # false-matches any unrelated settings.json value that happens to mention
  # the word (e.g. a permissions path under ~/Projects/artificer/).
  "claude-code:$HOME/.claude/settings.json:\"theme\".*artificer"
)

mode="copy"

# How many lines of a drifted target's diff --verify prints before truncating.
# A drifted directory target (VS Code, Obsidian) can produce hundreds of lines,
# and burying the verdict is how a report stops being read.
DIFF_CAP=40

usage() {
  cat <<'EOF'
install.sh — install Artificer themes

USAGE
  ./install.sh            Copy themes (default; independent of the repo)
  ./install.sh --symlink  Symlink themes (repo edits propagate live)
  ./install.sh --verify   Check installed themes are current; prints the
                          diff for anything that drifted, and reports
                          whether each target's activation line is present
                          (advisory — never fails the check)
  ./install.sh --only obsidian [--verify]
                          Install (or verify) the Obsidian theme alone;
                          exits 2 if the vault is missing
  ./install.sh --help     Show this message

Re-running is a no-op for anything already current — copy mode compares
content first and only backs up a target it would otherwise overwrite.

TARGETS
  VS Code      ~/.vscode/extensions/cameron.artificer-theme-<manifest-version>
  Ghostty      ~/.config/ghostty/themes/{artificer-dark,artificer-light}
               ~/.config/ghostty/themes/Artificer {Dark,Light}   (for cmux)
  Claude Code  ~/.claude/themes/{artificer-dark,artificer-light}.json
               ~/.claude/themes/reference/{theme.schema.json,THEME-REFERENCE.md}
  Commands     ~/.claude/commands/*.md             (from repo's commands/)
  Helix        ~/.config/helix/themes/artificer-{dark,light}.toml
               ~/.config/helix/themes/artificer-{dark,light}-opaque.toml
  Neovim       ~/.config/nvim/colors/artificer.lua   (one file, both modes)
  Vim          ~/.vim/colors/artificer-{dark,light}.vim
  glamour      ~/.config/glamour/artificer-{dark,light}.json
  gum          ~/.config/gum/artificer-{dark,light}.sh
  fzf          ~/.config/fzf/artificer-{dark,light}.sh
  eza          ~/.config/eza/artificer-{dark,light}.sh
  bat          ~/.config/bat/themes/artificer-{dark,light}.tmTheme  (also read by delta)
  codex        ~/.codex/themes/artificer-{dark,light}.tmTheme
  Zed          ~/.config/zed/themes/artificer.json   (one family, both modes)
  WezTerm      ~/.config/wezterm/colors/artificer-{dark,light}.toml
               + ~/.config/wezterm/artificer-window-frame.lua  (frame module, next to wezterm.lua)
  herdr-app    ~/.config/herdr-app/themes/artificer-{dark,light}.json
  tmux         ~/.config/tmux/artificer-{dark,light}.conf
  gitmux       ~/.config/tmux/gitmux.yml
  Obsidian     <vault>/.obsidian/themes/Artificer/   (vault from
               $ARTIFICER_OBSIDIAN_VAULT or ~/Documents/Obsidian)

Not installed here, on purpose: cmux, lazygit, gh-dash, starship, yazi, and
herdr splice their colors into a config file you also own, so installing the
whole file would clobber your own settings; flux installs into another
repo's build output; stylus installs by pasting into the Stylus browser
extension (see themes/stylus/README.md);
diagram-design is pasted into a profile you also edit;
JetBrains is an IDE plugin, installed from the packed jar (npm run pack:jetbrains).

Chrome, Edge and Firefox are browser extensions, not config files: load them
unpacked from themes/chromium/artificer-{dark,light}/ and themes/firefox/artificer/,
or pack them for the stores with npm run pack:browser.

After install: reload VS Code, restart Ghostty (or cmd+shift+,), pick
"Artificer Dark" / "Artificer Light" from /theme inside Claude Code,
and enable Artificer in Obsidian → Settings → Appearance → Themes.
EOF
}

# --only <target> installs or verifies one target alone. Only `obsidian` is
# offered: the theme dogfood loop reinstalls after every fix, and a CSS fix
# has no business rewriting the chezmoi-managed terminal and editor targets.
ONLY_TARGETS="obsidian"
only=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    # --copy is still accepted: it was the opt-in before copy became the default,
    # so scripts and docs in the wild still pass it. It now names the default.
    --copy) mode="copy" ;;
    --symlink) mode="symlink" ;;
    --verify) mode="verify" ;;
    --only)
      if [[ $# -lt 2 ]]; then
        echo "install.sh: --only needs a target (valid: $ONLY_TARGETS)" >&2
        exit 2
      fi
      only="$2"
      shift
      ;;
    --help|-h) usage; exit 0 ;;
    *) echo "Unknown flag: $1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done
if [[ -n "$only" && " $ONLY_TARGETS " != *" $only "* ]]; then
  echo "install.sh: unknown --only target '$only' (valid: $ONLY_TARGETS)" >&2
  exit 2
fi
# Asking for the Obsidian target alone with no vault is an error, not a skip:
# the caller wanted exactly the one thing that cannot happen.
if [[ "$only" == "obsidian" && ! -d "$OBSIDIAN_VAULT/.obsidian" ]]; then
  echo "install.sh: no Obsidian vault at $OBSIDIAN_VAULT (set ARTIFICER_OBSIDIAN_VAULT)" >&2
  exit 2
fi

REPO_REAL="$(cd "$REPO" && pwd -P)"

# Prints the fully resolved path of $1, following a chain of symlinks. Plain
# bash + readlink (no `readlink -f`), so it works on stock macOS as well.
resolve_path() {
  local p="$1" link dir hops=0
  while [[ -L "$p" ]] && ((hops < 40)); do
    link="$(readlink "$p")"
    [[ "$link" == /* ]] || link="$(dirname "$p")/$link"
    p="$link"
    ((++hops))
  done
  if dir="$(cd -P "$(dirname "$p")" 2>/dev/null && pwd -P)"; then
    printf '%s/%s\n' "$dir" "$(basename "$p")"
  else
    printf '%s\n' "$p"
  fi
}

# True when $1 is a symlink that resolves outside this repo — a path some other
# tool manages, which this installer must not replace. Two shapes are NOT
# foreign, so the normal replace path still handles them:
#   - a broken link: there is no content to orphan, and skipping it would
#     leave a dead link that `--verify` tells you to fix with a rerun.
#   - a link into another artificer checkout: its target ends in the source's
#     repo-relative path ($2), e.g. an old `--symlink` install from a clone or
#     worktree that should follow this checkout now.
is_foreign_link() {
  [[ -L "$1" && -e "$1" ]] || return 1
  local target rel root
  target="$(resolve_path "$1")"
  [[ "$target" == "$REPO_REAL"/* || "$target" == "$REPO"/* ]] && return 1
  if [[ -n "${2:-}" ]]; then
    rel="${2#"$REPO"/}"
    root="${target%/"$rel"}"
    # A suffix alone is not proof: a chezmoi `dot_claude/commands/x.md` ends
    # the same way as our `commands/x.md`. The root must look like a checkout.
    [[ "$rel" != "$2" && "$target" == */"$rel" \
      && -f "$root/install.sh" && -d "$root/themes" ]] && return 1
  fi
  return 0
}

# True when dst already holds exactly what src would install. -r covers the
# directory targets (VS Code, Obsidian) as well as plain files.
same_content() {
  diff -rq "$1" "$2" >/dev/null 2>&1
}

# Prints a drifted target's actual diff, indented and capped at DIFF_CAP lines.
#
# Two traps this deliberately avoids:
#   - `diff` exits 1 when the inputs differ, which IS the expected path here —
#     its stdout is the payload and its exit code is not an error, so it is
#     explicitly tolerated rather than allowed to kill the script under `set -e`.
#   - the cap uses awk, not `head`. `head` closes the pipe early, which SIGPIPEs
#     the producer, and `pipefail` then promotes that to a fatal error on a
#     successful truncation. awk reads the whole stream, so there is no early
#     close to trip over.
print_capped_diff() {
  local src="$1" dst="$2" body lines
  if [[ -d "$src" ]]; then
    # Directory targets (VS Code, Obsidian) deliberately go UNLABELLED. `-L`
    # renames every file in a recursive diff to the same pair of labels, so
    # two drifted files become indistinguishable — the real paths are what
    # tell you which file moved.
    body="$(diff -ru "$src" "$dst" 2>&1 || true)"
  else
    body="$(diff -u -L repo "$src" -L installed "$dst" 2>&1 || true)"
  fi
  printf '%s\n' "$body" | awk -v cap="$DIFF_CAP" 'NR <= cap { print "    " $0 }'
  lines="$(printf '%s\n' "$body" | awk 'END { print NR }')"
  if ((lines > DIFF_CAP)); then
    printf '    (diff capped at %s of %s lines)\n' "$DIFF_CAP" "$lines"
  fi
}

verify_target() {
  # shellcheck disable=SC2034 # label is the caller-facing name; kept for
  # call-site readability even though this function body doesn't echo it.
  local label="$1" src="$2" dst="$3"
  if [[ ! -e "$dst" ]]; then
    echo "  MISSING  $dst"
    return 1
  elif is_foreign_link "$dst" "$src"; then
    local target
    target="$(resolve_path "$dst")"
    if same_content "$src" "$dst"; then
      echo "  ok       $dst -> $target (symlink managed outside this repo, matches source)"
    else
      echo "  STALE    $dst -> $target (symlink managed outside this repo; update $target)"
      print_capped_diff "$src" "$target"
      return 1
    fi
  elif [[ -L "$dst" ]]; then
    local actual
    actual="$(readlink "$dst")"
    if [[ "$actual" == "$src" ]]; then
      echo "  ok       $dst"
    else
      echo "  STALE    $dst -> $actual (expected $src)"
      return 1
    fi
  else
    if same_content "$src" "$dst"; then
      echo "  ok       $dst (copy, matches source)"
    else
      echo "  STALE    $dst (copy, differs from source)"
      print_capped_diff "$src" "$dst"
      return 1
    fi
  fi
}

# Fails while a file that moved is still at its old path $1. $2 is where it
# lives now.
verify_moved() {
  [[ -e "$1" || -L "$1" ]] || return 0
  echo "  STALE    $1 (moved to $2)"
  return 1
}

verify_obsidian() {
  echo "==> Obsidian"
  if [[ -d "$OBSIDIAN_VAULT/.obsidian" ]]; then
    verify_target "obsidian" "$THEMES/obsidian/Artificer" "$OBSIDIAN_VAULT/.obsidian/themes/Artificer" || ((++fails))
  else
    echo "  skip    no vault at $OBSIDIAN_VAULT"
  fi
  return 0
}

finish_verify() {
  if ((fails > 0)); then
    echo ""
    echo "$fails target(s) stale or missing. Run ./install.sh to fix."
    exit 1
  fi
  echo ""
  echo "All targets current."
  exit 0
}

if [[ "$mode" == "verify" && "$only" == "obsidian" ]]; then
  echo "Verifying the installed Obsidian theme..."
  fails=0
  verify_obsidian
  finish_verify
fi

if [[ "$mode" == "verify" ]]; then
  echo "Verifying installed themes..."
  fails=0

  echo "==> VS Code"
  verify_target "vscode" "$THEMES/vscode" "$VSCODE_EXT" || ((++fails))

  echo "==> Ghostty"
  verify_target "ghostty-dark" "$THEMES/ghostty/artificer-dark" "$GHOSTTY_DIR/artificer-dark" || ((++fails))
  verify_target "ghostty-light" "$THEMES/ghostty/artificer-light" "$GHOSTTY_DIR/artificer-light" || ((++fails))
  verify_target "ghostty-dark-name" "$THEMES/ghostty/artificer-dark" "$GHOSTTY_DIR/Artificer Dark" || ((++fails))
  verify_target "ghostty-light-name" "$THEMES/ghostty/artificer-light" "$GHOSTTY_DIR/Artificer Light" || ((++fails))

  echo "==> Claude Code"
  verify_target "cc-dark" "$THEMES/claude-code/artificer-dark.json" "$CLAUDE_DIR/artificer-dark.json" || ((++fails))
  verify_target "cc-light" "$THEMES/claude-code/artificer-light.json" "$CLAUDE_DIR/artificer-light.json" || ((++fails))
  verify_target "cc-schema" "$THEMES/claude-code/reference/theme.schema.json" "$CLAUDE_REFERENCE_DIR/theme.schema.json" || ((++fails))
  verify_target "cc-reference" "$THEMES/claude-code/reference/THEME-REFERENCE.md" "$CLAUDE_REFERENCE_DIR/THEME-REFERENCE.md" || ((++fails))
  verify_moved "$CLAUDE_DIR/theme.schema.json" "$CLAUDE_REFERENCE_DIR/theme.schema.json" || ((++fails))
  verify_moved "$CLAUDE_DIR/THEME-REFERENCE.md" "$CLAUDE_REFERENCE_DIR/THEME-REFERENCE.md" || ((++fails))

  echo "==> Helix"
  verify_target "helix-dark" "$THEMES/helix/artificer-dark.toml" "$HELIX_DIR/artificer-dark.toml" || ((++fails))
  verify_target "helix-light" "$THEMES/helix/artificer-light.toml" "$HELIX_DIR/artificer-light.toml" || ((++fails))
  verify_target "helix-dark-opaque" "$THEMES/helix/artificer-dark-opaque.toml" "$HELIX_DIR/artificer-dark-opaque.toml" || ((++fails))
  verify_target "helix-light-opaque" "$THEMES/helix/artificer-light-opaque.toml" "$HELIX_DIR/artificer-light-opaque.toml" || ((++fails))

  echo "==> Neovim"
  verify_target "neovim" "$THEMES/neovim/colors/artificer.lua" "$NVIM_DIR/artificer.lua" || ((++fails))

  echo "==> Vim"
  verify_target "vim-dark" "$THEMES/vim/colors/artificer-dark.vim" "$VIM_DIR/artificer-dark.vim" || ((++fails))
  verify_target "vim-light" "$THEMES/vim/colors/artificer-light.vim" "$VIM_DIR/artificer-light.vim" || ((++fails))

  echo "==> glamour"
  verify_target "glamour-dark" "$THEMES/glamour/artificer-dark.json" "$GLAMOUR_DIR/artificer-dark.json" || ((++fails))
  verify_target "glamour-light" "$THEMES/glamour/artificer-light.json" "$GLAMOUR_DIR/artificer-light.json" || ((++fails))

  echo "==> gum"
  verify_target "gum-dark" "$THEMES/gum/artificer-dark.sh" "$GUM_DIR/artificer-dark.sh" || ((++fails))
  verify_target "gum-light" "$THEMES/gum/artificer-light.sh" "$GUM_DIR/artificer-light.sh" || ((++fails))

  echo "==> fzf"
  verify_target "fzf-dark" "$THEMES/fzf/artificer-dark.sh" "$FZF_DIR/artificer-dark.sh" || ((++fails))
  verify_target "fzf-light" "$THEMES/fzf/artificer-light.sh" "$FZF_DIR/artificer-light.sh" || ((++fails))

  echo "==> eza"
  verify_target "eza-dark" "$THEMES/eza/artificer-dark.sh" "$EZA_DIR/artificer-dark.sh" || ((++fails))
  verify_target "eza-light" "$THEMES/eza/artificer-light.sh" "$EZA_DIR/artificer-light.sh" || ((++fails))

  echo "==> bat"
  verify_target "bat-dark" "$THEMES/bat/artificer-dark.tmTheme" "$BAT_DIR/artificer-dark.tmTheme" || ((++fails))
  verify_target "bat-light" "$THEMES/bat/artificer-light.tmTheme" "$BAT_DIR/artificer-light.tmTheme" || ((++fails))

  echo "==> codex"
  verify_target "codex-dark" "$THEMES/codex/artificer-dark.tmTheme" "$CODEX_DIR/artificer-dark.tmTheme" || ((++fails))
  verify_target "codex-light" "$THEMES/codex/artificer-light.tmTheme" "$CODEX_DIR/artificer-light.tmTheme" || ((++fails))

  echo "==> Zed"
  verify_target "zed" "$THEMES/zed/artificer.json" "$ZED_DIR/artificer.json" || ((++fails))

  echo "==> WezTerm"
  verify_target "wezterm-dark" "$THEMES/wezterm/artificer-dark.toml" "$WEZTERM_DIR/artificer-dark.toml" || ((++fails))
  verify_target "wezterm-light" "$THEMES/wezterm/artificer-light.toml" "$WEZTERM_DIR/artificer-light.toml" || ((++fails))
  verify_target "wezterm-frame" "$THEMES/wezterm/artificer-window-frame.lua" "$HOME/.config/wezterm/artificer-window-frame.lua" || ((++fails))

  echo "==> herdr-app"
  verify_target "herdr-app-dark" "$THEMES/herdr-app/artificer-dark.json" "$HERDR_APP_DIR/artificer-dark.json" || ((++fails))
  verify_target "herdr-app-light" "$THEMES/herdr-app/artificer-light.json" "$HERDR_APP_DIR/artificer-light.json" || ((++fails))

  echo "==> tmux"
  verify_target "tmux-dark" "$THEMES/tmux/artificer-dark.conf" "$TMUX_DIR/artificer-dark.conf" || ((++fails))
  verify_target "tmux-light" "$THEMES/tmux/artificer-light.conf" "$TMUX_DIR/artificer-light.conf" || ((++fails))

  echo "==> gitmux"
  verify_target "gitmux" "$THEMES/gitmux/artificer.yml" "$GITMUX_DIR/gitmux.yml" || ((++fails))

  verify_obsidian

  echo "==> activation"
  for act_entry in "${ACTIVATIONS[@]}"; do
    act_label="${act_entry%%:*}"
    act_rest="${act_entry#*:}"
    act_file="${act_rest%%:*}"
    act_pattern="${act_rest#*:}"

    if [[ ! -f "$act_file" ]]; then
      echo "  inert    $act_label — add: $act_pattern in $act_file (file not found)"
      continue
    fi

    # "not activated yet" is the common, expected case here, not an error —
    # `|| true` keeps grep's no-match exit (1) from aborting the script under
    # `set -e`. Captured to a variable rather than piped, so there is no
    # SIGPIPE hazard for `pipefail` to promote either.
    act_hit="$(grep -E -m1 "$act_pattern" "$act_file" 2>/dev/null || true)"
    if [[ -n "$act_hit" ]]; then
      echo "  active   $act_label"
    else
      echo "  inert    $act_label — add: $act_pattern in $act_file"
    fi
  done

  finish_verify
fi

place() {
  local src="$1" dst="$2"

  if is_foreign_link "$dst" "$src"; then
    # Another tool owns this path. Replacing the link with a file would leave
    # that tool's copy stale and report the path as modified, so leave it and
    # say where the real file is.
    local target
    target="$(resolve_path "$dst")"
    if [[ -e "$dst" ]] && same_content "$src" "$dst"; then
      echo "  ok      $dst -> $target (symlink managed outside this repo, already current)"
    else
      echo "  SKIP    $dst is a symlink to $target, managed outside this repo."
      echo "          Update that file (copy $src there), or remove the link and re-run."
    fi
    return 0
  fi

  if [[ -L "$dst" ]]; then
    # A link carries no content of its own, so there is nothing a backup could
    # preserve — replace it outright.
    rm "$dst"
  elif [[ -e "$dst" ]]; then
    # The idempotency guard. Without it, copy mode backs up and rewrites on
    # every run, so a second `./install.sh` would litter a .bak per target for
    # no reason. Comparing first means a backup marks a REAL local tweak.
    if [[ "$mode" == "copy" ]] && same_content "$src" "$dst"; then
      echo "  ok      $dst (already current)"
      return 0
    fi
    local bak stamp
    stamp="$(date +%Y%m%d-%H%M%S)"
    if [[ "$dst" == "$OBSIDIAN_VAULT/"* ]]; then
      mkdir -p "$VAULT_BAK_DIR"
      bak="$VAULT_BAK_DIR/$(basename "$dst").bak.$stamp"
    else
      bak="$dst.bak.$stamp"
    fi
    echo "  backup  $dst -> $bak"
    if [[ "$mode" == "copy" && -d "$dst" && ! -L "$dst" ]]; then
      # Directory targets are updated IN PLACE below, so the backup is a copy
      # and the live directory never disappears. Obsidian watches its themes
      # folder: a move-then-recreate makes the theme vanish for a moment, and
      # the watcher can miss the reappearance — the edit then "does not
      # register" until a full reload. An in-place overwrite is a plain modify
      # event on theme.css, which is what the watcher (and Style Settings,
      # which re-parses on css-change) reliably sees.
      cp -R "$dst" "$bak"
    else
      mv "$dst" "$bak"
    fi
  fi

  if [[ "$mode" == "symlink" ]]; then
    ln -s "$src" "$dst"
    echo "  link    $dst -> $src"
  else
    if [[ -d "$src" ]]; then
      if [[ -d "$dst" ]]; then
        # rsync overwrites files in place and removes what the repo no longer
        # ships, so same_content agrees afterwards and the next run is a no-op.
        # `--delete` matches what the old move-then-copy did to the live tree
        # (anything not in the repo ended up only in the .bak) — every
        # directory target, VS Code included, gets the same result as before.
        # Without rsync (a minimal container) fall back to an in-place copy;
        # a file the repo dropped then survives and the next run backs up again.
        if command -v rsync >/dev/null 2>&1; then
          rsync -a --delete "$src/" "$dst/"
        else
          cp -R "$src/." "$dst/"
        fi
      else
        cp -R "$src" "$dst"
      fi
    else
      cp "$src" "$dst"
    fi
    echo "  copy    $dst"
  fi
}

# Clears the copy an older install left at $1, now that the file is placed at
# $3. $2 is the source path it used to be installed from. An identical copy or an
# old link of ours is removed, anything else is kept as a backup, and a link
# another tool manages is left for its owner to remove.
retire_moved() {
  local old="$1" old_src="$2" new="$3" bak
  [[ -e "$old" || -L "$old" ]] || return 0
  if is_foreign_link "$old" "$old_src"; then
    echo "  SKIP    $old is a symlink to $(resolve_path "$old"), managed outside this repo."
    echo "          The file now lives at $new. Remove the old link."
  elif [[ -L "$old" ]] || { [[ -f "$old" ]] && same_content "$old" "$new"; }; then
    rm "$old"
    echo "  remove  $old (moved to $new)"
  else
    bak="$old.bak.$(date +%Y%m%d-%H%M%S)"
    mv "$old" "$bak"
    echo "  backup  $old -> $bak (moved to $new)"
  fi
}

install_obsidian() {
  echo "==> Obsidian"
  if [[ -d "$OBSIDIAN_VAULT/.obsidian" ]]; then
    mkdir -p "$OBSIDIAN_VAULT/.obsidian/themes"
    place "$THEMES/obsidian/Artificer" "$OBSIDIAN_VAULT/.obsidian/themes/Artificer"
  else
    echo "  skip    no Obsidian vault at $OBSIDIAN_VAULT"
    echo "          set ARTIFICER_OBSIDIAN_VAULT to override, or skip Obsidian."
  fi
}

if [[ "$only" == "obsidian" ]]; then
  install_obsidian
  echo ""
  echo "Done. Reload Obsidian to pick up the change."
  exit 0
fi

echo "==> VS Code"
mkdir -p "$(dirname "$VSCODE_EXT")"
place "$THEMES/vscode" "$VSCODE_EXT"

echo "==> Ghostty"
mkdir -p "$GHOSTTY_DIR"
place "$THEMES/ghostty/artificer-dark"  "$GHOSTTY_DIR/artificer-dark"
place "$THEMES/ghostty/artificer-light" "$GHOSTTY_DIR/artificer-light"
# The same file lands twice on purpose: Ghostty itself resolves a theme by
# FILENAME ('theme = artificer-dark'), but cmux resolves the Ghostty theme it
# embeds by DISPLAY NAME ('Artificer Dark') — see themes/README.md § cmux. One
# naming scheme would break whichever consumer didn't get it.
place "$THEMES/ghostty/artificer-dark"  "$GHOSTTY_DIR/Artificer Dark"
place "$THEMES/ghostty/artificer-light" "$GHOSTTY_DIR/Artificer Light"

echo "==> Claude Code"
mkdir -p "$CLAUDE_DIR" "$CLAUDE_REFERENCE_DIR"
place "$THEMES/claude-code/artificer-dark.json"  "$CLAUDE_DIR/artificer-dark.json"
place "$THEMES/claude-code/artificer-light.json" "$CLAUDE_DIR/artificer-light.json"
place "$THEMES/claude-code/reference/theme.schema.json"  "$CLAUDE_REFERENCE_DIR/theme.schema.json"
place "$THEMES/claude-code/reference/THEME-REFERENCE.md" "$CLAUDE_REFERENCE_DIR/THEME-REFERENCE.md"
for claude_moved in theme.schema.json THEME-REFERENCE.md; do
  retire_moved "$CLAUDE_DIR/$claude_moved" "$THEMES/claude-code/$claude_moved" "$CLAUDE_REFERENCE_DIR/$claude_moved"
done

echo "==> Claude Code commands"
if [[ -d "$COMMANDS" ]]; then
  mkdir -p "$CLAUDE_COMMANDS_DIR"
  for cmd in "$COMMANDS"/*.md; do
    [[ -e "$cmd" ]] || continue
    place "$cmd" "$CLAUDE_COMMANDS_DIR/$(basename "$cmd")"
  done
else
  echo "  skip    no commands/ directory in repo"
fi

echo "==> Helix"
mkdir -p "$HELIX_DIR"
place "$THEMES/helix/artificer-dark.toml"         "$HELIX_DIR/artificer-dark.toml"
place "$THEMES/helix/artificer-light.toml"        "$HELIX_DIR/artificer-light.toml"
place "$THEMES/helix/artificer-dark-opaque.toml"  "$HELIX_DIR/artificer-dark-opaque.toml"
place "$THEMES/helix/artificer-light-opaque.toml" "$HELIX_DIR/artificer-light-opaque.toml"

echo "==> Neovim"
# The mkdir is load-bearing on a green-field machine: ~/.config/nvim/colors is
# a brand-new subtree, and place()'s cp would fail under `set -euo pipefail`
# and abort the whole install.
mkdir -p "$NVIM_DIR"
place "$THEMES/neovim/colors/artificer.lua" "$NVIM_DIR/artificer.lua"

echo "==> Vim"
mkdir -p "$VIM_DIR"
place "$THEMES/vim/colors/artificer-dark.vim"  "$VIM_DIR/artificer-dark.vim"
place "$THEMES/vim/colors/artificer-light.vim" "$VIM_DIR/artificer-light.vim"

echo "==> glamour"
mkdir -p "$GLAMOUR_DIR"
place "$THEMES/glamour/artificer-dark.json"  "$GLAMOUR_DIR/artificer-dark.json"
place "$THEMES/glamour/artificer-light.json" "$GLAMOUR_DIR/artificer-light.json"

echo "==> gum"
mkdir -p "$GUM_DIR"
place "$THEMES/gum/artificer-dark.sh"  "$GUM_DIR/artificer-dark.sh"
place "$THEMES/gum/artificer-light.sh" "$GUM_DIR/artificer-light.sh"

echo "==> fzf"
mkdir -p "$FZF_DIR"
place "$THEMES/fzf/artificer-dark.sh"  "$FZF_DIR/artificer-dark.sh"
place "$THEMES/fzf/artificer-light.sh" "$FZF_DIR/artificer-light.sh"

echo "==> eza"
mkdir -p "$EZA_DIR"
place "$THEMES/eza/artificer-dark.sh"  "$EZA_DIR/artificer-dark.sh"
place "$THEMES/eza/artificer-light.sh" "$EZA_DIR/artificer-light.sh"

echo "==> bat"
mkdir -p "$BAT_DIR"
place "$THEMES/bat/artificer-dark.tmTheme"  "$BAT_DIR/artificer-dark.tmTheme"
place "$THEMES/bat/artificer-light.tmTheme" "$BAT_DIR/artificer-light.tmTheme"
# bat/delta (syntect) compile themes into a binary cache at install time, not
# at load time, so a fresh drop-in is invisible until this runs.
if command -v bat >/dev/null 2>&1; then
  # stdout only — stderr carries the parse error when a theme is rejected, and
  # swallowing it turns a broken plist into a bare "warn" with no reason.
  bat cache --build >/dev/null || echo "  warn    'bat cache' failed to rebuild — run it manually"
else
  echo "  skip    bat not installed — run 'bat cache' after installing it"
fi

echo "==> codex"
mkdir -p "$CODEX_DIR"
place "$THEMES/codex/artificer-dark.tmTheme"  "$CODEX_DIR/artificer-dark.tmTheme"
place "$THEMES/codex/artificer-light.tmTheme" "$CODEX_DIR/artificer-light.tmTheme"

echo "==> Zed"
# Both dirs are green-field on a fresh machine, so the mkdir is load-bearing:
# place()'s cp would fail under `set -euo pipefail` and abort the install.
mkdir -p "$ZED_DIR"
place "$THEMES/zed/artificer.json" "$ZED_DIR/artificer.json"

echo "==> WezTerm"
mkdir -p "$WEZTERM_DIR"
place "$THEMES/wezterm/artificer-dark.toml"  "$WEZTERM_DIR/artificer-dark.toml"
place "$THEMES/wezterm/artificer-light.toml" "$WEZTERM_DIR/artificer-light.toml"
# The frame module sits next to wezterm.lua (Lua require resolves there), not in colors/.
place "$THEMES/wezterm/artificer-window-frame.lua" "$HOME/.config/wezterm/artificer-window-frame.lua"

echo "==> herdr-app"
mkdir -p "$HERDR_APP_DIR"
# herdr-app 0.1.9 re-reads a theme file only when its settings change, not when
# the active theme's file does (src/window.rs apply_look), so a running app
# keeps the old colors until restarted. Say so only when a file really changes.
# A link this repo already owns changes on `npm run build:themes`, not here, so
# a --symlink re-run cannot see the change; it gets a standing hint instead.
herdr_app_changed=0
herdr_app_linked=0
for herdr_app_theme in artificer-dark.json artificer-light.json; do
  herdr_app_src="$THEMES/herdr-app/$herdr_app_theme"
  herdr_app_dst="$HERDR_APP_DIR/$herdr_app_theme"
  if [[ -e "$herdr_app_dst" && ! -L "$herdr_app_dst" ]] && ! cmp -s "$herdr_app_src" "$herdr_app_dst"; then
    herdr_app_changed=1
  elif [[ "$mode" == "symlink" && -L "$herdr_app_dst" ]] && ! is_foreign_link "$herdr_app_dst" "$herdr_app_src"; then
    herdr_app_linked=1
  fi
  place "$herdr_app_src" "$herdr_app_dst"
done
if [[ "$herdr_app_changed" == 1 ]]; then
  echo "  note    a running herdr-app keeps the old theme until you quit and reopen it"
elif [[ "$herdr_app_linked" == 1 ]]; then
  echo "  note    linked themes change on rebuild; quit and reopen herdr-app to see a rebuild"
fi

echo "==> tmux"
mkdir -p "$TMUX_DIR"
place "$THEMES/tmux/artificer-dark.conf"  "$TMUX_DIR/artificer-dark.conf"
place "$THEMES/tmux/artificer-light.conf" "$TMUX_DIR/artificer-light.conf"

echo "==> gitmux"
mkdir -p "$GITMUX_DIR"
place "$THEMES/gitmux/artificer.yml" "$GITMUX_DIR/gitmux.yml"

install_obsidian

cat <<'EOF'

Done. Activate:
  VS Code     fully quit and relaunch, then pick from Cmd+K Cmd+T
  Ghostty     set 'theme = artificer-dark' in ~/.config/ghostty/config
              (or 'theme = light:artificer-light,dark:artificer-dark')
              reload with cmd+shift+,
              cmux picks it up as "Artificer Dark" / "Artificer Light"
  Claude Code /theme inside any session, or set "theme" in ~/.claude/settings.json
  Commands    /<command-name> inside any Claude Code session
  Helix       theme = "artificer-dark" in ~/.config/helix/config.toml
              (:theme artificer-dark to reload live)
  neovim      :colorscheme artificer  (needs termguicolors; set background
              BEFORE the colorscheme, and re-run it after changing background)
  vim         add 'set termguicolors', 'syntax on' and 'colorscheme artificer-dark'
              to ~/.vimrc
  glamour     export GLAMOUR_STYLE="$HOME/.config/glamour/artificer-dark.json"
  gum         add '. ~/.config/gum/artificer-dark.sh' to ~/.zshenv
  fzf         add '. ~/.config/fzf/artificer-dark.sh' to ~/.zshrc, then compose
              FZF_DEFAULT_OPTS="$ARTIFICER_FZF_COLORS" (the fragment exports the
              colours only, so your own options survive)
  eza         add '. ~/.config/eza/artificer-dark.sh' to ~/.zshrc
  bat         --theme=artificer-dark, or 'theme = "artificer-dark"' in
              ~/.config/bat/config; confirm with 'bat --list-themes'
  delta       'syntax-theme = artificer-dark' in the [delta] section of
              ~/.gitconfig (delta reads bat's theme registry, same cache)
  codex       'theme = "artificer-dark"' under [tui] in ~/.codex/config.toml
  Zed         "theme": {"mode": "system", "light": "Artificer Light",
              "dark": "Artificer Dark"} in ~/.config/zed/settings.json
              (drop-ins do not hot-reload reliably — restart Zed)
  WezTerm     config.color_scheme = "Artificer Dark" in ~/.config/wezterm/wezterm.lua
              — select by that NAME, not the filename, or it silently fails to
              load; the fancy tab bar needs a window_frame block (themes/README.md)
  herdr-app   "theme": {"light": "artificer-light", "dark": "artificer-dark"} in
              settings.json in herdr-app's home (~/.config/herdr-app unless
              HERDR_APP_HOME or XDG_CONFIG_HOME says otherwise). Picking a
              theme in Settings writes it to the shown layout instead, which
              then wins over settings.json. After an update, quit and reopen
              the app: it does not redraw an edited theme file
  tmux        add 'source-file ~/.config/tmux/artificer-dark.conf' to ~/.tmux.conf
  gitmux      already referenced by gitmux.yml path convention
  Obsidian    Settings → Appearance → Themes → Artificer

These are copies, so a repo change does NOT reach them until you re-run
./install.sh. Run ./install.sh --verify to see what has drifted and how.
EOF
