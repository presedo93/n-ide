# n-ide

Personal and work macOS dev environment. "Setup" installs and links it;
"Reference" summarizes daily subsystems and links to the standalone
[Herdr.app](herdr/README.md) and [Neovim](nvim/README.md) specs.
Palettes are intentionally split: Tokyo Night Night in Herdr.app,
Catppuccin Mocha in Starship, and Eldritch in Neovim, LazyGit, and Delta.

## Table of Contents

- [Setup](#setup): [1. Bootstrap](#1-bootstrap) - [2. Packages](#2-packages) - [3. Fonts](#3-fonts) - [4. Fish](#4-fish) - [5. Herdr.app](#5-herdrapp) - [6. Git](#6-git) - [7. Rust](#7-rust) - [8. Node and Python](#8-node-and-python) - [9. Neovim](#9-neovim) - [10. Docker](#10-docker) - [11. AI](#11-ai) - [12. Smoke check](#12-smoke-check)
- [Reference](#reference): [Fish](#fish) - [Git & Worktrees](#git--worktrees) - [AI](#ai) - [Herdr.app](#herdrapp) - [Neovim](#neovim)

## Setup

Follow the steps in order on a new machine. Each step needs the steps before
it.

### 1. Bootstrap

Install the Xcode command line tools and Homebrew:

```bash
xcode-select --install
curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh \
  | /bin/bash
```

Log in to GitHub and clone this repo into `n-ide/master`. The **Repo Container**
(`n-ide/`) holds the **Primary Worktree** (`master/`) and any **Sibling Worktrees**
created beside it. Run the remaining setup steps from `n-ide/master` so the
configuration symlinks point to the primary checkout.

```bash
brew install gh
gh auth login
mkdir -p n-ide
gh repo clone presedo93/n-ide n-ide/master
cd n-ide/master
```

### 2. Packages

The main Homebrew packages. Later steps add their own.

```bash
# Shell
brew install fish fisher starship eza bat fzf ripgrep fd jq direnv
# Toolchains
brew install mise uv lld just cmake protobuf go deno pnpm
# Git
brew install lazygit git-delta git-lfs sem-cli
brew install glab worktrunk
# Work
brew install teleport awscli atlassian/acli/acli 1password-cli
```

### 3. Fonts

Install the Regular, Italic and Bold OTF files (`DankMonoNerdFont-*.otf`) from
the **DankMono Nerd Font** folder in this forked
[fonts repo](https://github.com/presedo93/fonts/tree/main/DankMono%20Nerd%20Font)
into `~/Library/Fonts/`. Reopen Herdr after installing the font.

### 4. Fish

Make fish the login shell:

```bash
echo /opt/homebrew/bin/fish | sudo tee -a /etc/shells
chsh -s /opt/homebrew/bin/fish
```

Then, in fish:

```fish
mkdir -p ~/.local/bin
fish_add_path /opt/homebrew/bin
fish_update_completions
set -U fish_greeting

mkdir -p ~/.config/fish
ln -svf $PWD/fish/config.fish ~/.config/fish/config.fish
ln -svf $PWD/fish/starship.toml ~/.config/starship.toml
source $PWD/fish/functions/n_sync.fish
n_sync

fisher install jethrokuan/z patrickf1/fzf.fish jorgebucaran/autopair.fish \
  gazorby/fish-abbreviation-tips fishingline/safe-rm
```

### 5. Herdr.app

On Apple Silicon, install the native Herdr desktop app (the standard terminal
for this environment) and open it:

```bash
brew install --cask herdr-app
open -a Herdr
```

Complete the first-run setup and install `herdr-core` if prompted. On the panel
selection screen, leave **Files** and **Changes** unchecked to hide their
buttons on the tab bar (on an existing installation, `herdr-app do app.welcome`
reopens that screen). Run `herdr-app --version` and `hc --version` to check the
installed versions. [Herdr installation guide](https://github.com/herdrdev/herdr-app/blob/v0.1.20/README.md)

The full configuration (themes, preferences, layout `rene`, custom mods, keys
and `herdr-nvim`) lives in [herdr/README.md](herdr/README.md).

### 6. Git

```bash
ln -svf "$PWD/git/gitconfig" ~/.gitconfig
ln -svf "$PWD/git/gitignore" ~/.gitignore
mkdir -p ~/.config/git
ln -svf "$PWD/git/delta.config" ~/.config/git/delta.config
ln -svf "$PWD/git/.gitattributes" ~/.gitattributes
mkdir -p "$HOME/Library/Application Support/lazygit"
ln -svf "$PWD/git/lazygit.yml" \
  "$HOME/Library/Application Support/lazygit/config.yml"
mkdir -p ~/.config/worktrunk
ln -svf "$PWD/git/worktrunk.toml" ~/.config/worktrunk/config.toml

brew install dlvhdr/formulae/diffnav
mkdir -p ~/.config/diffnav
ln -sv "$PWD/git/diffnav.yml" ~/.config/diffnav/config.yml
gh extension install dlvhdr/gh-dash
gh extension install dlvhdr/gh-enhance
mkdir -p ~/.config/gh-dash
ln -sv "$PWD/git/gh-dash.yml" ~/.config/gh-dash/config.yml
```

Diffnav 0.14 or newer can use Delta's palette. For an existing Diffnav config,
add `ui.useUserDeltaTheme: true` using the nested mapping in
[`git/diffnav.yml`](git/diffnav.yml). If you already have a
[gh-dash config](https://www.gh-dash.dev/configuration/reusing/), merge the
`pager` setting from [`git/gh-dash.yml`](git/gh-dash.yml).

Shared defaults enforce commit and tag signing (`gpgsign = true`). Keep
per-machine identity, signing keys, and optional work overrides in
`~/.gitconfig.local` (included last by `git/gitconfig`):

```ini
[user]
  name = Your Name
  email = you@example.com
  signingkey = <key-id-or-ssh-pubkey>

# Optional SSH signing or per-directory work identity:
# [gpg]
#   format = ssh
# [includeIf "gitdir:~/Work/"]
#   path = ~/.gitconfig.work
```

### 7. Rust

Install rustup, `lld` (`ld64.lld` from [Packages](#2-packages)), and `kache`
before enabling the base Cargo config. It uses `kache` as the rustc wrapper
and `/opt/homebrew/bin/ld64.lld` as the Apple Silicon linker.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup component add rust-analyzer clippy
cargo install --locked kache cargo-binstall

cargo_home="${CARGO_HOME:-$HOME/.cargo}"
mkdir -p "$cargo_home"
ln -sv "$PWD/rust/cargo.toml" "$cargo_home/config.toml"
cargo binstall bacon cargo-nextest cargo-insta cargo-hack sqlx-cli
```

On a machine with overrides, use a regular `config.toml` in `$CARGO_HOME`
(`~/.cargo` by default). If it is the base symlink from above, move it
aside before creating the file. If you already have a regular config,
keep its settings in `config.local.toml` or below the top-level `include`.
Use absolute paths to the base and optional private repo, then include
the machine file last. This requires Cargo 1.94 or newer.

```toml
include = [
  "/absolute/path/to/n-ide/master/rust/cargo.toml",
  { path = "/absolute/path/to/work-repo/rust/cargo.toml", optional = true },
  { path = "config.local.toml", optional = true },
]
```

Omit the work entry on a personal machine with local overrides. Use the same
private repo as `IDE_PRIVATE` for shared work settings. Cargo concatenates
arrays such as `rustflags`. To replace the inherited flags entirely for a
work environment, set `RUSTFLAGS` there.
[Cargo configuration reference](https://doc.rust-lang.org/stable/cargo/reference/config.html#including-extra-configuration-files)

### 8. Node and Python

mise manages node. uv manages Python.

```bash
mise use --global node@lts
mkdir -p ~/.config/fish/completions
uv generate-shell-completion fish > ~/.config/fish/completions/uv.fish
```

### 9. Neovim

Neovim needs node, rust-analyzer and the Treesitter CLI from the steps
before. Mason installs the other tools on the first start.

```bash
brew install neovim tree-sitter-cli
brew install TheZoraiz/ascii-image-converter/ascii-image-converter

ln -sfn $PWD/nvim ~/.config/nvim
```

### 10. Docker

**Optional (ask before installing):** only run this step if this machine needs
local containers. Colima runs Docker in a lightweight VM instead of Docker
Desktop or OrbStack.

```bash
brew install colima docker docker-compose docker-buildx
mkdir -p ~/.docker
(umask 077
  [ -f ~/.docker/config.json ] || echo '{}' > ~/.docker/config.json
  jq '.cliPluginsExtraDirs = (((.cliPluginsExtraDirs // []) + ["/opt/homebrew/lib/docker/cli-plugins"]) | unique)' \
    ~/.docker/config.json > ~/.docker/config.json.tmp && mv ~/.docker/config.json.tmp ~/.docker/config.json
)
colima start
```

### 11. AI

Install whichever agent CLIs you use (`claude`, `codex`, `pi`, `agy`) before
running `n_sync` (or re-run `n_sync` anytime after adding a new CLI). `n_sync`
syncs `ai/AGENTS.md`, `mattpocock/skills`, `ai/skills/*`, and optional
`$IDE_PRIVATE` skills into each installed agent:

```fish
n_sync          # first sync (clones mattpocock/skills into ~/.local/share/n-ide/)
n_sync --update # pull latest upstream skills and refresh all detected agents
```

On work machines, point `IDE_PRIVATE` to a separate private repo and re-run
`n_sync`. The repo can hold shared `ai/skills/*`, `fish/config.fish`,
`fish/functions/*.fish`, and the optional Cargo config above.

```fish
set -Ux IDE_PRIVATE /path/to/<work-repo>
n_sync
```

Fish loads the base config first, `$IDE_PRIVATE/fish/config.fish` second,
and `~/.config/fish/config.local.fish` last when the optional files exist.
Run `n_sync` once with the current `IDE_PRIVATE` before switching or unsetting
it, then run it again afterwards. Each functions or skills directory stores
the private targets in `.n_sync-private`. Sync removes obsolete private links
only if they still point to the recorded targets. Older installations have
no record of private links until the first sync with this version.

On an existing installation, `n_sync` also removes the old managed
`conf.d/private.fish` link. Open a new Fish shell to load the new order.

The Pi scratch wiki defaults to `wiki/` inside `n-ide/master` (gitignored).
Set `PI_SCRATCH_WIKI_DIR` to store it elsewhere.

### 12. Smoke check

Verify every subsystem from `n-ide/master` after setup:

```fish
# Fish syntax and symlink sync
for config in fish/config.fish fish/functions/*.fish
  fish -n $config; or break
end
fish -N fish/tests/n_sync.fish
n_sync
test -z (find -L ~/.config/fish/functions -maxdepth 1 -type l | string collect)
and not test -e ~/.config/fish/functions/worktrees.fish

# Git includes, Delta, LazyGit YAML, and Worktrunk config
git config --list --includes | rg 'delta\.plus-style'
delta --version
ruby -ryaml -e 'abort unless YAML.load_file("git/diffnav.yml").dig("ui", "useUserDeltaTheme") == true && YAML.load_file("git/gh-dash.yml").dig("pager", "diff") == "delta"'
ruby -ryaml -e 'c = YAML.load_file("git/lazygit.yml")["customCommands"].find { |x| x["key"] == "Z" }["command"]; s = c[/sh -c \x27(.*)\x27/m, 1]; abort unless s && system("sh", "-n", "-c", s)'
wt config show

# Worktrunk Repo Container, Scratch Store symlink, Starship, and headless Neovim 0.12
set -l tmp (mktemp -d)
set -l smoke_rc 0
begin
  set -lx WORKTRUNK_CONFIG_PATH $PWD/git/worktrunk.toml
  mkdir -p $tmp/demo/main/src/api $tmp/flat/not-main
  git -C $tmp/demo/main init -q -b main
  and git -C $tmp/demo/main config core.excludesFile $PWD/git/gitignore
  and git -C $tmp/demo/main -c user.name=smoke -c user.email=smoke@local -c commit.gpgsign=false commit -q --allow-empty -m init
  and wt -C $tmp/demo/main switch --no-cd -c feat/alpha
  and wt -C $tmp/demo/feat-alpha switch --no-cd -c feat/beta
  and mkdir -p $tmp/demo/main/.scratch/01_smoke
  and touch $tmp/demo/main/.scratch/01_smoke/spec.md
  and test (readlink $tmp/demo/feat-alpha/.scratch) = ../main/.scratch
  and test (readlink $tmp/demo/feat-beta/.scratch) = ../main/.scratch
  and test -z (git -C $tmp/demo/main status --porcelain | string collect)
  and test -z (git -C $tmp/demo/feat-alpha status --porcelain | string collect)
  and wt -C $tmp/demo/main remove --foreground -y feat/beta
  and test -f $tmp/demo/main/.scratch/01_smoke/spec.md
  and wt -C $tmp/demo/main switch --no-cd -c master
  and test -d $tmp/demo/master
  and git -C $tmp/flat/not-main init -q -b main
  and git -C $tmp/flat/not-main -c user.name=smoke -c user.email=smoke@local -c commit.gpgsign=false commit -q --allow-empty -m init
  and not wt -C $tmp/flat/not-main switch --no-cd -c feat/nope
  and not test -e $tmp/flat/feat-nope
  and STARSHIP_CONFIG=$PWD/fish/starship.toml starship module directory --path $tmp/demo/main/src/api --logical-path $tmp/demo/main/src/api | rg -q 'demo/main/src/api'
  and nvim --headless -c 'lua local ok, g = pcall(require, "utils.git"); local ok2, sc = pcall(require, "utils.status_context"); if not ok or type(g.return_from_lazygit) ~= "function" or not ok2 then vim.cmd.cq() end; vim.cmd.cd("'$tmp'/demo/main"); if sc.project_name() ~= "demo" then vim.cmd.cq() end; for _, c in ipairs({ { "'$tmp'/demo/main", "demo" }, { "'$tmp'/demo/feat-alpha", "demo" }, { "'$tmp'/flat/not-main", "" } }) do vim.cmd.cd(c[1]); vim.cmd.edit(c[1] .. "/smoke.txt"); if sc.project_name() ~= c[2] then vim.cmd.cq() end end' +q
end; or set smoke_rc 1
rm -rf $tmp
test $smoke_rc -eq 0

# Rust compiler wrapper (kache) and Apple Silicon linker (ld64.lld)
set -l rust_tmp (mktemp -d)
cargo init --quiet --name smoke $rust_tmp; and cargo run --quiet --manifest-path $rust_tmp/Cargo.toml
set -l rust_rc $status; rm -rf $rust_tmp; test $rust_rc -eq 0
```

## Reference

### Fish

Configured via `fish/config.fish`, `fish/starship.toml`, and `fish/functions/`.

- **Worktrunk integration**: in interactive shells, loads `wt config shell init fish | source` when `wt` is installed so `wt switch` changes directories directly.
- **Aliases**: `n` (`nvim`), `lg` (`lazygit`), `ls` (`eza --icons=always --color=always`), `codex` (`codex --sandbox danger-full-access --ask-for-approval never`).
- **Environment**: exports `EDITOR=nvim` and prepends `~/.local/bin` to `PATH` via `fish_add_path -g ~/.local/bin`.
- **Prompt**: Starship (`starship init fish | source`) using the `catppuccin_mocha` palette in `fish/starship.toml` (OS, directory with `truncate_to_repo = false` / `truncation_length = 4` so `<repo>/<worktree>` stays visible, git branch/status, language runtimes, time, and command duration).
- **Fisher plugins**: installed in [4. Fish](#4-fish).
- **Functions** (linked into `~/.config/fish/functions/` by `n_sync`):
  - `n_sync [--update]`: syncs public and private Fish functions, `mattpocock/skills`, `ai/AGENTS.md`, and AI skills across installed agents.
- **Overrides**: Fish loads optional work and machine settings after the base. For shared work functions, `n_sync` links `$IDE_PRIVATE/fish/functions/*.fish` into the Fish functions directory.

### Git & Worktrees

Shared Git defaults live in `git/gitconfig`, `git/gitignore`, `git/delta.config`,
`git/.gitattributes`, `git/lazygit.yml`, and `git/worktrunk.toml`. Per-machine
identity and signing keys stay untracked in `~/.gitconfig.local`. Sibling
worktrees keep other checkouts out of editor and search results. Each
sibling links to the primary worktree's `.scratch` so notes can be reached
from each checkout and survive removal of a sibling.

- **`git-ignore` clean filter:** Any file opt-in via `.gitattributes` (`filter=git-ignore`) strips lines ending with `# git-ignore` before staging while keeping them locally (`smudge = cat`).
- **Hunk headers (`xfuncname`):** `git/.gitattributes` and `git/gitconfig` define function and section patterns for Rust, Markdown, Lua, Fish, TOML, and YAML so diff hunk headers show the enclosing symbol.
- **Diff palette**. Delta renders diffs in Git, LazyGit, gh-dash, and the `wt switch` picker. It shares the lime addition and muted red deletion backgrounds with native Git diffs, diff-so-fancy, and Neovim. Diffnav uses the same palette when configured to use Delta's theme.
- **LazyGit custom bindings:**
  - `Z` (`localBranches`): prompts for a branch, `pr:N` / `mr:N`, or URL and runs `wt switch --no-cd` (passing `--create` only when the input is not a `pr:`/`mr:`/URL reference or an existing local/remote ref).
  - `C` (`files`): interactive commitizen prompt that formats Conventional Commits (`type(scope)!: description`).
  - `e` (edit file): inside Neovim (`$NVIM` set), calls `require("utils.git").return_from_lazygit()` to close the LazyGit float cleanly and opens the file in the originating window; outside Neovim, opens `nvim` directly.
- **Unified worktrees (`worktrunk` / `wt`):** every repository lives inside a **Repo Container** (`<repo>/`) with its **Primary Worktree** named after `origin`'s default branch (`<repo>/<default-branch>/`, e.g. `main/`, `master/`, or `development/`) and **Sibling Worktrees** created beside it via `wt` (`/` sanitized to `-`).
  - **Flat-clone guard:** `pre-switch` aborts if the **Primary Worktree** folder name does not match the sanitized default branch, preventing sibling pollution from flat clones.
  - **Shared Scratch Store:** `pre-start` ensures `<default-branch>/.scratch/` exists and links `.scratch -> ../<default-branch>/.scratch` in every **Sibling Worktree**. `git/gitignore` ignores `.scratch` without a trailing slash so Git ignores both the directory and the symlink.
  - **Forge-agnostic review:** switch to GitHub PRs and GitLab MRs with `wt switch pr:N`, `wt switch mr:N`, PR/MR URLs, or `wt switch --prs` (with Delta previews).

### AI

Global rules live in `ai/AGENTS.md` (keeping the Ponytail minimalism ladder
always active); public skills live in `ai/skills/` and are synced by
`fish/functions/n_sync.fish`.

- **Dynamic target detection (`n_sync`):** detects installed CLIs or config
  dirs for `claude` (`~/.claude`), `codex` (`~/.codex`), `pi` (`~/.pi/agent`),
  and `agy` (`~/.gemini/config`), linking `ai/AGENTS.md` (as `CLAUDE.md` for
  Claude) and skills into each detected target while skipping absent ones.
  Re-running `n_sync` is idempotent.
- **Three-tier skill precedence:** `mattpocock/skills` (`engineering` and
  `productivity`, cloned to `~/.local/share/n-ide/mattpocock-skills`) ->
  `ai/skills/*` (public overrides, e.g. `code-review`) ->
  `$IDE_PRIVATE/ai/skills/*` (private work overlay wins). Global rules in
  `ai/AGENTS.md` override upstream `mattpocock/skills` (`to-spec`, `to-tickets`)
  on scratch layout and task naming.
- **Public skills (`ai/skills/`):**
  - `ponytail`: tunes session minimalism intensity (`ultra`, `full`, `lite`, `off`).
  - `worktree`: governs `wt` worktree creation, PR/MR checkouts, cleanup, `.scratch` linking, and flat-clone/sandbox fallbacks.
  - `code-explorer`: maps unfamiliar codebases with verified `file:line` citations.
  - `scratch`: curates per-repo notes (`CONTEXT.md`, `GLOSSARY.md`, `VERIFICATION.md`) in the shared `.scratch/` store.
  - `prove`: runs empirical feature verification in an isolated verifier subagent and writes proof bundles to `.scratch/<NN>_<slug>/`.
  - `code-review`: runs a 4-lens parallel review panel (ponytail, spec/standards, correctness/tests, security) scored 1-5.
  - `draft`: cleans commits, runs scoped checks, and opens a draft PR/MR via `gh` or `glab` using proof reports when present.
- **Connected workflow:** `code-explorer` / `scratch` -> `ponytail` -> `prove` -> `code-review` -> `draft`.
- **Scratch Store & Scratch Tasks:** per-repo notes and tasks live in `<default-branch>/.scratch/`. Inside a **Sibling Worktree**, agents auto-repair `../<default-branch>/.scratch` and `.scratch -> ../<default-branch>/.scratch` if missing, falling back to `<git-root>/.scratch/` in standalone clones. Place **Scratch Tasks** directly at `.scratch/<NN>_<slug>/` (`snake_case`, 2-digit `max + 1`, no `sessions/` or date prefixes) with unnumbered inner folders (`issues/`, `evidence/`).
- **Glossary & wiki boundaries:** keep per-repo domain glossaries inside `.scratch/GLOSSARY.md` (never create a tracked root `GLOSSARY.md` unless explicitly asked); keep cross-repo personal notes in the Pi scratch wiki (`wiki/` inside `n-ide/master` by default, overrideable via `PI_SCRATCH_WIKI_DIR`).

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
