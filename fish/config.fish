if status is-interactive
    command -sq wt; and wt config shell init fish | source
end

alias n='nvim'
alias lg='lazygit'
alias ls='eza --icons=always --color=always'
alias codex='codex --sandbox danger-full-access --ask-for-approval never'

set -gx EDITOR nvim

starship init fish | source

fish_add_path -g ~/.local/bin
