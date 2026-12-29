" Artificer Light — Vim colorscheme
"
" Drop in: ~/.vim/colors/artificer-light.vim
" Then, in ~/.vimrc:
"
"     set termguicolors
"     syntax on
"     colorscheme artificer-light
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

set background=light
highlight clear
if exists('syntax_on')
  syntax reset
endif
let g:colors_name = 'artificer-light'

if !has('gui_running') && !(exists('+termguicolors') && &termguicolors) && &t_Co < 256
  finish
endif

" ── Editor plane ───────────────────────────────────────────────────────
if has('gui_running') || get(g:, 'artificer_opaque', 0)
  hi Normal guifg=#20203e guibg=#f0e2cd guisp=NONE gui=NONE ctermfg=235 ctermbg=254 cterm=NONE
else
  hi Normal guifg=#20203e guibg=NONE guisp=NONE gui=NONE ctermfg=235 ctermbg=NONE cterm=NONE
endif
" Vim can re-guess 'background' when Normal gets a cterm color.
set background=light

hi Cursor guifg=#f0e2cd guibg=#714b14 guisp=NONE gui=NONE ctermfg=254 ctermbg=58 cterm=NONE
hi! link lCursor Cursor
hi CursorLine guifg=NONE guibg=#f7eddd guisp=NONE gui=NONE ctermfg=NONE ctermbg=255 cterm=NONE
hi! link CursorColumn CursorLine
hi! link ColorColumn CursorLine
" Line numbers recede on purpose; the one you read is the current line's.
hi LineNr guifg=#8a8070 guibg=NONE guisp=NONE gui=NONE ctermfg=244 ctermbg=NONE cterm=NONE
hi! link LineNrAbove LineNr
hi! link LineNrBelow LineNr
hi! link SignColumn LineNr
hi! link FoldColumn LineNr
hi! link CursorLineFold LineNr
hi! link CursorLineSign LineNr
hi CursorLineNr guifg=#20203e guibg=NONE guisp=NONE gui=bold ctermfg=235 ctermbg=NONE cterm=bold
hi VertSplit guifg=#ceb27e guibg=NONE guisp=NONE gui=NONE ctermfg=180 ctermbg=NONE cterm=NONE
hi Folded guifg=#4a3d30 guibg=#f7eddd guisp=NONE gui=NONE ctermfg=238 ctermbg=255 cterm=NONE
hi Conceal guifg=#8a8070 guibg=NONE guisp=NONE gui=NONE ctermfg=244 ctermbg=NONE cterm=NONE
hi! link NonText Conceal
hi! link SpecialKey Conceal
hi! link EndOfBuffer Conceal
hi Title guifg=#714b14 guibg=NONE guisp=NONE gui=bold ctermfg=58 ctermbg=NONE cterm=bold
hi Directory guifg=#2e4a5a guibg=NONE guisp=NONE gui=NONE ctermfg=238 ctermbg=NONE cterm=NONE

" ── Selection and search ───────────────────────────────────────────────
hi Visual guifg=NONE guibg=#d9c5a2 guisp=NONE gui=NONE ctermfg=NONE ctermbg=187 cterm=NONE
hi! link VisualNOS Visual
hi Search guifg=#20203e guibg=#cdb68c guisp=NONE gui=NONE ctermfg=235 ctermbg=180 cterm=NONE
hi CurSearch guifg=#20203e guibg=#dbbb6f guisp=NONE gui=bold ctermfg=235 ctermbg=179 cterm=bold
hi! link IncSearch CurSearch
hi MatchParen guifg=#573606 guibg=NONE guisp=#714b14 gui=bold,underline ctermfg=237 ctermbg=NONE cterm=bold,underline
hi QuickFixLine guifg=NONE guibg=#f7eddd guisp=NONE gui=NONE ctermfg=NONE ctermbg=255 cterm=NONE

