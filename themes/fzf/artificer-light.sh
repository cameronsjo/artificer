# Artificer · Light — fzf colours
# Source this from ~/.zshrc, then COMPOSE the options around it:
#
#   FZF_DEFAULT_OPTS="$ARTIFICER_FZF_COLORS${TMUX:+ --tmux 80%}"
#
# This fragment exports the colours only. Exporting FZF_DEFAULT_OPTS here would
# race your own assignment and drop one side or the other.
#
# Generated from themes/_palette.json — edit there + re-run build.mjs.
# No bg: slot, so the terminal canvas shows through (ADR 0036).

export ARTIFICER_FZF_COLORS="--color=fg:#20203e,fg+:#20203e,bg+:#fdfaf3,hl:#714b14,hl+:#573606,pointer:#714b14,marker:#2a5a3a,prompt:#5a35b0,info:#4a5c69,border:#ceb27e,spinner:#714b14,header:#2f5f5d"