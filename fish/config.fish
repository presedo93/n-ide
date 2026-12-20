if status is-interactive
    command -sq wt; and wt config shell init fish | source
end

alias ...='cd ../..'
alias ....='cd ../../..'
alias .....='cd ../../../..'
alias ......='cd ../../../../..'
alias n='nvim'
alias lg='lazygit'
alias ls='eza --icons=always --color=always'
alias codex='codex --no-daemon --sandbox danger-full-access --ask-for-approval never'
alias claude='claude --dangerously-skip-permissions'
alias agy='agy --dangerously-skip-permissions'

set -gx EDITOR nvim

starship init fish | source

fish_add_path -g ~/.local/bin

if set -q IDE_PRIVATE[1]; and test -n "$IDE_PRIVATE"
    set -l private_config "$IDE_PRIVATE/fish/config.fish"
    if test -f "$private_config"
        source "$private_config"
    end
end

if test -f "$__fish_config_dir/config.local.fish"
    source "$__fish_config_dir/config.local.fish"
end
