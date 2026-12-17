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
alias codex='codex --sandbox danger-full-access --ask-for-approval never'

set -gx EDITOR nvim

starship init fish | source

fish_add_path -g ~/.local/bin

if set -q IDE_PRIVATE[1]; and test -n "$IDE_PRIVATE"
    set -l private_config "$IDE_PRIVATE/fish/config.fish"
    # Older installs may already source this file from conf.d.
    if test -f "$private_config"; and not test "$private_config" -ef "$__fish_config_dir/conf.d/private.fish"
        source "$private_config"
    end
end

if test -f "$__fish_config_dir/config.local.fish"
    source "$__fish_config_dir/config.local.fish"
end
