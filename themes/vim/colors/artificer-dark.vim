" Artificer Dark — Vim colorscheme
"
" Drop in: ~/.vim/colors/artificer-dark.vim
" Then, in ~/.vimrc:
"
"     set termguicolors
"     syntax on
"     colorscheme artificer-dark
"
" Generated from themes/_palette.json — edit there + re-run build.mjs.
"
" Needs Vim with +eval. To switch modes, load the other colorscheme; setting
" 'background' alone makes Vim drop this one.
"
" Without termguicolors each color falls back to its nearest xterm-256 match.
" Below 256 colors this file only resets to Vim's own defaults.
"
" The terminal background shows through. To paint the background instead, put
" this above the colorscheme line (gvim always paints it):
"
"     let g:artificer_opaque = 1

set background=dark
highlight clear
if exists('syntax_on')
  syntax reset
endif
let g:colors_name = 'artificer-dark'

if !has('gui_running') && !(exists('+termguicolors') && &termguicolors) && &t_Co < 256
  finish
endif

" ── Editor plane ───────────────────────────────────────────────────────
if has('gui_running') || get(g:, 'artificer_opaque', 0)
  hi Normal guifg=#e8e6e1 guibg=#292c33 guisp=NONE gui=NONE ctermfg=254 ctermbg=236 cterm=NONE
else
  hi Normal guifg=#e8e6e1 guibg=NONE guisp=NONE gui=NONE ctermfg=254 ctermbg=NONE cterm=NONE
endif
" Vim can re-guess 'background' when Normal gets a cterm color.
set background=dark

hi Cursor guifg=#292c33 guibg=#dbbb6f guisp=NONE gui=NONE ctermfg=236 ctermbg=179 cterm=NONE
hi! link lCursor Cursor
hi CursorLine guifg=NONE guibg=#3c4150 guisp=NONE gui=NONE ctermfg=NONE ctermbg=238 cterm=NONE
hi! link CursorColumn CursorLine
hi! link ColorColumn CursorLine
" Line numbers recede on purpose; the one you read is the current line's.
hi LineNr guifg=#666666 guibg=NONE guisp=NONE gui=NONE ctermfg=241 ctermbg=NONE cterm=NONE
hi! link LineNrAbove LineNr
hi! link LineNrBelow LineNr
hi! link SignColumn LineNr
hi! link FoldColumn LineNr
hi! link CursorLineFold LineNr
hi! link CursorLineSign LineNr
hi CursorLineNr guifg=#e8e6e1 guibg=NONE guisp=NONE gui=bold ctermfg=254 ctermbg=NONE cterm=bold
hi VertSplit guifg=#665a48 guibg=NONE guisp=NONE gui=NONE ctermfg=59 ctermbg=NONE cterm=NONE
hi Folded guifg=#c5c8c6 guibg=#3c4150 guisp=NONE gui=NONE ctermfg=251 ctermbg=238 cterm=NONE
hi Conceal guifg=#666666 guibg=NONE guisp=NONE gui=NONE ctermfg=241 ctermbg=NONE cterm=NONE
hi! link NonText Conceal
hi! link SpecialKey Conceal
hi! link EndOfBuffer Conceal
hi Title guifg=#dbbb6f guibg=NONE guisp=NONE gui=bold ctermfg=179 ctermbg=NONE cterm=bold
hi Directory guifg=#b8cad4 guibg=NONE guisp=NONE gui=NONE ctermfg=251 ctermbg=NONE cterm=NONE

" ── Selection and search ───────────────────────────────────────────────
hi Visual guifg=NONE guibg=#474d60 guisp=NONE gui=NONE ctermfg=NONE ctermbg=239 cterm=NONE
hi! link VisualNOS Visual
hi Search guifg=#e8e6e1 guibg=#525a70 guisp=NONE gui=NONE ctermfg=254 ctermbg=240 cterm=NONE
hi CurSearch guifg=#20203e guibg=#dbbb6f guisp=NONE gui=bold ctermfg=235 ctermbg=179 cterm=bold
hi! link IncSearch CurSearch
hi MatchParen guifg=#e3c885 guibg=NONE guisp=#dbbb6f gui=bold,underline ctermfg=186 ctermbg=NONE cterm=bold,underline
hi QuickFixLine guifg=NONE guibg=#3c4150 guisp=NONE gui=NONE ctermfg=NONE ctermbg=238 cterm=NONE

