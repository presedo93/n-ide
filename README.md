# n-ide

Modular macOS development environment for Fish, Git, Herdr.app,
Neovim and coding agents.

Palettes are intentionally split: Tokyo Night Night in Herdr.app,
Catppuccin Mocha in Starship, and Eldritch in Neovim, LazyGit, and Delta.

## Getting started

Follow [SETUP.md](SETUP.md) on a new Mac or jump to
[Updating an existing machine](SETUP.md#updating-an-existing-machine).
You can also ask a coding agent directly.

> Read SETUP.md, inspect this Mac and apply the missing configuration.
> Preserve local customizations and report any conflicts.

## Configuration model

Apply Base Configuration, then optional Private Configuration, then Local
Overrides. See the [configuration policy](SETUP.md#configuration-policy)
for precedence, conflicts and switching machines.

## Repository structure

| Directory | Contents |
| --- | --- |
| [fish/](fish/) | Shell startup and Starship prompt |
| [git/](git/) | Git, Delta, LazyGit and Worktrunk |
| [rust/](rust/) | Shared Cargo settings |
| [ai/](ai/) | Agent rules, public skills and status line |
| [herdr/](herdr/README.md) | Terminal setup and keybindings |
| [nvim/](nvim/README.md) | Editor configuration and workflows |

## Reference

### Fish

Configured via `fish/config.fish` and `fish/starship.toml`.

- **Worktrunk integration**: in interactive shells, loads `wt config shell init fish | source` when `wt` is installed so `wt switch` changes directories directly.
- **Aliases**: `...` through `......` move up two through five directories, respectively. Other aliases include `n` (`nvim`), `lg` (`lazygit`), `ls` (`eza --icons=always --color=always`), `codex` (`codex --sandbox danger-full-access --ask-for-approval never`).
- **Environment**: exports `EDITOR=nvim` and prepends `~/.local/bin` to `PATH` via `fish_add_path -g ~/.local/bin`.
- **Prompt**: Starship (`starship init fish | source`) using the `eldritch` palette (`catppuccin_mocha` is also available) in `fish/starship.toml` (OS, directory with `truncate_to_repo = false` / `truncation_length = 4` so `<repo>/<worktree>` stays visible, git branch/status, language runtimes, time, and command duration).
- **Fisher plugins** and optional private functions follow the [Fish setup](SETUP.md#4-fish).

### Git & Worktrees

Shared Git defaults live in `git/gitconfig`, `git/gitignore`, `git/delta.config`,
`git/.gitattributes`, `git/lazygit.yml`, and `git/worktrunk.toml`. Per-machine
identity and signing keys stay untracked in `~/.gitconfig.local`. Sibling
worktrees keep other checkouts out of editor and search results. Each
sibling links to the primary worktree's `.scratch` so notes can be reached
from each checkout and survive removal of a sibling.

- **`git-ignore` clean filter:** Any file opt-in via `.gitattributes` (`filter=git-ignore`) strips lines ending with `# git-ignore` before staging while keeping them locally (`smudge = cat`).
- **Hunk headers (`xfuncname`):** `git/.gitattributes` and `git/gitconfig` define function and section patterns for Rust, Markdown, Lua, Fish, TOML, and YAML so diff hunk headers show the enclosing symbol.
- **Diff palette**. Delta renders diffs in Git, LazyGit, and the `wt switch` picker. Native Git diffs and Neovim share the same addition and deletion colors.
- **LazyGit custom bindings:**
  - `Z` (`localBranches`): prompts for a branch, `pr:N` / `mr:N`, or URL and runs `wt switch --no-cd` (passing `--create` only when the input is not a `pr:`/`mr:`/URL reference or an existing local/remote ref).
  - `e` (edit file): inside Neovim (`$NVIM` set), calls `require("utils.git").return_from_lazygit()` to close the LazyGit float cleanly and opens the file in the originating window; outside Neovim, opens `nvim` directly.
- **Unified worktrees (`worktrunk` / `wt`):** every repository lives inside a **Repo Container** (`<repo>/`) with its **Primary Worktree** named after `origin`'s default branch (`<repo>/<default-branch>/`, e.g. `main/`, `master/`, or `development/`) and **Sibling Worktrees** created beside it via `wt` (`/` sanitized to `-`).
  - **Flat-clone guard:** `pre-switch` aborts if the **Primary Worktree** folder name does not match the sanitized default branch, preventing sibling pollution from flat clones.
  - **Shared Scratch Store:** `pre-start` ensures `<default-branch>/.scratch/` exists and uses Python 3 to create `.scratch -> ../<default-branch>/.scratch` in each **Sibling Worktree**. It reuses correct links and stops on conflicts. `git/gitignore` ignores `.scratch` without a trailing slash so Git ignores both the directory and the symlink.
  - **Forge-agnostic review:** switch to GitHub PRs and GitLab MRs with `wt switch pr:N`, `wt switch mr:N`, PR/MR URLs, or `wt switch --prs` (with Delta previews).

### AI

Global rules live in `ai/AGENTS.md`. See [AI setup](SETUP.md#11-ai)
for agent destinations and skill installation. The
[Tokyo Night status line](SETUP.md#tokyo-night-status-line-for-ai-clis)
shows the model, reasoning level and context usage in Claude Code, Codex,
Antigravity CLI and Pi.

- **Skill precedence** from lowest to highest is Matt Pocock, public, then private.
  Global rules in `ai/AGENTS.md` take precedence over upstream skill instructions
  on scratch layout and task naming.
- **Public skills (`ai/skills/`):**
  - `ponytail`: tunes session minimalism intensity (`ultra`, `full`, `lite`, `off`).
  - `worktree`: governs `wt` worktree creation, PR/MR checkouts, cleanup, `.scratch` linking, and flat-clone/sandbox fallbacks.
  - `code-explorer`: maps unfamiliar codebases with verified `file:line` citations.
  - `visualize`: explicitly invoke `$visualize` to explore changes, flows and plans in interactive offline HTML with automatic diagrams and source references (Node 18+).
  - `scratch`: curates per-repo notes (`CONTEXT.md`, `GLOSSARY.md`, `VERIFICATION.md`) in the shared `.scratch/` store.
  - `prove`: runs empirical feature verification in an isolated verifier subagent and writes proof bundles to `.scratch/<NN>_<slug>/`.
  - `code-review`: runs a 4-lens parallel review panel (ponytail, spec/standards, correctness/tests, security) scored 1-5.
  - `draft`: cleans commits, runs scoped checks, and opens a draft PR/MR via `gh` or `glab` using proof reports when present.
  - `operator`: explicitly invoke `/operator` (or `$operator`) to orchestrate `grill-me` / `grill-with-docs`, `worktree`, `implement`, `code-review`, `prove`, and `draft` across rotating coding agents in vertically stacked Herdr panes.
- **Connected workflow:** `code-explorer` / `scratch` -> `ponytail` -> `implement` -> `code-review` -> `prove` -> `draft` (or end-to-end via `operator`).
- **Scratch Store & Scratch Tasks:** per-repo notes and tasks live in `<default-branch>/.scratch/`. Inside a **Sibling Worktree**, agents create missing links only. Preserve conflicting files, directories and links and stop before using the store. Standalone clones use `<git-root>/.scratch/`. Place **Scratch Tasks** directly at `.scratch/<NN>_<slug>/` (`snake_case`, 2-digit `max + 1`, no `sessions/` or date prefixes) with unnumbered inner folders (`issues/`, `evidence/`).
- **Glossary & wiki boundaries:** keep per-repo domain glossaries inside `.scratch/GLOSSARY.md` (never create a tracked root `GLOSSARY.md` unless explicitly asked); keep cross-repo personal notes in the Pi scratch wiki (`wiki/` inside `n-ide/master` by default, overrideable via `PI_SCRATCH_WIKI_DIR`).

### Private mobile reports

HTML reports are local by default. Only enable sharing on a personally owned Mac where permitted.
A defined `IDE_PRIVATE` (even empty or pointing to a missing path) overrides
the personal opt-in. The scripts also check Fish universal variables.
The [local-only setup](SETUP.md#local-only-reports) creates a persistent
`~/.local/share/n-ide/reports/local-only` directory. This blocks sharing
even for GUI processes without the variable and survives unsetting it.
The report service checks again on each request and stops on denial.
Neither setup nor rendering enables mobile delivery.

On a personal Mac with Tailscale.app, a signed-in user, HTTPS enabled and
Node 18+, verify that Serve port 443 is free and Funnel is disabled. Install
once from the trusted checkout. Use a stable Node path for login sessions.

```sh
mkdir -p -m 700 ~/.local/share/n-ide/reports
echo personal > ~/.local/share/n-ide/reports/mobile-enabled
REPORT_NODE="$(command -v node)" node ai/skills/visualize/scripts/install-reports.mjs &&
  /Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg --https=443 --set-path=/r http://127.0.0.1:49371
```

The login agent runs a copy of the HTTP handler on loopback. Serve supplies
the owner identity and HTTPS. Only matching Tailscale users with the URL can
read snapshots remotely. The owner login is shared across their devices.
Keep the Mac awake, signed in and connected. The service stores individual
HTML copies under `~/.local/share/n-ide/reports/html/` until removed. It
does not serve checkout or scratch paths. Never publish sensitive inputs.
Only an explicit `$visualize` invocation generates HTML. It can use the output
of any workflow step, including reviews, verification runs and drafts. It
returns a private link in chat or the local HTML path if delivery fails.

To stop sharing, remove the local `mobile-enabled` flag, disable the dedicated
route and unload the login agent.
Keep the snapshots if you need the same links later. Remove the launch
plist from LaunchAgents as well to prevent a restart at the next login.

```sh
/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --https=443 --set-path=/r off
launchctl bootout "gui/$(id -u)/dev.n-ide.reports"
```

### Herdr.app

Standard macOS desktop terminal (`Herdr.app 0.1.20` / `herdr-core 0.1.23`,
Tokyo Night Night palette, DankMono Nerd Font, layout `rene`) with custom mods
for floating sidebar, space switcher, agent completion notices, floating tabs,
`herdr-nvim` sidebar integration, and floating LazyGit/shell dialogs.
Full rebuild spec and verification checklist: [herdr/README.md](herdr/README.md).

### Neovim

Custom Neovim 0.12 configuration built around built-ins (`vim.pack`,
`vim.lsp.enable`, ui2, `:restart`), Eldritch theme, Snacks picker/LazyGit,
Oil, Treesitter, Blink, Conform, Rust (`rustaceanvim`), inline/side-by-side
diff review (`gitsigns`, `mini.diff`, `codediff`), and agent context copy
helpers.
Full spec: [nvim/README.md](nvim/README.md) | Agent workflow: [nvim/AGENTS.md](nvim/AGENTS.md).
