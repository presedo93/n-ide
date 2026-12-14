#!/bin/sh
set -eu

WORKTRUNK_CONFIG_PATH="$(cd "$(dirname "$0")" && pwd)/worktrunk.toml"
export WORKTRUNK_CONFIG_PATH
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
primary="$tmp/demo repo/main"
sibling="$tmp/demo repo/feat-alpha"
store="$primary/.scratch"
link="$sibling/.scratch"

git init -q -b main "$primary"
git -C "$primary" -c user.name=test -c user.email=test@local -c commit.gpgsign=false commit -q --allow-empty -m init
wt -C "$primary" switch --no-cd -c feat/alpha
test "$(readlink "$link")" = ../main/.scratch
touch "$store/note"
wt -C "$sibling" hook pre-start
test -f "$link/note"

expect_conflict() {
    if wt -C "$sibling" hook pre-start >"$tmp/log" 2>&1; then
        echo "Expected a Scratch Store conflict" >&2
        exit 1
    fi
    grep -q "^Scratch Store conflict: expected " "$tmp/log" || { cat "$tmp/log"; exit 1; }
}

unlink "$link"
echo keep >"$link"
expect_conflict
test "$(cat "$link")" = keep
unlink "$link"
mkdir "$link"
expect_conflict
rmdir "$link"
for target in "$tmp" "$tmp/missing"; do
    ln -s "$target" "$link"
    expect_conflict
    test "$(readlink "$link")" = "$target"
    unlink "$link"
done

mv "$store" "$tmp/saved"
ln -s "$tmp/saved" "$store"
expect_conflict
test "$(readlink "$store")" = "$tmp/saved"
test -f "$tmp/saved/note"
test ! -L "$link"