" ── Menus, bars and messages ───────────────────────────────────────────
hi Pmenu guifg=#e8e6e1 guibg=#3c4150 guisp=NONE gui=NONE ctermfg=254 ctermbg=238 cterm=NONE
hi! link MessageWindow Pmenu
hi! link PopupNotification Pmenu
hi PmenuKind guifg=#c5c8c6 guibg=#3c4150 guisp=NONE gui=NONE ctermfg=251 ctermbg=238 cterm=NONE
hi! link PmenuExtra PmenuKind
hi PmenuMatch guifg=#e8e6e1 guibg=#3c4150 guisp=NONE gui=bold,underline ctermfg=254 ctermbg=238 cterm=bold,underline
hi PmenuSel guifg=#20203e guibg=#dbbb6f guisp=NONE gui=bold ctermfg=235 ctermbg=179 cterm=bold
hi! link PmenuKindSel PmenuSel
hi! link PmenuExtraSel PmenuSel
hi! link PmenuMatchSel PmenuSel
hi! link PopupSelected PmenuSel
hi! link WildMenu PmenuSel
hi PmenuSbar guifg=NONE guibg=#3c4150 guisp=NONE gui=NONE ctermfg=NONE ctermbg=238 cterm=NONE
hi PmenuThumb guifg=NONE guibg=#9c8658 guisp=NONE gui=NONE ctermfg=NONE ctermbg=101 cterm=NONE
hi PmenuShadow guifg=#666666 guibg=#1d1f21 guisp=NONE gui=NONE ctermfg=241 ctermbg=234 cterm=NONE
hi StatusLine guifg=#e8e6e1 guibg=#474d60 guisp=NONE gui=bold ctermfg=254 ctermbg=239 cterm=bold
hi StatusLineNC guifg=#c5c8c6 guibg=#3c4150 guisp=NONE gui=NONE ctermfg=251 ctermbg=238 cterm=NONE
hi! link StatusLineTerm StatusLine
hi! link ToolbarButton StatusLine
hi! link StatusLineTermNC StatusLineNC
hi! link TabLine StatusLineNC
hi! link TabLineFill StatusLineNC
hi! link ToolbarLine StatusLineNC
hi TabLineSel guifg=#e8e6e1 guibg=NONE guisp=NONE gui=bold ctermfg=254 ctermbg=NONE cterm=bold
hi ModeMsg guifg=#c5c8c6 guibg=NONE guisp=NONE gui=bold ctermfg=251 ctermbg=NONE cterm=bold
hi MoreMsg guifg=#dbbb6f guibg=NONE guisp=NONE gui=NONE ctermfg=179 ctermbg=NONE cterm=NONE
hi! link Question MoreMsg
hi ErrorMsg guifg=#e6a8a2 guibg=NONE guisp=NONE gui=NONE ctermfg=181 ctermbg=NONE cterm=NONE
hi WarningMsg guifg=#d6936a guibg=NONE guisp=NONE gui=NONE ctermfg=173 ctermbg=NONE cterm=NONE

" ── Spelling · the underline carries the color; in 256 colors the word does
hi SpellBad guifg=NONE guibg=NONE guisp=#e6a8a2 gui=undercurl ctermfg=181 ctermbg=NONE cterm=undercurl
hi SpellCap guifg=NONE guibg=NONE guisp=#d6936a gui=undercurl ctermfg=173 ctermbg=NONE cterm=undercurl
hi SpellLocal guifg=NONE guibg=NONE guisp=#7da6a4 gui=undercurl ctermfg=109 ctermbg=NONE cterm=undercurl
hi SpellRare guifg=NONE guibg=NONE guisp=#b095e0 gui=undercurl ctermfg=140 ctermbg=NONE cterm=undercurl

" ── Syntax · $roles.syntax ─────────────────────────────────────────────
hi Comment guifg=#9aa2b3 guibg=NONE guisp=NONE gui=NONE ctermfg=247 ctermbg=NONE cterm=NONE
hi Constant guifg=#d6936a guibg=NONE guisp=NONE gui=NONE ctermfg=173 ctermbg=NONE cterm=NONE
hi! link Character Constant
hi! link Number Constant
hi! link Boolean Constant
hi! link Float Constant
hi String guifg=#7ab88c guibg=NONE guisp=NONE gui=NONE ctermfg=108 ctermbg=NONE cterm=NONE
hi Identifier guifg=#e8e6e1 guibg=NONE guisp=NONE gui=NONE ctermfg=254 ctermbg=NONE cterm=NONE
hi Function guifg=#dbbb6f guibg=NONE guisp=NONE gui=NONE ctermfg=179 ctermbg=NONE cterm=NONE
hi Statement guifg=#b095e0 guibg=NONE guisp=NONE gui=NONE ctermfg=140 ctermbg=NONE cterm=NONE
hi! link Conditional Statement
hi! link Repeat Statement
hi! link Label Statement
hi! link Keyword Statement
hi! link Exception Statement
hi Operator guifg=#9aa2b3 guibg=NONE guisp=NONE gui=NONE ctermfg=247 ctermbg=NONE cterm=NONE
hi! link Delimiter Operator
hi PreProc guifg=#b095e0 guibg=NONE guisp=NONE gui=NONE ctermfg=140 ctermbg=NONE cterm=NONE
hi! link Include PreProc
hi! link Define PreProc
hi! link Macro PreProc
hi! link PreCondit PreProc
hi Type guifg=#e3c885 guibg=NONE guisp=NONE gui=NONE ctermfg=186 ctermbg=NONE cterm=NONE
hi! link StorageClass Type
hi! link Structure Type
hi! link Typedef Type
hi Special guifg=#d6936a guibg=NONE guisp=NONE gui=NONE ctermfg=173 ctermbg=NONE cterm=NONE
hi! link SpecialChar Special
hi! link SpecialComment Special
hi! link Debug Special
hi Tag guifg=#e6a8a2 guibg=NONE guisp=NONE gui=NONE ctermfg=181 ctermbg=NONE cterm=NONE
hi Underlined guifg=#dbbb6f guibg=NONE guisp=#dbbb6f gui=underline ctermfg=179 ctermbg=NONE cterm=underline
hi Ignore guifg=#666666 guibg=NONE guisp=NONE gui=NONE ctermfg=241 ctermbg=NONE cterm=NONE
hi Error guifg=#e6a8a2 guibg=NONE guisp=NONE gui=NONE ctermfg=181 ctermbg=NONE cterm=NONE
hi Todo guifg=#20203e guibg=#c4808a guisp=NONE gui=bold ctermfg=235 ctermbg=138 cterm=bold

