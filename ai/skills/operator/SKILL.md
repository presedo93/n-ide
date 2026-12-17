---
name: operator
description: >-
  Orchestrate end-to-end feature delivery across agy, codex, and claude in
  vertically stacked Herdr panes (grill-me or grill-with-docs, worktree,
  implement, code-review, prove, and draft). Only on explicit invocation of
  /operator or $operator.
disable-model-invocation: true
---

# Operator

Coordinate the full `n-ide` flow across fresh interactive TUI panes (`agy`, `codex`, `claude`) stacked top-to-bottom in the current Herdr tab. The origin pane stays alive and wakes reactively via `hc send`.

## Guardrails and Flags

- **Trusted repos only**: never run `/operator` on untrusted repositories or external PR branches (child TUIs disable permission prompts).
- **Recursion guard**: if `OPERATOR_ACTIVE=1` is set, stop immediately (already inside child stage `$OPERATOR_STAGE`).
- **Preconditions**: require `$HC_TERMINAL_ID` to match a live pane in `herdr-app ls` (never fall back to `focused_pane`), `herdr-app status` `"errors": []`, and at least 2 installed CLIs among `agy`, `codex`, `claude` (`PATH` + `~/.local/bin`, `/opt/homebrew/bin`, `~/.claude/local`) unless `--allow-single-agent`.
- **Single vertical stack**: always split downward (`place: "down"`) in the origin tab; never open right-hand splits or close completed TUIs.
- **Flags**: `--no-pr` (stop after `prove` is `VERIFIED`), `--agents a,b[,c]` (override rotation order), `--allow-single-agent`.

## Rotation and Launch `argv`

Rotate installed subset of `[agy, codex, claude]` starting after the origin CLI:
- **3 CLIs (`A,B,C`)**: `implement=A`, `review=B`, `prove=C`, `draft=A`.
- **2 CLIs (`A,B`)**: `implement=A`, `review=B`, `prove=B` (fresh session), `draft=A`.
- **Invariants** (unless `--allow-single-agent`): `review != implement`, `prove != implement`, `draft != prove` (and `prove != review` when 3 CLIs exist); `fix` CLI `!=` failing stage; `re-review`/`re-prove` CLI `!=` fixer.

Use resolved binary paths with `/usr/bin/env`, `OPERATOR_ACTIVE=1`, and `OPERATOR_STAGE=<id>`:
- `codex` (`--no-daemon` mandatory for `hc`): `["/usr/bin/env","OPERATOR_ACTIVE=1","OPERATOR_STAGE=<id>","<bin>","--no-daemon","--sandbox","danger-full-access","--ask-for-approval","never","<prompt>"]`
- `agy`: `["/usr/bin/env","OPERATOR_ACTIVE=1","OPERATOR_STAGE=<id>","<bin>","--dangerously-skip-permissions","-i","<prompt>"]`
- `claude`: `["/usr/bin/env","OPERATOR_ACTIVE=1","OPERATOR_STAGE=<id>","<bin>","--dangerously-skip-permissions","<prompt>"]`

## Phase 0 (Origin Pane)

1. Run `grill-with-docs` (`grilling` + `domain-modeling` using `.scratch/GLOSSARY.md`; fallback `grilling` + `research`/`scratch`) when new domain terms, ADRs, or external docs apply; otherwise `grill-me` (`grilling`).
2. Allocate `.scratch/<NN>_<slug>/` (`AGENTS.md`), write `spec.md`, `verify.md` (`prove` plan mode), and `operator.md` (worktree, branch/base, origin pane/terminal, active stage/terminal/pre-fix HEAD, schedule, `review_fixes: 0/2`, `prove_fixes: 0/2`, pane table).
3. Create or reuse the **Sibling Worktree** on a non-default branch (`worktree` skill) and verify `.scratch` resolves inside it.
4. Rename origin pane (`01 · grill · <cli>`), spawn `02 · implement · <A>` below, print the schedule, and end your turn.

