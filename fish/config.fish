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

if set -q IDE_PRIVATE[1]; and test -n "$IDE_PRIVATE"
    set -l work_config "$IDE_PRIVATE/fish/config.fish"
    # Older installs source this file from conf.d until the next n_sync.
    if test -f "$work_config"; and not test "$work_config" -ef "$__fish_config_dir/conf.d/private.fish"
        source "$work_config"
    end
end

if test -f "$__fish_config_dir/config.local.fish"
    source "$__fish_config_dir/config.local.fish"
end
