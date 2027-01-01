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
| [Agent skills](#11-ai) | Install Rendres as a plugin. Private links take precedence over upstream links. |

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
for manual review. Keep local settings.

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

Clone this repo into `n-ide/master`. The **Repo Container**
(`n-ide/`) holds the **Primary Worktree** (`master/`) and any **Sibling Worktrees**
created beside it. Run the remaining setup steps from `n-ide/master` so the
configuration symlinks point to the primary checkout.

```bash
brew install gh
mkdir -p n-ide
git clone https://github.com/presedo93/n-ide.git n-ide/master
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

#### Resume a session

Run `recall` in the target checkout to select a Codex, Antigravity or
Claude Code session with fzf. Use `recall --list` to print matches and IDs.
The function reads local CLI history on demand using sqlite3 and jq.
Discovery of removed siblings assumes the Repo Container layout with a
matching `origin/HEAD`. Deleted conversations cannot be recovered.

Codex receives `-C "$PWD"`. Other clients may retain their original
workspace. Check the directory before editing.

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
for Herdr programs and agents. Both The Lord of the Rings and Star Wars
work with the same terminal palette.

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

Neovim 0.13 or newer needs Node, rust-analyzer and the Treesitter CLI. Mason installs
the other tools on the first start.

```bash
brew install neovim tree-sitter-cli
nvim --clean --headless +'if !has("nvim-0.13") | cquit | endif' +qa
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
Link `ai/AGENTS.md` to each rules file under the corresponding directory.

| Command | Directory | Rules file |
| --- | --- | --- |
| `claude` | `~/.claude` | `CLAUDE.md` |
| `codex` | `~/.codex` | `AGENTS.md` |
| `agy` | `~/.gemini/config` | `AGENTS.md` |

For installed agents, clone the upstream skills once if missing.

```bash
git clone --depth 1 https://github.com/mattpocock/skills.git ~/.local/share/n-ide/mattpocock-skills
```

#### Rendres plugin

Run the commands for each installed CLI from the Primary Worktree root.
Keep private files outside `ai/` because clients can copy the entire plugin
directory. Preserve unrelated marketplaces and plugins with conflicting names.

```sh
# Codex
codex plugin marketplace add "$PWD"
codex plugin add rendres@n-ide

# Claude Code
claude plugin marketplace add "$PWD"
claude plugin install rendres@n-ide

# Antigravity
agy plugin install "$PWD/ai"
```

Compare the installed skills before updating and again after installation.
Run the matching command from the Primary Worktree. These examples use the
default locations for version 1.0.0. If locations or versions differ, use
the active plugin directory reported by the client.

```sh
# Codex
diff -qr ai/skills "${CODEX_HOME:-$HOME/.codex}/plugins/cache/n-ide/rendres/1.0.0/skills"
# Claude Code
diff -qr ai/skills "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/plugins/cache/n-ide/rendres/1.0.0/skills"
# Antigravity
diff -qr ai/skills "$HOME/.gemini/config/plugins/rendres/skills"
```

Exit 0 is silent and confirms matching contents. Exit 1 lists differences
even when the version is unchanged. Check for local edits before updating.
A higher exit code means the check failed. Resolve missing paths or read
errors and repeat. If differences persist, verify the marketplace source
and refresh the affected plugin before relying on it.

Restart the client and check `codex plugin list`, `claude plugin list` or
`agy plugin list`. Confirm all listed [skills](README.md#available-skills).
Try `$rendres:explore` in Codex or `/rendres:explore` in Claude Code.
Use the short name if the client omits the prefix.

Optionally run `$rendres:setup` in a project to discover its conventions,
interfaces and test environments. Repeat with a topic such as
`$rendres:setup verification` to refresh local knowledge. Setup is explicit
and never required for planning, checking or proving a change.

After verifying each install, retire standalone links targeting the matching
`ai/skills/<name>` in the Primary Worktree, including the former names
`code-explorer`, `code-review`, `operator`, `ponytail`, `scratch`, `visualize`
and `worktree`. Follow the [link rules](#link-rules), including for broken
links. For clients without plugin support, link `ai/skills/*` by short name.

#### Standalone skills

Link directories containing `SKILL.md` to each client's `skills/<name>`.
Choose one source per name in this order, with later sources taking priority.

1. `~/.local/share/n-ide/mattpocock-skills/skills/{engineering,productivity}/*`
2. `ai/skills/*` only for clients without plugin support
3. `$IDE_PRIVATE/ai/skills/*` when configured, falling back to
   `$IDE_PRIVATE/skills/*` only when the former directory is absent

Private skills stay separate from the `rendres:` namespace. A private skill
named `review` does not replace `rendres:review`.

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
library.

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

After pulling changes into the Primary Worktree, linked file edits are
already visible. Restart affected programs to reload settings. For added,
removed or renamed sources, new agents or changed overrides, repeat the
[link rules](#link-rules) for the affected sections and verify the result.
Check for missing packages before installing anything. Skip bootstrap.
For a new CLI or a changed provider path, revisit the
[status line](#tokyo-night-status-line-for-ai-clis) settings.
Finish with [Verification](#verification).

Check [Rendres plugin parity](#rendres-plugin) after changing public skills.
Repeat installation for new clients or stale copies and verify again. Recheck standalone
links when changing the private layer.

Refresh upstream skills only when requested. Check the cached repository's
origin and working tree first. With a clean checkout tracking the expected
remote, use `git pull --ff-only` there and rescan skills. Preserve local
changes or diverged history and report any failed update.

## Verification

Open a fresh interactive Fish shell and verify the installed configuration.

- Check that managed symlinks resolve to their expected sources.
- Confirm that Fish, Starship, Git, LazyGit and Worktrunk load correctly.
- Start Neovim and check for startup errors.
- Verify the Rust compiler wrapper and linker when configured.
- Check agent rules, skills, private overrides and status lines.
- Confirm that repeating the setup requires no changes.

Report changed paths, skipped steps, conflicts and failed checks.