" ── Diff · text color, so no painted bands on the terminal canvas ──────
hi DiffAdd guifg=#6fae82 guibg=NONE guisp=NONE gui=NONE ctermfg=72 ctermbg=NONE cterm=NONE
hi DiffChange guifg=#d6936a guibg=NONE guisp=NONE gui=NONE ctermfg=173 ctermbg=NONE cterm=NONE
hi DiffDelete guifg=#e6a8a2 guibg=NONE guisp=NONE gui=NONE ctermfg=181 ctermbg=NONE cterm=NONE
hi DiffText guifg=#e8e6e1 guibg=#3c4150 guisp=NONE gui=bold,underline ctermfg=254 ctermbg=238 cterm=bold,underline
hi! link Added DiffAdd
hi! link diffAdded DiffAdd
hi! link Changed DiffChange
hi! link diffChanged DiffChange
hi! link Removed DiffDelete
hi! link diffRemoved DiffDelete

" ── HTML ───────────────────────────────────────────────────────────────
hi! link htmlTagName Tag
hi! link htmlSpecialTagName Tag
hi! link htmlArg Tag
hi! link htmlTag Delimiter
hi! link htmlEndTag Delimiter

" ── Markdown · set directly, not through Vim's html fallbacks (#392) ───
hi! link markdownH1 Title
hi! link markdownH2 Title
hi! link markdownH3 Title
hi! link markdownH4 Title
hi! link markdownH5 Title
hi! link markdownH6 Title
hi! link markdownHeadingDelimiter Delimiter
hi! link markdownHeadingRule Delimiter
hi! link markdownRule Delimiter
hi! link markdownListMarker Delimiter
hi! link markdownOrderedListMarker Delimiter
hi! link markdownLinkDelimiter Delimiter
hi! link markdownLinkTextDelimiter Delimiter
hi! link markdownIdDelimiter Delimiter
hi! link markdownUrlDelimiter Delimiter
hi! link markdownUrlTitleDelimiter Delimiter
hi! link markdownBoldDelimiter Delimiter
hi! link markdownItalicDelimiter Delimiter
hi! link markdownBoldItalicDelimiter Delimiter
hi! link markdownStrikeDelimiter Delimiter
hi! link markdownCodeDelimiter Delimiter
hi markdownLinkText guifg=#dbbb6f guibg=NONE guisp=NONE gui=NONE ctermfg=179 ctermbg=NONE cterm=NONE
hi! link markdownId markdownLinkText
hi! link markdownIdDeclaration markdownLinkText
hi! link markdownFootnote markdownLinkText
hi! link markdownFootnoteDefinition markdownLinkText
hi! link markdownUrl Underlined
hi! link markdownAutomaticLink Underlined
hi! link markdownCode String
hi! link markdownCodeBlock String
hi! link markdownUrlTitle String
hi markdownBlockquote guifg=#c5c8c6 guibg=NONE guisp=NONE gui=italic ctermfg=251 ctermbg=NONE cterm=italic
hi markdownBold guifg=#e8e6e1 guibg=NONE guisp=NONE gui=bold ctermfg=254 ctermbg=NONE cterm=bold
hi markdownItalic guifg=#e8e6e1 guibg=NONE guisp=NONE gui=italic ctermfg=254 ctermbg=NONE cterm=italic
hi markdownBoldItalic guifg=#e8e6e1 guibg=NONE guisp=NONE gui=bold,italic ctermfg=254 ctermbg=NONE cterm=bold,italic
hi markdownStrike guifg=NONE guibg=NONE guisp=NONE gui=strikethrough ctermfg=NONE ctermbg=NONE cterm=strikethrough

" ── :terminal · the shared sixteen slots ───────────────────────────────
let g:terminal_ansi_colors = ['#5f6576', '#d07a72', '#6fae82', '#dbbb6f', '#c4808a', '#9070d0', '#7da6a4', '#e8e6e1', '#9aa2b3', '#e6a8a2', '#7ab88c', '#e3c885', '#d9a6ae', '#b095e0', '#9bc1bf', '#f5ead0']