" ── Menus, bars and messages ───────────────────────────────────────────
hi Pmenu guifg=#20203e guibg=#f7eddd guisp=NONE gui=NONE ctermfg=235 ctermbg=255 cterm=NONE
hi! link MessageWindow Pmenu
hi! link PopupNotification Pmenu
hi PmenuKind guifg=#4a3d30 guibg=#f7eddd guisp=NONE gui=NONE ctermfg=238 ctermbg=255 cterm=NONE
hi! link PmenuExtra PmenuKind
hi PmenuMatch guifg=#20203e guibg=#f7eddd guisp=NONE gui=bold,underline ctermfg=235 ctermbg=255 cterm=bold,underline
hi PmenuSel guifg=#20203e guibg=#dbbb6f guisp=NONE gui=bold ctermfg=235 ctermbg=179 cterm=bold
hi! link PmenuKindSel PmenuSel
hi! link PmenuExtraSel PmenuSel
hi! link PmenuMatchSel PmenuSel
hi! link PopupSelected PmenuSel
hi! link WildMenu PmenuSel
hi PmenuSbar guifg=NONE guibg=#f7eddd guisp=NONE gui=NONE ctermfg=NONE ctermbg=255 cterm=NONE
hi PmenuThumb guifg=NONE guibg=#a78652 guisp=NONE gui=NONE ctermfg=NONE ctermbg=137 cterm=NONE
hi PmenuShadow guifg=#8a8070 guibg=#dfccae guisp=NONE gui=NONE ctermfg=244 ctermbg=187 cterm=NONE
hi StatusLine guifg=#20203e guibg=#d9c5a2 guisp=NONE gui=bold ctermfg=235 ctermbg=187 cterm=bold
hi StatusLineNC guifg=#4a3d30 guibg=#f7eddd guisp=NONE gui=NONE ctermfg=238 ctermbg=255 cterm=NONE
hi! link StatusLineTerm StatusLine
hi! link ToolbarButton StatusLine
hi! link StatusLineTermNC StatusLineNC
hi! link TabLine StatusLineNC
hi! link TabLineFill StatusLineNC
hi! link ToolbarLine StatusLineNC
hi TabLineSel guifg=#20203e guibg=NONE guisp=NONE gui=bold ctermfg=235 ctermbg=NONE cterm=bold
hi ModeMsg guifg=#4a3d30 guibg=NONE guisp=NONE gui=bold ctermfg=238 ctermbg=NONE cterm=bold
hi MoreMsg guifg=#714b14 guibg=NONE guisp=NONE gui=NONE ctermfg=58 ctermbg=NONE cterm=NONE
hi! link Question MoreMsg
hi ErrorMsg guifg=#8a2418 guibg=NONE guisp=NONE gui=NONE ctermfg=88 ctermbg=NONE cterm=NONE
hi WarningMsg guifg=#a04500 guibg=NONE guisp=NONE gui=NONE ctermfg=130 ctermbg=NONE cterm=NONE

" ── Spelling · the underline carries the color; in 256 colors the word does
hi SpellBad guifg=NONE guibg=NONE guisp=#8a2418 gui=undercurl ctermfg=88 ctermbg=NONE cterm=undercurl
hi SpellCap guifg=NONE guibg=NONE guisp=#a04500 gui=undercurl ctermfg=130 ctermbg=NONE cterm=undercurl
hi SpellLocal guifg=NONE guibg=NONE guisp=#2f5f5d gui=undercurl ctermfg=23 ctermbg=NONE cterm=undercurl
hi SpellRare guifg=NONE guibg=NONE guisp=#5a35b0 gui=undercurl ctermfg=55 ctermbg=NONE cterm=undercurl