## Spawn and Accordion

Build every `herdr-app do` JSON payload with `jq -cn` (`--arg`/`--argjson`), never raw string interpolation:
1. `herdr-app do pane.focus "$(jq -cn --arg p "$bottom_pane" '{pane:$p}')"`
2. `herdr-app do terminal.open "$(jq -cn --arg f "$worktree" --arg n "$title" --argjson a "$argv" '{place:"down",folder:$f,name:$n,argv:$a}')"` -> record `pane`/`terminal` as active in `operator.md`, then `herdr-app do pane.rename "$(jq -cn --arg p "$new_pane" --arg n "$title" '{pane:$p,name:$n}')"`.
3. Read `rows` from `hc get "$bottom_term" --json`. Target `5` rows (`4` at `>= 6` panes); if `rows > target`, compact with `herdr-app do pane.resize` (`direction: "up"`, `px ≈ (rows - target) * 22`, checking `hc get` to keep ~45-55% height on the active bottom pane).
4. `herdr-app do pane.focus "$(jq -cn --arg p "$new_pane" '{pane:$p}')"`.

## Child Prompts and Wakeups

Give each child a short numbered prompt: worktree/branch, `spec.md` + `verify.md` (+ `review-r<N>.md` or `verify-report.md`), do not invoke `operator` or create worktrees, wait for any user reply in its TUI first, and finish with single-quoted `hc send` (`'` and newlines stripped; `<VERDICT>` in `{DONE,CLEAN,NEEDS_ATTENTION,BLOCKED,VERIFIED,PARTIAL,FAILED}`):
```sh
hc send <origin_terminal> 'OPERATOR stage=<id> verdict=<VERDICT> artifact=<path_or_url>'
```

When `<hc from="...">` wakes the origin pane:
1. **Authenticate**: require `from == active_terminal`, `stage == active_stage` in `operator.md`, and allow-listed `<VERDICT>`; ignore mismatches and end turn.
2. **Verify gates before renaming** (on failure, bounce via single-quoted `hc send` and end turn):
   - `implement` / `fix` / `draft` (`DONE`): `git -C "$worktree" status --porcelain` empty (ignoring `.scratch`), and `fix` must advance `HEAD` past the pre-fix SHA.
   - `review`: `.scratch/<NN>_<slug>/review-r<N>.md` exists and its on-disk `Verdict:` is authoritative (`CLEAN`, `NEEDS_ATTENTION`, `BLOCKED`).
   - `prove`: `.scratch/<NN>_<slug>/verify-report.md` exists and its on-disk `Verdict:` is authoritative (`VERIFIED`, `PARTIAL`, `FAILED`, `BLOCKED`).
3. **Stamp header**: `herdr-app do pane.rename` -> `<NN> · <label> · <cli> · <VERDICT>`.
4. **Transition** (update `operator.md`, then end turn):
   - `implement (DONE)` -> `review` (`code-review` + `review-r1.md` + HTML).
   - `review (CLEAN)` -> `prove` (`prove` + `verify-report.md` + HTML).
   - `review (NEEDS_ATTENTION | BLOCKED)` -> if `review_fixes < 2`, record `HEAD`, increment `review_fixes`, spawn `fix` -> `re-review`; else `PAUSED`.
   - `prove (VERIFIED)` -> `COMPLETED` if `--no-pr`, else `draft` (`draft` + `verify-report.md` `PR Summary` + HTML).
   - `prove (FAILED)` -> if `prove_fixes < 2`, record `HEAD`, increment `prove_fixes`, spawn `fix` -> `re-prove`; else `PAUSED`.
   - `draft (DONE)` -> `COMPLETED` (report draft URL + HTML links).
   - Any other `PARTIAL`, `BLOCKED`, `FAILED`, or unexpected verdict -> `PAUSED` and ask user.
