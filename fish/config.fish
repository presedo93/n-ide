if status is-interactive
    # Commands to run in interactive sessions can go here
end

alias n='nvim'
alias lg='lazygit'
alias ls='eza --icons=always --color=always'
alias codex='codex --sandbox danger-full-access --ask-for-approval never'

set -gx EDITOR nvim

starship init fish | source

# Added by Antigravity CLI installer
set -gx PATH "/Users/presedo/.local/bin" $PATH
