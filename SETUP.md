# Environment setup

On a new Mac, follow the numbered steps in order. On a configured Mac,
start with [Updating an existing machine](#updating-an-existing-machine).
Humans and agents can follow the same steps.

## Before changing anything

Inspect the machine first. Use the Primary Worktree for every source path.
Keep existing identities, signing keys, credentials and local settings.
Skip completed steps. Run shell examples in the indicated shell.

## Configuration policy

Use the same precedence for installation, updates and recovery. Later
layers win for the same setting. Only apply layers supported by the tool.

1. **Base Configuration** comes from the Primary Worktree. Never install
   links from a Sibling Worktree, which may disappear after review.
2. **Private Configuration** comes from the optional repository selected
   by `IDE_PRIVATE`. Fish reads it at startup. Update links and explicit
   includes when the selected repository changes.
3. **Local Overrides** stay on this Mac. Preserve unrelated files and
   settings. Follow the [link rules](#link-rules) for conflicts.

| Tool | How to apply the layers, lowest priority first |
| --- | --- |
| [Fish](#4-fish) | Base startup, private startup, then `config.local.fish`. Pick one function per filename. |
| [Git](#6-git) | Base, optional private include inside `~/.gitconfig.local`, then machine settings in that file. Repository settings still win. |
| [Cargo](#7-rust) | Base, optional private include, then local settings. Cargo combines arrays. |
| [Agent skills](#11-ai) | Upstream, base, then private. Pick one directory per name. |
| [Reports](#local-only-reports) | Local-only restrictions always override personal opt-in. |

Once Fish is installed, check `IDE_PRIVATE` in Fish, including universal variables.
Set it only when the private repository is known and available.

```fish
set -Ux IDE_PRIVATE /absolute/path/to/private-repo
```

If unset, skip the private layer. For an empty or inaccessible path,
preserve existing private settings and links, skip affected changes and
report the problem. Never infer that a failed directory listing is empty.

When switching or disconnecting, record the old source before changing
`IDE_PRIVATE`. Recompute winners and review Git and Cargo includes. Retire
only confirmed old links after a successful scan. Flag unknown targets
for manual review. Keep local settings and local-only markers.

### Local-only reports

Create this marker on any Mac that must keep reports local, including any
Mac you do not own, even if the private repo is unavailable.
Also create it whenever Fish defines `IDE_PRIVATE`, including an empty value.

```fish
mkdir -p "$HOME/.local/share/n-ide/reports/local-only"
```

Keep all markers, including older ones, when disconnecting a private repo.
The marker blocks mobile delivery
for GUI apps and login agents that do not inherit Fish variables. Leave
[mobile reports](README.md#private-mobile-reports) disabled during setup.

## Link rules

1. Collect the available sources and choose one winner per destination
   before writing. Use the mappings below. For example, from the primary
   checkout, `ln -s "$PWD/git/gitconfig" "$HOME/.gitconfig"` creates a missing
   link. Create missing parent directories first.
2. Inspect each destination, including broken links, with `test -L` and
   `readlink`. Leave correct links alone. Recognize an existing link only
   when its exact target matches a documented source for that destination
   and name, including lower-priority sources.
3. Replace recognized links only when the winner changes. Remove an obsolete
   link only after a successful source scan confirms its absence. An identical hand-made link is indistinguishable from a
   managed link. Recheck the target immediately before unlinking. Never remove the source.
4. Preserve regular files, directories and unrelated links. Report conflicts
   with the path and expected source, continue independent work and mark the
   run incomplete if any remain. Return nonzero when running in a shell.

## Installation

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
brew install uv lld just cmake protobuf go deno pnpm
# Git
brew install lazygit git-delta git-lfs sem-cli
brew install glab worktrunk
```

Install these optional tools only if needed and permitted.

```bash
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
grep -qxF /opt/homebrew/bin/fish /etc/shells || echo /opt/homebrew/bin/fish | sudo tee -a /etc/shells
chsh -s /opt/homebrew/bin/fish
```

Then open Fish, check `IDE_PRIVATE` as described above and run the following.

```fish
mkdir -p ~/.local/bin
fish_add_path /opt/homebrew/bin
fish_update_completions
set -U fish_greeting
```

Use Fish's `$__fish_config_dir` for Fish destinations and
`$XDG_CONFIG_HOME` (default `~/.config`) for Starship.

| Source | Destination |
| --- | --- |
| `fish/config.fish` | `$__fish_config_dir/config.fish` |
| `fish/starship.toml` | `$XDG_CONFIG_HOME/starship.toml` |
| `fish/functions/*.fish` | `$__fish_config_dir/functions/<filename>` |
| `$IDE_PRIVATE/fish/functions/*.fish` | Same destination, private wins |

Skip absent optional function directories. Fish loads the private repository's
`fish/config.fish` after the base and `$__fish_config_dir/config.local.fish`
last. Leave the local file in place. Install missing plugins with Fisher.

```fish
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

Optionally [choose a pixel art icon theme](herdr/README.md#program-icons)
for Herdr programs and agents. The Lord of the Rings, Star Wars, Pokémon
Gen I and Digimon all work with the same terminal palette.

### 6. Git

| Source | Destination |
| --- | --- |
| `git/gitconfig` | `~/.gitconfig` |
| `git/gitignore` | `~/.gitignore` |
| `git/delta.config` | `~/.config/git/delta.config` |
| `git/.gitattributes` | `~/.gitattributes` |
| `git/lazygit.yml` | `~/Library/Application Support/lazygit/config.yml` |
| `git/worktrunk.toml` | `~/.config/worktrunk/config.toml` |

The Worktrunk hook requires Python 3. Check `python3 --version` before
linking the configuration. If the hook reports a Scratch Store conflict,
inspect the existing entry and preserve it.

Shared defaults enforce commit and tag signing (`gpgsign = true`). Keep
per-machine identity, signing keys, and optional private overrides in
`~/.gitconfig.local` (included last by `git/gitconfig`):

```ini
# Optional private defaults for matching repositories
# [includeIf "gitdir:~/Work/"]
#   path = ~/.gitconfig.private

[user]
  name = Your Name
  email = you@example.com
  signingkey = <key-id-or-ssh-pubkey>

# Optional SSH signing
# [gpg]
#   format = ssh
```

Git requires an explicit identity (`user.useConfigOnly = true`). A global
identity still applies to every repository that lacks an override. For a
public repository, pin the intended identity from inside its checkout.
Use your provider's no-reply address if you want to keep your email private.

```bash
git config --local user.name "Your Name"
git config --local user.email "your-public-address@example.com"
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

Check both identities before committing. Keep the output private.

### 7. Rust

Install rustup, `lld` (`ld64.lld` from [Packages](#2-packages)), and `kache`
before enabling the base Cargo config. It uses `kache` as the rustc wrapper
and `/opt/homebrew/bin/ld64.lld` as the Apple Silicon linker.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup component add rust-analyzer clippy
cargo install --locked kache cargo-binstall
cargo binstall bacon cargo-nextest cargo-insta cargo-hack sqlx-cli
```

For a base-only installation link `rust/cargo.toml` to
`${CARGO_HOME:-$HOME/.cargo}/config.toml`.

On a machine with overrides, use a regular `config.toml` in `$CARGO_HOME`
(`~/.cargo` by default). If it is the base symlink from above, move it
aside before creating the file. If you already have a regular config,
keep its settings in `config.local.toml` or below the top-level `include`.
Use absolute paths to the base and optional private repo, then include
the machine file last. This requires Cargo 1.94 or newer.

```toml
include = [
  "/absolute/path/to/n-ide/master/rust/cargo.toml",
  { path = "/absolute/path/to/private-repo/rust/cargo.toml", optional = true },
  { path = "config.local.toml", optional = true },
]
```

Use the private repo selected by `IDE_PRIVATE` or omit its entry if unset.
Cargo concatenates arrays such as `rustflags`. To replace the inherited flags entirely for an
environment, set `RUSTFLAGS` there.
[Cargo configuration reference](https://doc.rust-lang.org/stable/cargo/reference/config.html#including-extra-configuration-files)

### 8. Node and Python

Use an existing Node 18+ installation with npm or run `brew install node`
if missing. Open a new Fish shell and check both commands. Use uv for Python.

```fish
node --version
npm --version
mkdir -p "$__fish_config_dir/completions"
set -l completion "$__fish_config_dir/completions/uv.fish"
if not test -e "$completion"; and not test -L "$completion"
    uv generate-shell-completion fish > "$completion"
end
```

### 9. Neovim

Neovim needs Node, rust-analyzer and the Treesitter CLI. Mason installs
the other tools on the first start.

```bash
brew install neovim tree-sitter-cli
brew install TheZoraiz/ascii-image-converter/ascii-image-converter
```

Link the `nvim` directory to `~/.config/nvim`.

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

Install the agent CLIs you use. Include an agent if its command or its
configuration directory exists. For `agy`, also check `~/.gemini/antigravity-cli`.
Link `ai/AGENTS.md` to each rules file and each winning skill directory
to `skills/<name>` under the corresponding directory.

| Command | Directory | Rules file |
| --- | --- | --- |
| `claude` | `~/.claude` | `CLAUDE.md` |
| `codex` | `~/.codex` | `AGENTS.md` |
| `pi` | `~/.pi/agent` (also detect `~/.pi`) | `AGENTS.md` |
| `agy` | `~/.gemini/config` | `AGENTS.md` |

For installed agents, clone the upstream skills once if missing.

```bash
git clone --depth 1 https://github.com/mattpocock/skills.git ~/.local/share/n-ide/mattpocock-skills
```

Choose skills by directory name. Require a `SKILL.md` in each directory.
The last matching source wins.

1. `~/.local/share/n-ide/mattpocock-skills/skills/{engineering,productivity}/*`
2. `ai/skills/*` in the Primary Worktree
3. `$IDE_PRIVATE/ai/skills/*` when configured. Use `$IDE_PRIVATE/skills/*`
   only when the private `ai/skills` directory is absent.

The Pi scratch wiki defaults to `wiki/` inside `n-ide/master` (gitignored).
Set `PI_SCRATCH_WIKI_DIR` to store it elsewhere.

#### Tokyo Night status line for AI CLIs

`gpt-6.3 (astra) - medium ████░░░░░░ 84,000 tokens (42%)`

The model and reasoning level come first. The bar, token count and percentage
show how much context the current conversation uses. The count can drop after
compaction. Each CLI supplies its own percentage, which may reflect its
auto-compaction threshold. A question mark means the value is unavailable.

Configure the footer for each installed CLI from the Primary Worktree.
Skip matching settings. Preserve custom status lines and report any
conflicts. Codex, Claude Code and Antigravity share a
[Python 3 script](ai/statusline/tokyo.py#L21-L72) that uses only the standard
library. Pi uses a [footer extension](ai/statusline/pi.ts#L8-L32).

##### Claude Code and Antigravity CLI

Run `echo "$PWD/ai/statusline/tokyo.py"` in Fish. Replace
`/absolute/path/to/tokyo.py` below with the printed path. Merge the
`statusLine` key into each CLI's settings, keeping any unrelated keys.

[Claude Code](https://code.claude.com/docs/en/statusline) in `~/.claude/settings.json`

```json
{
  "statusLine": {
    "type": "command",
    "command": "python3 -I '/absolute/path/to/tokyo.py' claude"
  }
}
```

[Antigravity CLI](https://antigravity.google/docs/cli/statusline/) in
`~/.gemini/antigravity-cli/settings.json`

```json
{
  "statusLine": {
    "type": "command",
    "command": "python3 -I '/absolute/path/to/tokyo.py' agy"
  }
}
```

Both commands use the current input count, including cache reads and writes.
They read the CLI's JSON payload directly and never open the transcript.

##### Pi

Follow the [link rules](#link-rules) to link `ai/statusline/pi.ts` to
`~/.pi/agent/extensions/tokyo-night.ts`. Pi loads the
[extension](https://docs.pi.dev/latest/extensions) at startup and replaces
the built-in footer. Tested with Pi 1.10.0.

##### Codex CLI

Use `command codex` to bypass the Fish alias. Check that the CLI lists the
experimental feature and inspect the provider registration (tested with
Codex CLI 0.177.4).

```fish
command codex features list | grep tui_extensions_statusline
command codex mcp get tokyo-night
```

If the feature is available and the provider is missing, register it once.

```fish
command codex mcp add tokyo-night -- (command -s python3) -I -u "$PWD/ai/statusline/tokyo.py"
```

Merge these keys into `~/.codex/config.toml`. Reuse existing tables and keep
your built-in `status_line` list as a fallback.

```toml
[features]
tui_extensions_statusline = true

[tui]
status_line_provider = { server = "tokyo-night", tool = "statusline" }
status_line_use_colors = true
```

If the built-in footer persists after restarting Codex, open `/statusline`
and select **Choose a status line provider** > **Tokyo Night**.

## Updating an existing machine

Review the [configuration policy](#configuration-policy) first.
Check the [local-only marker](#local-only-reports)
on Macs that must keep reports local and whenever `IDE_PRIVATE` is defined.

After pulling changes into the Primary Worktree, linked file edits are
already visible. Restart affected programs to reload settings. For added,
removed or renamed sources, new agents or changed overrides, repeat the
[link rules](#link-rules) for the affected sections and verify the result.
Check for missing packages before installing anything. Skip bootstrap.
For a new CLI or a changed provider path, revisit the
[status line](#tokyo-night-status-line-for-ai-clis) settings.
Finish with [Verification](#verification).

Refresh upstream skills only when requested. Check the cached repository's
origin and working tree first. With a clean checkout tracking the expected
remote, use `git pull --ff-only` there and rescan skills. Preserve local
changes or diverged history and report any failed update.

### Migrating from n_sync

- Retire the Fish function link only if it still points to this checkout's
  `fish/functions/n_sync.fish`. Open a new shell afterward.
- Remove the old `conf.d/private.fish` link only if it points to the
  configured private repository's `fish/config.fish` and that file is accessible.
- No manifests are required. Ignore old `.n_sync-private` files.
  After moving or disconnecting a private repository, flag links to
  unknown sources for manual review. Preserve them.

## Verification

Open a fresh interactive Fish shell in the Primary Worktree. Check the
installed destinations against the tables above, including the active
`STARSHIP_CONFIG` and `WORKTRUNK_CONFIG_PATH` if set. Report differences
without replacing local files. Run the smoke test with the installed
configuration. Do not redirect it to files in the checkout.

Check conflicts separately in a disposable Repo Container with the new
hook installed. Run `wt hook pre-start` twice in a Sibling Worktree and
verify the same link still resolves to the primary store. In fresh fixtures,
try a file, directory, unrelated symlink and broken symlink at the sibling
destination, then a symlink at the primary store. Each conflict must stop
the hook and leave the existing entry and its contents intact.

```fish
# Fish syntax and destination checks
fish -n fish/config.fish
type -t wt  # function
node --version
npm --version
python3 --version
set -l config ~/.config
set -q XDG_CONFIG_HOME[1]; and set config "$XDG_CONFIG_HOME"
set -l prompt_config "$config/starship.toml"
set -q STARSHIP_CONFIG; and set prompt_config "$STARSHIP_CONFIG"
set -l wt_config ~/.config/worktrunk/config.toml
set -q WORKTRUNK_CONFIG_PATH; and set wt_config "$WORKTRUNK_CONFIG_PATH"
test "$__fish_config_dir/config.fish" -ef "$PWD/fish/config.fish"; or echo "Check Fish startup"
test "$prompt_config" -ef "$PWD/fish/starship.toml"; or echo "Check Starship"
test "$wt_config" -ef "$PWD/git/worktrunk.toml"; or echo "Check Worktrunk"
test ~/.config/nvim -ef "$PWD/nvim"; or echo "Check Neovim"
test ~/Library/Application\ Support/lazygit/config.yml -ef "$PWD/git/lazygit.yml"; or echo "Check LazyGit"
test ~/.gitconfig -ef "$PWD/git/gitconfig"; or echo "Check Git defaults"
test ~/.gitignore -ef "$PWD/git/gitignore"; or echo "Check Git ignores"
test ~/.gitattributes -ef "$PWD/git/.gitattributes"; or echo "Check Git attributes"
test ~/.config/git/delta.config -ef "$PWD/git/delta.config"; or echo "Check Delta include"
git config --show-origin --get-regexp '^(core\.(excludesfile|attributesfile)|user\.useconfigonly|commit\.gpgsign|tag\.gpgsign)$'
git var GIT_AUTHOR_IDENT >/dev/null; and git var GIT_COMMITTER_IDENT >/dev/null

# Git includes, Delta, LazyGit YAML, and Worktrunk config
git config --show-origin --get delta.plus-style
delta --version
ruby -ryaml -e 'c = YAML.load_file("git/lazygit.yml")["customCommands"].find { |x| x["key"] == "Z" }["command"]; s = c[/sh -c \x27(.*)\x27/m, 1]; abort unless s && system("sh", "-n", "-c", s)'
wt config show

# Worktrunk Repo Container, Scratch Store symlink, Starship, and headless Neovim 0.12
set -l tmp (mktemp -d); or return 1
set -l smoke_rc 0
begin
  mkdir -p $tmp/demo/main/src/api $tmp/flat/not-main
  git -C $tmp/demo/main init -q -b main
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
  and starship module directory --path $tmp/demo/main/src/api --logical-path $tmp/demo/main/src/api | rg -q 'demo/main/src/api'
  and nvim --headless -c 'lua local ok, g = pcall(require, "utils.git"); local ok2, sc = pcall(require, "utils.status_context"); if not ok or type(g.return_from_lazygit) ~= "function" or not ok2 then vim.cmd.cq() end; vim.cmd.cd("'$tmp'/demo/main"); if sc.project_name() ~= "demo" then vim.cmd.cq() end; for _, c in ipairs({ { "'$tmp'/demo/main", "demo" }, { "'$tmp'/demo/feat-alpha", "demo" }, { "'$tmp'/flat/not-main", "" } }) do vim.cmd.cd(c[1]); vim.cmd.edit(c[1] .. "/smoke.txt"); if sc.project_name() ~= c[2] then vim.cmd.cq() end end' +q
end; or set smoke_rc 1
rm -rf $tmp
test $smoke_rc -eq 0; or echo "Worktree smoke test failed" >&2

# Check for kache and ld64.lld in the compiler command. A successful build alone is insufficient.
set -l rust_tmp (mktemp -d); or return 1
cargo init --quiet --name smoke $rust_tmp; and cargo run -vv --manifest-path $rust_tmp/Cargo.toml
set -l rust_rc $status; rm -rf $rust_tmp
test $smoke_rc -eq 0; and test $rust_rc -eq 0
```

For each installed agent, compare the rules link and every expected skill
link with the winning source. Check Fish functions the same way. Confirm
that private overrides win and that a second inspection proposes no changes.

For each configured status line, restart the CLI and check the model and
reasoning level. Send a prompt and check that the token count updates.
Each filled block represents roughly 10% of the context window. If colors
are missing, check `NO_COLOR` and try a true-color terminal.

Report changed paths, skipped optional steps, conflicts and failed checks.
