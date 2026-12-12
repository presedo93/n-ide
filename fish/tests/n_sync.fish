set -l root (path resolve (status dirname)/../..)
set -l sandbox (mktemp -d); or exit 1
set -gx HOME "$sandbox/test home"
set -gx XDG_CONFIG_HOME "$HOME/config"
set -gx GIT_ALLOW_PROTOCOL file

function check_sync
    set -l cache "$HOME/.local/share/n-ide/mattpocock-skills"
    set -l functions "$XDG_CONFIG_HOME/fish/functions"
    set -l skills "$HOME/.codex/skills"
    set -l private "$HOME/work repo"
    mkdir -p "$cache/.git" "$skills" "$private/fish/functions" "$private/ai/skills"/{custom,prove,manual,local}
    or return 1
    touch "$private/fish/functions/work.fish" "$private/ai/skills"/{custom,prove,manual,local}/SKILL.md
    or return 1

    set -gx IDE_PRIVATE "$private"
    fish -N -c 'source fish/functions/n_sync.fish; n_sync'; or return 1
    test "$functions/work.fish" -ef "$private/fish/functions/work.fish"; or return 1
    test "$skills/prove" -ef "$private/ai/skills/prove"; or return 1
    test "$skills/custom" -ef "$private/ai/skills/custom"; or return 1

    rm "$skills/local"; and touch "$skills/local"; or return 1
    ln -sfn "$HOME/replacement" "$skills/manual"; or return 1
    ln -s "$private/ai/skills/custom" "$skills/other"; or return 1
    set -eg IDE_PRIVATE
    fish -N -c 'source fish/functions/n_sync.fish; n_sync'; or return 1
    not test -L "$functions/work.fish"; or return 1
    not test -L "$skills/custom"; or return 1
    test "$skills/prove" -ef ai/skills/prove; or return 1
    test -f "$skills/local"; or return 1
    test (readlink "$skills/manual") = "$HOME/replacement"; or return 1
    test "$skills/other" -ef "$private/ai/skills/custom"; or return 1
end

cd "$root"; and check_sync
set -l result $status
rm -rf "$sandbox"
exit $result
