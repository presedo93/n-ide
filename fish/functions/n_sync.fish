function n_sync --description "Sync public, Matt Pocock and IDE_PRIVATE Fish configs and AI skills"
    set -l do_update 0
    for arg in $argv
        switch $arg
            case --update -u
                set do_update 1
            case '*'
                echo "usage: n_sync [--update]" >&2
                return 1
        end
    end

    set -l script_file (path resolve (status current-filename))
    set -l ide_root (path dirname (path dirname (path dirname "$script_file")))
    set -l agents_md "$ide_root/ai/AGENTS.md"
    set -l public_skills_dir "$ide_root/ai/skills"

    if not test -f "$agents_md"
        echo "n_sync: missing $agents_md" >&2
        return 1
    end

    set -l has_private 0
    set -l private_root ""
    if set -q IDE_PRIVATE; and test -n "$IDE_PRIVATE"
        if test -d "$IDE_PRIVATE"
            set has_private 1
            set private_root (path resolve "$IDE_PRIVATE")
        else
            echo "n_sync: warning: IDE_PRIVATE not found ($IDE_PRIVATE)" >&2
        end
    end

    # Fish functions and legacy private conf.d link
    set -l fish_fn_dir "$__fish_config_dir/functions"
    mkdir -p "$fish_fn_dir"; or return 1

    for entry in "$fish_fn_dir"/*
        if test -L "$entry"; and not test -e "$entry"
            test (readlink "$entry") = "$ide_root/fish/functions/"(path basename "$entry"); or continue
            command rm -f "$entry"
        end
    end

    set -l public_fn_count 0
    for fn_file in "$ide_root"/fish/functions/*.fish
        ln -sfn "$fn_file" "$fish_fn_dir/"(path basename "$fn_file"); or return 1
        set public_fn_count (math $public_fn_count + 1)
    end

    set -l private_functions
    if test $has_private -eq 1
        set private_functions "$private_root"/fish/functions/*.fish
    end
    _n_sync_private "$fish_fn_dir" $private_functions; or return 1

    set -l legacy_private_conf "$__fish_config_dir/conf.d/private.fish"
    if test -L "$legacy_private_conf"; and string match -q '/*/fish/config.fish' -- (readlink "$legacy_private_conf")
        command rm -f "$legacy_private_conf"; or return 1
    end

    # AI rules and skills
    set -l matt_repo "https://github.com/mattpocock/skills.git"
    set -l matt_dir "$HOME/.local/share/n-ide/mattpocock-skills"
    set -l matt_status cached
    if not test -d "$matt_dir/.git"
        mkdir -p (path dirname "$matt_dir"); or return 1
        git clone --depth 1 "$matt_repo" "$matt_dir"; or return 1
        set matt_status cloned
    else if test $do_update -eq 1
        git -C "$matt_dir" fetch --depth 1 origin HEAD; and git -C "$matt_dir" reset --hard FETCH_HEAD; or return 1
        set matt_status updated
    end

    set -l matt_skills
    set -l matt_names
    for bucket in engineering productivity
        if test -d "$matt_dir/skills/$bucket"
            for skill_md in "$matt_dir/skills/$bucket"/*/SKILL.md
                set -l skill_dir (path dirname "$skill_md")
                set -a matt_skills "$skill_dir"
                set -a matt_names (path basename "$skill_dir")
            end
        end
    end

    set -l public_skills
    set -l public_names
    set -l public_overrides
    if test -d "$public_skills_dir"
        for skill_md in "$public_skills_dir"/*/SKILL.md
            set -l skill_dir (path dirname "$skill_md")
            set -l skill_name (path basename "$skill_dir")
            set -a public_skills "$skill_dir"
            set -a public_names "$skill_name"
            if contains -- "$skill_name" $matt_names
                set -a public_overrides "$skill_name"
            end
        end
    end

    set -l private_skills_dir ""
    set -l private_skills
    set -l private_overrides
    if test $has_private -eq 1
        if test -d "$private_root/ai/skills"
            set private_skills_dir "$private_root/ai/skills"
        else if test -d "$private_root/skills"
            set private_skills_dir "$private_root/skills"
        end

        if test -n "$private_skills_dir"
            for skill_md in "$private_skills_dir"/*/SKILL.md
                set -l skill_dir (path dirname "$skill_md")
                set -l skill_name (path basename "$skill_dir")
                set -a private_skills "$skill_dir"
                if contains -- "$skill_name" $public_names; or contains -- "$skill_name" $matt_names
                    set -a private_overrides "$skill_name"
                end
            end
        end
    end

    set -l synced
    set -l skipped

    set -l targets \
        "claude|$HOME/.claude/CLAUDE.md|$HOME/.claude/skills" \
        "codex|$HOME/.codex/AGENTS.md|$HOME/.codex/skills" \
        "pi|$HOME/.pi/agent/AGENTS.md|$HOME/.pi/agent/skills" \
        "agy|$HOME/.gemini/config/AGENTS.md|$HOME/.gemini/config/skills"

    for spec in $targets
        set -l parts (string split "|" -- "$spec")
        set -l name $parts[1]
        set -l rules_target $parts[2]
        set -l skills_dir $parts[3]

        set -l installed 0
        switch $name
            case claude
                if command -sq claude; or test -d "$HOME/.claude"
                    set installed 1
                end
            case codex
                if command -sq codex; or test -d "$HOME/.codex"
                    set installed 1
                end
            case pi
                if command -sq pi; or test -d "$HOME/.pi"
                    set installed 1
                end
            case agy
                if command -sq agy; or test -d "$HOME/.gemini/antigravity-cli"; or test -d "$HOME/.gemini/config"
                    set installed 1
                end
        end

        if test $installed -eq 0
            set -a skipped "$name"
            continue
        end

        mkdir -p "$skills_dir"; or return 1
        ln -sfn "$agents_md" "$rules_target"; or return 1

        for entry in "$skills_dir"/*
            if test -L "$entry"
                set -l link_target (readlink "$entry")
                if not test -e "$entry"; and test "$link_target" = "$public_skills_dir/"(path basename "$entry")
                    command rm -f "$entry"
                else if string match -q "$matt_dir/*" -- "$link_target"
                    command rm -f "$entry"
                end
            end
        end

        for skill_dir in $matt_skills
            set -l skill_name (path basename "$skill_dir")
            ln -sfn "$skill_dir" "$skills_dir/$skill_name"; or return 1
        end

        for skill_dir in $public_skills
            set -l skill_name (path basename "$skill_dir")
            ln -sfn "$skill_dir" "$skills_dir/$skill_name"; or return 1
        end

        _n_sync_private "$skills_dir" $private_skills; or return 1

        set -a synced "$name"
    end

    set -l private_note "IDE_PRIVATE not set"
    if test $has_private -eq 1
        set private_note "$private_root"
    else if set -q IDE_PRIVATE; and test -n "$IDE_PRIVATE"
        set private_note "$IDE_PRIVATE (missing)"
    end

    echo "n_sync: $private_note"
    echo "  fish: $public_fn_count public, "(count $private_functions)" private functions"
    echo "  ai: "(count $matt_skills)" mattpocock ($matt_status), "(count $public_skills)" public, "(count $private_skills)" private skills"
    if test (count $public_overrides) -gt 0
        echo "  overrides (public over mattpocock): "(string join ", " $public_overrides)
    end
    if test (count $private_overrides) -gt 0
        echo "  overrides (private wins): "(string join ", " $private_overrides)
    end
    if test (count $synced) -gt 0
        echo "  agents synced: "(string join ", " $synced)
    else
        echo "  agents synced: none"
    end
    if test (count $skipped) -gt 0
        echo "  agents skipped: "(string join ", " $skipped)
    end
end

function _n_sync_private
    set -l dest $argv[1]
    set -e argv[1]
    set -l manifest "$dest/.n_sync-private"

    if not set -q argv[1]; and not test -f "$manifest"
        return 0
    end

    # Only retire links that still point to the exact source we installed.
    if test -f "$manifest"
        while read -z source_path
            contains -- "$source_path" $argv; and continue
            set -l link "$dest/"(path basename "$source_path")
            if test -L "$link"; and test (readlink "$link") = "$source_path"
                command rm "$link"; or return 1
            end
        end <"$manifest"
    end

    if not set -q argv[1]
        command rm -f "$manifest"
        return $status
    end

    for source_path in $argv
        ln -sfn "$source_path" "$dest/"(path basename "$source_path"); or return 1
    end
    set -l tmp (mktemp "$manifest.XXXXXX"); or return 1
    printf '%s\0' $argv >"$tmp"; and mv -f "$tmp" "$manifest"; and return 0
    command rm -f "$tmp"
    return 1
end