" ── Syntax · $roles.syntax ─────────────────────────────────────────────
hi Comment guifg=#4a5c69 guibg=NONE guisp=NONE gui=NONE ctermfg=240 ctermbg=NONE cterm=NONE
hi Constant guifg=#a04500 guibg=NONE guisp=NONE gui=NONE ctermfg=130 ctermbg=NONE cterm=NONE
hi! link Character Constant
hi! link Number Constant
hi! link Boolean Constant
hi! link Float Constant
hi String guifg=#2f6545 guibg=NONE guisp=NONE gui=NONE ctermfg=23 ctermbg=NONE cterm=NONE
hi Identifier guifg=#20203e guibg=NONE guisp=NONE gui=NONE ctermfg=235 ctermbg=NONE cterm=NONE
hi Function guifg=#714b14 guibg=NONE guisp=NONE gui=NONE ctermfg=58 ctermbg=NONE cterm=NONE
hi Statement guifg=#5a35b0 guibg=NONE guisp=NONE gui=NONE ctermfg=55 ctermbg=NONE cterm=NONE
hi! link Conditional Statement
hi! link Repeat Statement
hi! link Label Statement
hi! link Keyword Statement
hi! link Exception Statement
hi Operator guifg=#4a5c69 guibg=NONE guisp=NONE gui=NONE ctermfg=240 ctermbg=NONE cterm=NONE
hi! link Delimiter Operator
hi PreProc guifg=#5a35b0 guibg=NONE guisp=NONE gui=NONE ctermfg=55 ctermbg=NONE cterm=NONE
hi! link Include PreProc
hi! link Define PreProc
hi! link Macro PreProc
hi! link PreCondit PreProc
hi Type guifg=#573606 guibg=NONE guisp=NONE gui=NONE ctermfg=237 ctermbg=NONE cterm=NONE
hi! link StorageClass Type
hi! link Structure Type
hi! link Typedef Type
hi Special guifg=#a04500 guibg=NONE guisp=NONE gui=NONE ctermfg=130 ctermbg=NONE cterm=NONE
hi! link SpecialChar Special
hi! link SpecialComment Special
hi! link Debug Special
hi Tag guifg=#a04540 guibg=NONE guisp=NONE gui=NONE ctermfg=131 ctermbg=NONE cterm=NONE
hi Underlined guifg=#714b14 guibg=NONE guisp=#714b14 gui=underline ctermfg=58 ctermbg=NONE cterm=underline
hi Ignore guifg=#8a8070 guibg=NONE guisp=NONE gui=NONE ctermfg=244 ctermbg=NONE cterm=NONE
hi Error guifg=#a04540 guibg=NONE guisp=NONE gui=NONE ctermfg=131 ctermbg=NONE cterm=NONE
hi Todo guifg=#20203e guibg=#e0a5ab guisp=NONE gui=bold ctermfg=235 ctermbg=181 cterm=bold

" ── Diff · text color, so no painted bands on the terminal canvas ──────
hi DiffAdd guifg=#2a5a3a guibg=NONE guisp=NONE gui=NONE ctermfg=23 ctermbg=NONE cterm=NONE
hi DiffChange guifg=#a04500 guibg=NONE guisp=NONE gui=NONE ctermfg=130 ctermbg=NONE cterm=NONE
hi DiffDelete guifg=#8a2418 guibg=NONE guisp=NONE gui=NONE ctermfg=88 ctermbg=NONE cterm=NONE
hi DiffText guifg=#20203e guibg=#f7eddd guisp=NONE gui=bold,underline ctermfg=235 ctermbg=255 cterm=bold,underline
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
hi markdownLinkText guifg=#714b14 guibg=NONE guisp=NONE gui=NONE ctermfg=58 ctermbg=NONE cterm=NONE
hi! link markdownId markdownLinkText
hi! link markdownIdDeclaration markdownLinkText
hi! link markdownFootnote markdownLinkText
hi! link markdownFootnoteDefinition markdownLinkText
hi! link markdownUrl Underlined
hi! link markdownAutomaticLink Underlined
hi! link markdownCode String
hi! link markdownCodeBlock String
hi! link markdownUrlTitle String
hi markdownBlockquote guifg=#4a3d30 guibg=NONE guisp=NONE gui=italic ctermfg=238 ctermbg=NONE cterm=italic
hi markdownBold guifg=#20203e guibg=NONE guisp=NONE gui=bold ctermfg=235 ctermbg=NONE cterm=bold
hi markdownItalic guifg=#20203e guibg=NONE guisp=NONE gui=italic ctermfg=235 ctermbg=NONE cterm=italic
hi markdownBoldItalic guifg=#20203e guibg=NONE guisp=NONE gui=bold,italic ctermfg=235 ctermbg=NONE cterm=bold,italic
hi markdownStrike guifg=NONE guibg=NONE guisp=NONE gui=strikethrough ctermfg=NONE ctermbg=NONE cterm=strikethrough

" ── :terminal · the shared sixteen slots ───────────────────────────────
let g:terminal_ansi_colors = ['#f0e2cd', '#8a2418', '#2a5a3a', '#714b14', '#924753', '#4a25a0', '#2f5f5d', '#20203e', '#8a8070', '#a04540', '#2f6545', '#573606', '#74303c', '#5a35b0', '#3a6a68', '#20203e']
