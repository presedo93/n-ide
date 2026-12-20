function recall --description 'Resume a local CLI session in this checkout'
    argparse --max-args=0 l/list h/help -- $argv
    or return 2
    if set -q _flag_help
        echo 'Usage: recall [--list]'
        return
    end

    set -l common (git rev-parse --path-format=absolute --git-common-dir)
    or return 1
    set -l primary (path dirname "$common")
    set -l worktrees (git worktree list --porcelain -z | string split0 | string replace -f -r "^worktree " "")
    set -l parent (path dirname "$primary")
    set -l default (git symbolic-ref --quiet --short refs/remotes/origin/HEAD)
    set -l scope "$primary"
    if test "$default" = origin/(path basename "$primary"); and test "$parent" != "$HOME"
        set scope "$parent"
    end

    set -l codex_home "$HOME/.codex"
    set -l claude_home "$HOME/.claude"
    set -q CODEX_HOME; and set codex_home "$CODEX_HOME"
    set -q CLAUDE_CONFIG_DIR; and set claude_home "$CLAUDE_CONFIG_DIR"

    set -l matches
    set -l seen
    set -l prefix (string escape --style=regex "$scope")
    begin
        for db in "$codex_home"/state_*.sqlite
            __recall_query "$db" "SELECT 'codex' cli, id, cwd, updated_at stamp, git_branch branch,
                title, rollout_path transcript FROM threads
                WHERE archived = 0 AND source IN ('cli', 'vscode')"
        end
        set -l db "$HOME/.gemini/antigravity-cli/conversation_summaries.db"
        if test -f "$db"
            __recall_query "$db" "SELECT 'agy' cli, conversation_id id, substr(uri.value, 8) cwd,
                unixepoch(last_modified_time) stamp, title FROM conversation_summaries,
                json_each(workspace_uris) uri WHERE nesting_depth = 0 AND uri.value LIKE 'file:///%'"
        end
        for log in "$claude_home"/projects/*/*.jsonl
            jq -Rn --arg id (path change-extension '' (path basename "$log")) --argjson stamp (path mtime "$log") '
                first(inputs | fromjson? | select(.sessionId == $id and .cwd) |
                    [{cli:"claude", $id, cwd:.cwd, $stamp, branch:.gitBranch}])' "$log"
        end
    end | jq -r '.[] | select(.id | strings | test("^[a-fA-F0-9]{8}(-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}$")) |
        [.cli, .id, .cwd, .stamp // 0,
         (if .stamp > 0 then .stamp | strflocaltime("%Y-%m-%d %H:%M") else "unknown date" end),
         .branch, .transcript,
         ((.title // "")[:100] | gsub("[[:cntrl:]]"; " "))] | @tsv' |
        while read -l -d \t cli id cwd stamp date branch transcript title
            if test "$cli" = agy
                set cwd (string unescape --style=url -- "$cwd" | string collect)
            end
            string match -q "/*" -- "$cwd"; or continue
            set cwd (path resolve -- "$cwd")
            string match -qr "^$prefix(/|\$)" -- "$cwd"; or continue
            if test "$scope" = "$parent"; and test "$cwd" != "$parent"
                set -l relative (string replace -r "^$prefix/" '' -- "$cwd")
                set -l sibling "$parent/"(string split -m1 / -- "$relative")[1]
                if test -d "$sibling"; and not contains -- "$sibling" $worktrees
                    continue
                end
            end
            test "$cli" = codex; and not test -f "$transcript"; and continue
            contains -- "$cli:$id" $seen; and continue
            set -a seen "$cli:$id"
            test -n "$branch"; or set branch (path basename "$cwd")
            set -a matches "$stamp $cli:$id  $cli  $date  $branch  $title"
        end

    if not set -q matches[1]
        echo 'No saved sessions for this repository.' >&2
        return 1
    end
    set -l lines (printf '%s\n' $matches | sort -nr | cut -d ' ' -f2-)
    if set -q _flag_list
        printf '%s\n' $lines
        return
    end
    set -l pick (printf '%s\n' $lines | fzf --no-multi --with-nth=2.. --header "Resume from $PWD")
    or return $status
    contains -- "$pick" $lines; or return 1
    set -l session (string split : (string split -m1 ' ' -- "$pick")[1])
    switch $session[1]
        case codex
            codex resume $session[2] -C "$PWD"
        case agy
            agy --conversation $session[2]
        case claude
            claude --resume $session[2]
    end
end

function __recall_query -a db query
    # Closed WAL databases may lack the sidecar files required by a read-only connection.
    if not test -e "$db-wal"; and not test -e "$db-journal"
        set db "file:"(string escape --style=url "$db")"?immutable=1"
    end
    sqlite3 -readonly -json "$db" "$query"
end
