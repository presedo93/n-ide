# All about dotfiles

This repo holds the config of my macOS setup. "Setup" installs and links it.
"Reference" describes each config, so it can be rebuilt from scratch.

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

Log in to GitHub and clone this repo. Run every later step from its root:

```bash
brew install gh
gh auth login
mkdir -p ~/Stuff && gh repo clone presedo93/n-ide ~/Stuff/n-ide
cd ~/Stuff/n-ide
```

### 2. Packages

The main Homebrew packages. Later steps add their own.

```bash
# Shell
brew install fish fisher starship eza bat fzf ripgrep fd jq direnv
# Toolchains
brew install mise uv lld sccache just cmake protobuf go deno pnpm
# Git
brew install lazygit git-delta difftastic diff-so-fancy git-lfs sem-cli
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
fish_add_path /opt/homebrew/bin/ ~/.local/bin
fish_update_completions
set -U fish_greeting

mkdir -p ~/.config/fish/functions
ln -svf $PWD/fish/config.fish ~/.config/fish/config.fish
ln -svf $PWD/fish/starship.toml ~/.config/starship.toml
ln -svf $PWD/fish/functions/*.fish ~/.config/fish/functions/

fisher install jethrokuan/z patrickf1/fzf.fish jorgebucaran/autopair.fish \
  gazorby/fish-abbreviation-tips fishingline/safe-rm
```

### 5. Herdr.app

On Apple Silicon, install the native Herdr desktop app and open it:

```bash
brew install --cask herdr-app
open -a Herdr
```

Complete the first-run setup and install `herdr-core` if prompted. On the panel
selection screen, leave **Files** and **Changes** unchecked to hide their
buttons on the tab bar (on an existing installation, `herdr-app do app.welcome`
reopens that screen). Run `herdr-app --version` and `hc --version` to check the
installed versions. [Herdr installation guide](https://github.com/herdrdev/herdr-app/blob/v0.1.18/README.md)

The full configuration (themes, preferences, layout `rene`, custom mods, keys
and `herdr-nvim`) is documented under [Herdr.app](#herdrapp).

### 6. Git

```bash
ln -svf "$PWD/git/gitconfig" ~/.gitconfig
ln -svf "$PWD/git/gitignore" ~/.gitignore
ln -svf "$PWD/git/delta.config" ~/delta.config
ln -svf "$PWD/git/.gitattributes" ~/.gitattributes
mkdir -p "$HOME/Library/Application Support/lazygit"
ln -svf "$PWD/git/lazygit.yml" \
  "$HOME/Library/Application Support/lazygit/config.yml"

brew install dlvhdr/formulae/diffnav
gh extension install dlvhdr/gh-dash
gh extension install dlvhdr/gh-enhance
sem setup
```

Add the `-v` flag to the wrapper that `sem setup` creates.

### 7. Rust

Install rustup, then `kache` and `lld` before the cargo config. The config
uses `kache` as the rustc wrapper and `lld` as the linker, so cargo fails
without them.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup component add rust-analyzer clippy
cargo install --locked kache cargo-binstall

mkdir -p ~/.cargo
ln -svf $PWD/rust/cargo.toml ~/.cargo/config.toml
cargo binstall bacon cargo-nextest cargo-insta cargo-hack sqlx-cli
```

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

colima runs Docker on a light VM, instead of Docker Desktop or OrbStack.

```bash
brew install colima docker docker-compose docker-buildx
```

Run `brew info docker` to link the docker CLI to colima.

### 11. AI

`n_sync` (linked into `~/.config/fish/functions/` in step 4) clones
`mattpocock/skills` (`engineering` and `productivity`) into
`~/.local/share/n-ide/mattpocock-skills` on first run and symlinks
`ai/AGENTS.md` plus skills in precedence order
(`mattpocock/skills` -> `ai/skills/*` -> `$IDE_PRIVATE/ai/skills/*`) into
whichever of Claude, Codex, Pi and Antigravity CLI are installed on the
machine:

```fish
n_sync
```

Pass `--update` to fetch the latest upstream `mattpocock/skills`, prune stale
symlinks and refresh all agents:

```fish
n_sync --update
```

`ai/AGENTS.md` keeps the core Ponytail minimalism ladder always active when
writing code, `ai/skills/ponytail` switches session intensity (`ultra`,
`full`, `lite`, `off`), `ai/skills/code-review` overrides Matt's `code-review`
with a 4-lens parallel review panel scored 1-5, and `ai/skills/prove` runs
empirical feature verification in an isolated subagent, saving reusable recipes
and proof bundles in `.scratch/` (feeding `ai/skills/pr-draft`).

On work machines, point `IDE_PRIVATE` to a separate company repository
(with `ai/skills/*` and optional `fish/config.fish` and `fish/functions/*.fish`)
so private skills stay outside this repo:

```fish
set -Ux IDE_PRIVATE ~/Stuff/<work-repo>
n_sync
```

`n_sync` also links `fish/functions/*.fish` (from this repo and `$IDE_PRIVATE`)
into `~/.config/fish/functions/` and `$IDE_PRIVATE/fish/config.fish` into
`~/.config/fish/conf.d/private.fish`.

The Pi scratch wiki defaults to `$HOME/Stuff/n-ide/wiki`, which git ignores.
Set `PI_SCRATCH_WIKI_DIR` to move it.

## Reference

### Herdr.app

This reference recreates the native Herdr desktop setup on macOS using
Herdr.app 0.1.20, `herdr-core` 0.1.23 and a personal layout named `rene`. All
paths below are relative to `~/.config/herdr-app/`. The app supplies
`AGENTS.md`, `herdr.d.ts` and `gpui-kit.d.ts` in its configuration directory;
use them as the API reference when editing or implementing mods.

#### 1. Terminal preferences

Create the theme files described under [Theme values](#theme-values), then
merge the following preferences into `settings.json`.

| Setting | Value |
| --- | --- |
| `theme` / `appearance` | `tokyo-night-night` / `dark` |
| `font` / `font_size` / `zoom` | `DankMono Nerd Font` / `13` / `1` |
| `font_ligatures` | `true` |
| `terminal_cell_width` / `terminal_line_height` | `0.98` / `1.04` |
| `terminal_scroll_speed` / `minimum_contrast` | `1` / `1` |
| `sounds.enabled` / `telemetry` | `true` / `false` |
| `worktrees.directory` | `~/.worktrees` |

The terminal uses DankMono at 98% cell width and 104% line height. Leave
`ui_font` at its default, Geist. Herdr.app has no independent controls for font
thickening strength, baseline offset, underline position or thickness, or
cursor thickness.

#### 2. Personal layout (`rene`)

On a fresh installation, clone the shipped desktop layout with the app open.
The clone command selects the new layout. If `rene` already exists, select it
with `herdr-app do layout.switch --name rene` and edit it in place.

```bash
herdr-app do layout.clone '{"name":"main","as":"rene"}'
```

Edit `layouts/rene.json`. Use the node IDs below to apply the changes to the
clone. The shipped `main` layout provides the other nodes, mods and sizes.

| Node | Changes to the clone |
| --- | --- |
| `root` | Set `theme` to `tokyo-night-night`, `background` to `canvas`, `window_blur` to `true` and `terminal_opacity` to `0`. Keep `terminal_padding` at `[14, 12]` and the divider at 1 px in color `border`. |
| `root` window controls | Set `titlebar` to `none` and `traffic_lights` to `[-80, 0]`. This removes the top strip and places the close, minimize and zoom buttons outside the visible window. |
| `sidebar` | Remove this fixed column from the root's children. Add the floating sidebar described in step 3. |
| `work` | Keep `work-body` and `status`. Remove the fixed `tabs` block (and any outer sheet margins). Step 7 adds floating tabs. |
| `work-body` | Set both `padding` and `gap` to `0`. Keep the optional right-hand `panel` hidden. |
| `main` | Set the block's `background` to `#1a1b26a3`. Remove the separate `background` from `content.pane`. |
| `main.content.pane` | Set `gap` to `0`, `radius` to `1` and `lone` to `false`. Keep a 1 px `border` using the theme's `border` color. Set `focus` to width `1` and color `#f9e2af`. Keep the `pane` header at the top, 30 px high, with `reveal` set to `always`. |

The yellow border follows the focused split. A single pane has no frame.
The 1 px radius keeps Neovim's row colors inside the grid.
The main block supplies the terminal tint: the final alpha byte `a3` gives
about 64% opacity, and the transparent terminal layer lets it show through.
Herdr exposes a boolean for window blur; macOS chooses the radius.
Choose **Window > Zoom** to maximize Herdr in the current desktop Space.

#### 3. Floating sidebar

Add a root `floating` entry with ID and content mod `floating-sidebar`.
Set `edge` to `right` and `align` to `center`. Omit `peek`. Herdr places
the frame 12 px from the right edge and rounds its corners. The terminal
keeps the full width of the window. Preserve the completion notice in the
same array (step 6).

Hide the bottom status line with `herdr-app do layout.hide --id status`.
The floating sidebar contains only Spaces and Agents. In **Sort agents**,
choose **Grouped by space**.

Clone the built-in Spaces mod to customize its rows:

```bash
herdr-app do mod.clone '{"name":"spaces","as":"space-names"}'
```

In `mods/space-names/main.js`, show an 18 px program icon beside each space
name. Use the focused pane in that space's active tab. For an inactive
space, read the tab's last focused pane ID from `view.json` at
`tabs[tabId].focused`. Refresh it when Herdr saves the view. Resolve the ID
against live `panes()` so the icon follows the program running in that pane.
Draw `program.icon` with `svg` and the foreground color when `program.tint`
is true. Otherwise use `image`. Fall back to the space's colored initial or
leading emoji when the pane or icon is unavailable.

Keep the worktree indent, selection highlight, click, drag and menu. Remove
the trailing `gitTail` element and truncate long names at the row edge.
Run `herdr-app check ~/.config/herdr-app/mods/space-names`.

Create `mods/floating-sidebar/` with `place` set to `none` in its manifest.
Copy the customized `space-names/main.js` into that folder as `spaces.js`.
Copy the installed `agents/main.js` as `agents.js`. Herdr resolves local
imports inside each mod's own folder. Refresh these copies when you update
either list.

In `main.js`, import both views. Construct each once and call its `init`
with the sidebar's context. Call both views' `render(cx)` from the sidebar's
render method so each list sees current app data. Give them equal heights
and clip their scroll areas. Set the background of each list's rendered
root to `#00000000` before adding it to the sidebar. The native floating
frame supplies the translucent tint. Use a 266 px content width for a
268 px frame at 100% zoom.
Size the whole frame to 92% of the current window height (read from
`globalThis.window?.viewport_size?.()?.height`). Subtract the two
1 px borders from that target, divide by the UI zoom, then subtract 10 px
for the vertical padding. Centering leaves 4% above and below. Stop left
mouse-down propagation on the content so dragging a space leaves the frame in
place.

Place a 32 × 24 px button in the bottom-right corner below the lists.
Center `mods/workspace-chrome/chevron-right.svg` at 11 px inside the button.
Use the theme's `muted` color and the tooltip `Hide sidebar (Cmd+B)`.
On click, run `floating-sidebar.toggle`, the same command as `Cmd+B`.

Listen for `toggle` with `nextCommand()` in a `cx.spawn` loop. Start hidden
on first use. On each toggle, invert the open state, save it in local
storage and call `cx.notify()`. Return an empty `div()` while closed so
the floating frame has zero width and height. Validate the assembled mod
with `herdr-app check ~/.config/herdr-app/mods/floating-sidebar`.

#### 4. Space switcher

Create a personal mod in `mods/space-switcher/`. Its manifest, `mod.json`,
has title `Switch space` and `place` set to `none`. For `overlay`, use
`kind` = `popup`, `at` = `top`, `offset` = `40`, `width` = `460` and
`height` = `0.7`.

In `main.js`, export a GPUI `View` as the default. Use Herdr's `spaces()`
for the ordered list, `InputState` and `Input` for search, and a
`ScrollHandle` for the results. Use the built-in picker in `mods/picker/`
as a reference for input focus and overlay dismissal.

| Interaction | Required behavior |
| --- | --- |
| Open | Show a search field and one row per space in sidebar order. Focus the field immediately. Highlight the active space by ID and scroll it into view. If no space is active, highlight the first available row. |
| Identify a space | A small literal `->` marks the active space. The highlighted row is where Enter will go. Show the space name on every row. If names repeat anywhere in the full list, show the machine and folder when available, joined with ` · `. If both name and location repeat, append `#` and the space index. |
| Type | Trim the query and match a case-insensitive substring against the name or location. Preserve sidebar order. Highlight the first match and scroll it into view after each edit. |
| Navigate | Up and Down move through the matches and wrap at either end. Keep the highlighted row visible. The mouse wheel scrolls the list. |
| Select | Enter selects the highlighted space. A click selects the clicked row. In either case, close this overlay with `closeOverlay(props().overlay)` and run `space.select` with the space's `id`. |
| Cancel or find no match | Escape closes the popup. An empty result shows `No matching spaces`. Enter and the arrow keys have no effect on empty results. |

Let the native popup frame paint the `popover` background once. Leave the
switcher's root transparent. Use `foreground` for text, `selected` for the
highlight, `hover` for feedback and `muted` for the marker and location. Give
the popup 8 px padding and a 4 px gap. The 34 px search field uses 14 px text
and the placeholder `Find a space…`. Show up to eight 32 px rows before
scrolling. Use 10 px horizontal row padding, an 8 px gap and 4 px corners.
Set the marker in 10 px type in a 12 px column, the name in 13 px and the
location in 11 px. Truncate long names and limit the location to 240 px.
Use the space ID as the row key so renames and duplicate names work.

#### 5. Key bindings (`keys.json`)

Start with the macOS `keys.json` generated by Herdr.app. Apply the
following bindings in its `global` section. In a string binding, the text
after the colon supplies the command argument. For `tab.move`, use an object
with `command` set to `tab.move` and a numeric `by` field inside `args`.

| Global key | Command |
| --- | --- |
| `cmd-o` | `mod.open:space-switcher` |
| `cmd-up` / `cmd-down` | `space.prev` / `space.next` |
| `cmd-y` | `herdr-nvim.files` (toggle the Neovim pane) |
| `cmd-e` | `herdr-nvim.reveal` (focus the current file in the tree) |
| `shift-f2` | `space.rename` |
| `cmd-left` / `cmd-right` | `tab.prev` / `tab.next` |
| `cmd-u` / `cmd-i` | `tab.move` with `by` set to `-1` / `1` |
| `cmd-h` / `cmd-j` / `cmd-k` / `cmd-l` | `pane.go:left` / `pane.go:down` / `pane.go:up` / `pane.go:right` |
| `cmd-s` / `cmd-x` / `cmd-z` | `pane.split:down` / `pane.close` / `pane.zoom` |

Remove `cmd-left` and `cmd-right` from the **terminal** section. Terminal
bindings take precedence and would intercept the global tab shortcuts.

In the `layout:rene` section, bind `cmd-b` to `floating-sidebar.toggle`,
`cmd-g` to `floating-tabs.toggle`, `cmd-r` to `floating-agents.toggle`,
`cmd-shift-g` to `floating-lazygit.toggle` and `cmd-shift-t` to
`floating-lazygit.shell`.

The stock bindings complete the workflow. `Cmd+P` opens the full picker,
`Cmd+Shift+P` the command palette and `Cmd+,` Settings. Use `Cmd+N` to create a
space and `Ctrl+1..9` to select one by position. Use `Cmd+T/W` to open or close
a tab, `Cmd+1..9` to select a tab and `Cmd+D` to split right.
[macOS default key map](https://github.com/herdrdev/herdr-app/blob/v0.1.18/defaults/keys.macos.json)

#### 6. Completion notices and floating agent bar

Copy the stock `toast` mod to `mods/agent-ready`. In the root of
`layouts/rene.json`, set `toast` to `agent-ready`. Add a `floating` entry
with ID `agent-ready` and content mod `agent-ready`. Set its `edge` to
`top` and its `align` to `center`. Herdr supplies the frame and the 12 px
inset from the window edge.

The mod runs once per notification and once as the floating view. In the
notification instance, recognize a completion by its `info` level, title
ending in ` finished`, and `agent.focus` action with a terminal argument.
Append its overlay ID, title, body, original action and expiry time to a
shared queue, then close that overlay. Use the supplied timeout or 5000 ms.
Use the stock toast renderer for other notifications.

In the instance with `props().float`, stack one 320 × 50 px row per live
notice. Put a 6 px dot in the theme's `done` color beside the agent title
and muted space/tab name. Set a timer for the next expiry. On click, remove
that notice and run its original action. Return an empty `div()` when the
queue is empty so the frame collapses. Leave keyboard focus in the terminal.
Keep the completion rows and the regular toast root transparent. Their
native frames supply the background. Set opacity on the theme color so
text, icons and status dots retain their contrast.

Create `mods/floating-agents/` with `place` set to `none` in `mod.json` and
copy `mods/agent-ready/main.js` into it as `completion-notices.js`. In
`main.js`, import and instantiate `completion-notices.js` (passing
`{ float: true }`), listen for `toggle` via `nextCommand()`, persist the open
state in local storage (starting hidden), and return an empty `div()` when
closed and no completion notices are live.

In the top-center floating entry, change the content mod to `floating-agents`.
Keep `agent-ready` as the root toast handler. `Cmd+R` toggles its single row
of up to three agents sorted by urgency (`blocked` > `done` > `working` >
`idle`). An amber dot marks a blocked agent, a green check marks an unseen
completion and a spinner marks work in progress. Click an agent to focus it
(`agent.focus`) or `+N` to open a popup overlay with the full list. Completion
notices appear below the row, including when a new agent finishes. Validate
with `herdr-app check ~/.config/herdr-app/mods/floating-agents`.

#### 7. Floating tabs and copy notice

Create `mods/floating-tabs/` with `place` set to `none` in `mod.json`, copy
`mods/tabs/main.js` into it as `tabs.js`, and add `copy-notice.js` alongside
`main.js`.

In `copy-notice.js`, observe mouse-selection releases with
`on_window_mouse_up("left", ...)` and `focused()?.selection`. When
`copy_on_select` is enabled (the default) and a selection is present on
release, show “Copied to clipboard” for 1.8 seconds (above the tabs when
visible, or alone when the tabs bar is hidden). Hold Shift while dragging in
programs that capture the mouse.

In `main.js`, import both views, construct and initialize each once, strip the
tab bar's background (`#00000000`) and bottom border so the native floating
frame supplies the tint, and keep listening for `on_window_mouse_up("left", ...)`
on an empty `div()` while hidden. Listen for `toggle` via `nextCommand()`,
start open and remember visibility in local storage (`Cmd+G` toggles it).
Validate with `herdr-app check ~/.config/herdr-app/mods/floating-tabs`.

In the root `floating` array of `layouts/rene.json`, add this entry:

```json
{ "id": "floating-tabs", "content": { "mod": "floating-tabs" }, "edge": "bottom", "align": "center" }
```

#### 8. Neovim integration (`herdr-nvim`)

Link this repository's `nvim/` profile to `~/.config/nvim` as described in
[Neovim](#9-neovim). If you instead install the profile under a custom
`NVIM_APPNAME` (such as `~/.config/nvim-custom`), set the matching environment
in `~/.config/herdr-nvim/config.toml`:

```toml
[sidebar]
nvim_env = ["NVIM_APPNAME=nvim-custom"]
```

With Herdr open on layout `rene`, install the desktop mod at the version
used here. Keep the native Files tree and the layout's 368 px panel width:

```bash
curl -fsSL https://raw.githubusercontent.com/ChmaraX/herdr-nvim/v1.3.1/install.sh |
  sh -s -- --app --version v1.3.1 -- --panel-width 368
```

In `layouts/rene.json`, set `"background": "chrome"` on the block with ID
`files`. The tree uses the active Herdr theme's translucent sidebar color.
In `keys.json`, remove the installer's `cmd-shift-e` binding (step 5 assigns
the reveal action to `cmd-e`).

In `mods/herdr-nvim/sync.js`, add these three lines to `filesNvimOnly(cx)`
immediately after `const nvimOpen = this.nvimOf(f.tab);`:

```js
this.tabState(f.tab).kept = !nvimOpen;
const panel = panelState(layout());
if (nvimOpen && panel?.files) this.panelTo(false, () => hidePanel(panel));
```

This keeps the tree hidden when returning to the tab and closes it with
the editor if it is visible. A mod update can replace this local change.
After an update, check the shortcuts and reapply the change if needed:

```bash
herdr-app check ~/.config/herdr-app/mods/herdr-nvim
herdr-app check ~/.config/herdr-app/mods/herdr-nvim-header
```

#### 9. Floating terminal and LazyGit

Install LazyGit with `brew install lazygit` (included in [Packages](#2-packages)).
Create `mods/floating-lazygit/` with `place` set to `none` in `mod.json` and
add this entry to the `floating` array in `layouts/rene.json`:

```json
{ "id": "floating-lazygit", "content": { "mod": "floating-lazygit" }, "edge": "top", "align": "end" }
```

| Shortcut | Command | Opens | Exit |
| --- | --- | --- | --- |
| `Cmd+Shift+T` | `floating-lazygit.shell` | A shell in the focused terminal's directory | Run `exit` |
| `Cmd+Shift+G` | `floating-lazygit.toggle` | LazyGit in the focused terminal's Git worktree | Press `q` |

Spawn sessions with `hc run --json --bg --no-parent --no-notify` and labels
recording the tool (`shell` or `lazygit`) and key (`<machine>:<worktree>` or
`<machine>:<cwd>` outside a worktree for shells). Open each panel with
`openOverlay({ kind: "dialog", width: 0.8, height: 0.8, layout: ... })` so it
centers at 80% × 80%, focuses its terminal automatically without calling
`pane.focus`, and routes `Esc` to the terminal program. Include a 0 px tracker
block inside the dialog layout whose `close()` hook clears shared open state
when the overlay is dismissed by shortcut, exit or clicking outside.

Press its shortcut again to hide it; reopen it from the same worktree to
resume the live session. A shell icon (`icons/shell.svg`) and a LazyGit icon
(`icons/lazygit.svg`) in the top-right corner show which tools have live
sessions across worktrees and collapse to an empty `div()` once all sessions
exit. Validate with `herdr-app check ~/.config/herdr-app/mods/floating-lazygit`.

#### Theme values

Create `themes/tokyo-night-night.json` and `themes/eldritch.json`.
Tokyo Night Night is active. Eldritch remains available in the theme picker.
Each theme file has four base color strings, an ordered `ansi` array of 16
strings and a `colors` object for UI overrides. Omit overrides marked
*default* so Herdr derives those colors from the palette.

| Field | Tokyo Night Night | Eldritch |
| --- | --- | --- |
| `background` | `#1a1b26` | `#212337` |
| `foreground` and `colors.foreground` | `#c0caf5` | `#ebfafa` |
| `cursor` | `#c0caf5` | `#a48cf2` |
| `selection` | `#283457` | `#76639e` |
| `colors.background` and `colors.canvas` | `#1a1b2600` | `#21233700` |
| `colors.chrome` | `#16161ee6` | `#171928e6` |
| `colors.popover` (native popup and floating frames) | `#16161ee6` (90% opacity) | *default* |
| `colors.surface` | `#1a1b26` | `#292e42` |
| `colors.muted` | `#a9b1d6` | `#abb4da` |
| `colors.border` | `#292e42` | `#3b4261` |
| `colors.raised` and `colors.selected` | `#292e42` | *default* |
| `colors.accent` | `#bb9af7` | `#a48cf2` |
| `colors.ring` | `#bb9af7` | *default* |
| `colors.done` | `#9ece6a` | `#37f499` |

Build each `ansi` array from indices 0 through 15. The bright entries
occupy indices 8 through 15.

| ANSI index and color | Tokyo Night Night | Eldritch |
| --- | --- | --- |
| 0 black | `#15161e` | `#171928` |
| 1 red | `#f7768e` | `#f16c75` |
| 2 green | `#9ece6a` | `#37f499` |
| 3 yellow | `#e0af68` | `#f1fc79` |
| 4 blue | `#7aa2f7` | `#10a1bd` |
| 5 magenta | `#bb9af7` | `#a48cf2` |
| 6 cyan | `#7dcfff` | `#04d1f9` |
| 7 white | `#a9b1d6` | `#abb4da` |
| 8 bright black | `#414868` | `#414868` |
| 9 bright red | `#f7768e` | `#f16c75` |
| 10 bright green | `#9ece6a` | `#37f499` |
| 11 bright yellow | `#e0af68` | `#f1fc79` |
| 12 bright blue | `#7aa2f7` | `#10a1bd` |
| 13 bright magenta | `#bb9af7` | `#a48cf2` |
| 14 bright cyan | `#7dcfff` | `#04d1f9` |
| 15 bright white | `#c0caf5` | `#ebfafa` |

#### Verify the replica

Run `herdr-app check ~/.config/herdr-app/mods/space-switcher`. Open the
popup in the app as well. The checker validates the initial render. Run
`herdr-app status` and check for layout `rene`, zoom `1`, font size `13`
and an empty `errors` array.

| Try | Expected result |
| --- | --- |
| Press `Cmd+B` twice | The rounded sidebar opens centered on the right with a 12 px inset and a 268 px width at 100% zoom. It covers 92% of the window height. It disappears completely on the second press. The terminal keeps its width and keyboard focus. |
| Click the bottom-right chevron in the open sidebar, then press `Cmd+B` | The click hides the sidebar. The shortcut opens it again. |
| Split with `Cmd+D`, then press `Cmd+H` and `Cmd+L` | A 1 px pastel yellow border follows keyboard focus. A single pane has no frame. |
| Move focus between a Codex pane and a Neovim pane, then switch spaces | The Spaces row follows focus with the Codex or Neovim icon. When you leave the space, its row keeps the last focused pane's program icon. |
| Open `Cmd+O` and press Enter | The row marked `->` starts highlighted. Enter keeps you in that space. Reopen, move to another row and press Enter to switch. |
| Press `Cmd+Y`, switch tabs and return | Neovim opens with Files hidden. The tree stays hidden when you return. |
| In Neovim, press Space then `e` (`<leader>e`). Repeat with the tree focused. | The native Files tree opens, then closes. Neovim stays open. |
| With a file open in Neovim, press `Cmd+E`, then `Cmd+Y` | The tree takes focus on that file. The second shortcut closes both the tree and the editor pane. |
| Filter to zero matches, press Enter, then Esc | Enter leaves the popup open. Esc returns focus to the previous pane. |
| Press `Cmd+P`, then try `Cmd+←/→` in a focused terminal after dismissal | The full picker opens. The arrows with Cmd switch tabs when at least two tabs exist. |
| Run `printf '%s\n' '-> => !='` in a terminal | DankMono joins the operators. A cursor or selection within an operator can break its ligature. |
| Press `Cmd+G` twice | The floating tabs hide and reappear at the bottom. The terminal keeps its height and the sidebar keeps its visibility. |
| Work in another pane while an agent finishes | Its notice appears at the top center. Typing continues in the current pane. Click the notice to focus the agent, or wait five seconds for it to clear. |

### Neovim

A custom Neovim config, built step by step from the spec below. Inspired by
[Effective Neovim setup for agentic coding](https://www.devas.life/effective-neovim-setup-for-agentic-coding-towards-2027/).

#### Goal

- Use Neovim 0.12 built-ins first: `vim.pack`, `vim.lsp.enable` with,
  the ui2 message UI and `:restart`.
- Add a plugin only when a built-in cannot do the job.
- Review agent code fast: diffs, hunks, blame, file paths for prompts.
- Load plugins at startup, for those needed. No lazy loading.

#### Layout

```text
nvim/
├── AGENTS.md                # agent workflow for this spec
├── init.lua                 # loads config, then plugins
├── nvim-pack-lock.json      # vim.pack lockfile, not committed
├── stylua.toml              # 2 spaces, 120 columns
├── after/lsp/<server>.lua   # per-server LSP settings
└── lua/
    ├── utils/               # shared helper modules
    ├── config/              # options, keymaps, autocmds, commands
    └── plugins/
        ├── init.lua         # one vim.pack.add call, then each group
        ├── <group>.lua      # setup calls, no keymaps
        └── keymaps.lua      # all plugin keymaps, loaded last
```

#### 0. Prerequisites

##### 0.1 Neovim

- Neovim 0.12 or newer.
  - The config relies on built-ins that landed in 0.12: `vim.pack`,
    `vim.lsp.enable`, and the ui2 message UI.

##### 0.2 CLI tools

| Tool                         | Why                                              |
| ---------------------------- | ------------------------------------------------ |
| git                          | vim.pack clones plugins with it                  |
| tree-sitter CLI + C compiler | nvim-treesitter main builds parsers locally      |
| curl and tar                 | Parser and blink.cmp binary downloads            |
| Node.js + npm                | Mason installs most language servers through npm |
| ripgrep and fd               | Back the text search and the file finder         |
| lazygit and git-delta        | The git UI and its diff renderer                 |

##### 0.3 Font

- A Nerd Font. I use Dank Mono.
  - Icons appear in the tabline, statusline, completion menu, and file explorer,
    so a plain font shows boxes.

##### 0.4 Git

- The config folder is a git repository.
- `.gitignore` lists nvim-pack-lock.json.

#### 1. Foundation

##### 1.1 Layout

- `nvim/`: the config root folder, linked as `~/.config/nvim`.
- `init.lua`: enables `vim.loader` for faster startup, then requires these
  modules directly, in order:
  - `config.options`, `config.keymaps`, `config.autocmds`.
  - `plugins`.
- `lua/`: my config lives here.
  - `utils/`: shared helpers.
    - `init.lua`: returns a table of helper modules, such as `buffers`.
  - `config/`: plain Neovim settings, one file per name above. Later steps
    add `commands.lua` and `workarounds.lua` when they need them.
  - `plugins/`
    - `init.lua`: installs every plugin in one `vim.pack.add` call, then
      requires each group file.
    - Each plugin group gets its own file next to it (e.g. `ui.lua`), which
      configures its plugins with `require("<plugin>").setup({ ... })`.
    - `keymaps.lua`: every keymap that uses a plugin, required last so all
      plugins are set up first. Group files hold no keymaps. The first step
      with a plugin keymap adds it.
- Lua files use 2 spaces, formatted by stylua with `stylua.toml`.

##### 1.2 Leader and basics

- Leader and local leader are Space.
- Mouse is on in all modes (`mouse = "a"`).
- Clipboard is `unnamedplus`, so yank and paste go through the system clipboard.
- Indent is 2 spaces:
  - `tabstop`, `shiftwidth`, and `softtabstop` are all 2.
  - `expandtab` and `smartindent` are on.
- `-` counts as part of a word, so `foo-bar` is one word.
  - Fits CSS classes and kebab-case names.

##### 1.3 Look of the buffer

- Hybrid line numbers: `number` + `relativenumber` on, so the cursor line
  shows its real number.
- `cursorline` on. No `wrap`, `scrolloff` 10, `sidescrolloff` 8.
- `signcolumn` always on.
  - Text doesn't jump when git or diagnostic marks appear.
- `cmdheight` 0 and one global statusline (`laststatus` 3).
  - Maximizes vertical space.
- Rounded borders on every float (`winborder`).
- Popup menu: at most 10 rows, slightly see-through (`pumheight` 10,
  `pumblend` 10).
- Matching brackets flash briefly (`showmatch` on, `matchtime` 2).
- `title` on, so the terminal tab shows the file name.
- Diagonal `╱` fill in empty diff areas.

##### 1.4 Search, files, undo

- `ignorecase` + `smartcase` on: case-insensitive until a capital letter is
  typed.
- `path` adds `**`, so `:find` searches subfolders.
- `:` completion:
  - `wildmode` is `longest:full,full`.
  - `wildignore` skips `*/node_modules/*`, `*.o`, `*.obj`, `*.pyc`, `*.class`,
    `*.jar`.
- `swapfile` and `writebackup` off.
- Persistent undo (`undofile` on) lives in `stdpath("cache")/undodir`.
  - Undo survives closing the file. Swap files only get in the way.
- Snappier timing: `updatetime` 300, `timeoutlen` 500, `ttimeoutlen` 0.
  - Faster `CursorHold` events, and key sequences resolve without lag.

Try it:

- `/vim` in `init.lua`, then `/Vim`.
- `:find opt<Tab>`.
- Edit `init.lua`, `:wq`, reopen it, then `u`.

##### 1.5 Splits and folds

- New splits open below and to the right.
- Folds come from Treesitter, with `foldlevel` 99.
  - Only in file buffers with a Treesitter parser (`utils/fold.lua`). Plugin
    and empty buffers get no folds.
  - Everything starts unfolded, and folds can still be closed by syntax.

Try it:

- `:split`, `:vsplit`.
- `:e $VIMRUNTIME/lua/vim/keymap.lua`, then `zc` / `zo` inside a function.
- `zM` / `zR`.

##### 1.6 Messages

- Neovim 0.12's experimental ui2 handles messages. It's turned on at the end
  of `config/options.lua`.
  - Short messages: corner popup up to 30% of the screen tall, gone after 5
    seconds.
  - Long output (errors, `:ls`, `:verbose`, shell commands, progress): a
    scrollable pager up to half the screen.
  - Search count, search pattern, completion, `:` completion list, and confirm
    prompts stay in the command line.
  - Output of a command I type goes to the command line too, whatever its kind.
    - It expands over the bottom of the screen until the next key.
    - Enter moves it into the pager.
- tiny-cmdline.nvim shows the `:` command line as a floating box, centered
  left to right, 20% from the top. It's set up in `plugins/ui.lua`.
  - With `cmdheight` 0, the command line needs somewhere to appear, and near
    the top is where the eyes already are.

Try it:

- `:echo "hi"`
- `:lua print("hi")`
- `:foo`
- `:!ls`
- `:verbose set ts?`

##### 1.7 Autocmds

- Yanked text flashes briefly.
- Only the active window shows the cursorline.

##### 1.8 Core keymaps

| Keys                                  | Action                                       |
| ------------------------------------- | -------------------------------------------- |
| `d`                                   | Deletes without copying                      |
| `<leader>d`, `<leader>c`, `<leader>p` | Delete, change, paste, no yank               |
| `dw`                                  | Deletes the word backwards without copying   |
| `+` / `-`                             | Increment and decrement numbers              |
| `<C-a>`                               | Selects all                                  |
| `te`                                  | Opens a new tab                              |
| `Tab` / `Shift-Tab`                   | Cycle tabs                                   |
| `ss` / `sv`                           | Split                                        |
| `sh` `sj` `sk` `sl`                   | Move between windows                         |
| `sw` / `sW`                           | Close the split / every other split          |
| `st` / `sT`                           | Close the tab / every other tab              |
| `<C-m>`                               | Jumps forward in the jump list               |
| `<leader>o` / `<leader>O`             | Open a line below / above, no comment leader |

- `<leader>d`, `<leader>c`, `<leader>p` keep the yanked text safe while editing
  around it.
- The `s` keys give short, home-row window and tab control.
  - None of them asks about unsaved changes. The buffers stay open.
- `<C-m>` jumps forward because `<C-i>` is the same key as `Tab` in the
  terminal, and `Tab` is taken by tab switching.
- `<leader>o` / `<leader>O` run `o<Esc>^Da`.

##### 1.9 Close hidden buffers

- `<leader>bd` closes every hidden buffer, except unsaved ones.

#### 2. Look & feel

##### 2.1 Colorscheme

- eldritch, transparent background.
  - The terminal's blur shows through, and the palette matches the terminal
    theme.
- rust-analyzer unresolved references have no underline.
  - Proc macro code shows them often, and they are not real errors.

##### 2.2 Icons

- mini.icons, also mocking nvim-web-devicons.
  - One icon source for every plugin.

##### 2.3 Tabline

- A custom tabline in `utils/tabline.lua`, with no plugin.
- Shown only when there are 2 or more tabs.
- Each tab shows the active window's file name with its icon, padded with 3
  spaces, between rounded separators.
- Both edges are round, so each tab is a pill, the same shape as the lualine
  sections.
- Colors from the eldritch palette:
  - Active tab: bold `bg_dark` text on `yellow`.
  - Inactive tab: `fg_dark` on `bg_highlight`.
  - The icon takes the tab's text color.
  - The separators take the tab's color on a transparent background, and so
    does the empty area after the last tab.
- Names longer than 20 characters are cut to 17 plus `…`.
- Unsaved tabs show `[+]` before the icon.
- Terminals show `[Terminal]` and empty buffers `[No Name]`, with no icon.

##### 2.4 Statusline

- lualine, one global bar, theme `auto`.
- Rounded section edges (`\u{e0b4}` and `\u{e0b6}`) and thin angled
  separators between components (`\u{e0b1}` and `\u{e0b3}`).

| Section | Content                                                                        |
| ------- | ------------------------------------------------------------------------------ |
| a       | Mode                                                                           |
| b       | Git branch                                                                     |
| c       | Project root name (only when it differs from cwd), filetype icon, code context |
| x       | LSP loading icon, diagnostics, git diff counts                                 |
| y       | Progress                                                                       |
| z       | `line:column`                                                                  |

- The project root is found by searching upward for `.git`, `lua`,
  `package.json`, `Makefile`, `Cargo.toml`, `go.mod`, or `pyproject.toml`.
- The code context replaces the file path. incline already shows the file name.
  - It starts with the module path in Rust files and the relative folder in
    other files.
    - The module path comes from the file path under `src/`:
      `src/card/order.rs` gives `card::order`.
    - `lib.rs` and `main.rs` give the crate name, and `mod.rs` gives its folder.
  - Then come the LSP document symbols that hold the cursor, joined by `›`:
    modules, types, `impl` blocks, traits, functions, and methods.
    - Inline modules show, so `card::order › tests › creates_order`.
    - Fields, variables, and constants do not show.
  - The symbols refresh on LSP attach, LSP progress, save, insert leave, and
    text change (debounced), not on each redraw.
    - rust-analyzer returns no symbols while it loads the project.
  - With no LSP, only the module path or folder shows.
- Refreshes on cursor move and LSP progress.

##### 2.5 Window labels

- incline.nvim shows a filename tag with an icon in the top-right corner of
  each window, plus `[+]` when unsaved.
  - With a single global statusline, each split still needs to say which file
    it holds.
- The tag hides when the cursor reaches its line.

##### 2.6 Snacks

- snacks.nvim provides the notifier, indent guides, statuscolumn, and word
  highlighting.
  - Later steps turn on more of it, like the picker and the lazygit
    integration.
- Words: the word under the cursor is highlighted everywhere. `]]` / `[[` jump
  between occurrences.
  - It needs a language server, so it works after step 5.1.
- Smooth scroll is off.
  - Scrolling should feel instant.

#### 3. Navigating

##### 3.1 Picker

- The snacks.nvim picker.

| Keys | Action                             |
| ---- | ---------------------------------- |
| `;f` | Finds files, including hidden ones |
| `;r` | Live-greps, including hidden files |
| `;;` | Reopens the last picker            |
| `\\` | Lists open buffers                 |
| `;e` | Lists diagnostics                  |
| `;n` | Shows notification history         |
| `;h` | Lists git hunks                    |

- `;f` includes hidden files because dotfiles like `.github/` and
  `.env.example` are part of real projects.
- `\\` jumps to a window that already shows the buffer.

##### 3.2 File explorer

- oil.nvim replaces netrw and shows hidden files.
  - The directory is a buffer, so renaming, moving, and deleting files is plain
    text editing followed by `:w`.
- Columns: icon, permissions, size, modified time.
- Renaming a file asks the LSP to update imports and saves those edits
  automatically.
- In the tabline (2.3), an oil tab shows its directory (`~/foo`) with no icon.
  - Paths longer than 20 characters are cut from the left to `…` plus the last 17.

| Keys | Action                                            |
| ---- | ------------------------------------------------- |
| `sf` | Opens oil as a centered float with a live preview |
| `h`  | Goes to the parent directory                      |
| `q`  | Closes oil                                        |

- The `sf` float is at most 200 columns wide, with rounded corners.

#### 4. Syntax

##### 4.1 Treesitter

- nvim-treesitter, `main` branch.
- Ensures 39 parsers:
  - astro, bash, c, cmake, cpp, css, diff, dockerfile, fish, gitignore, go,
    graphql, html, http, java, javascript, jsdoc, json, lua, luadoc, luap,
    markdown, markdown_inline, php, printf, python, query, regex, rust, scss,
    sql, svelte, toml, tsx, typescript, vim, vimdoc, xml, yaml.
- A `FileType` autocmd starts highlighting and Treesitter indent whenever a
  parser exists.
- `:TSUpdate` runs on the `PackChanged` event.
  - Parsers stay in sync with the plugin version.

##### 4.2 Small highlights

- todo-comments.nvim highlights `TODO`, `FIXME`, and the like, with defaults.
- nvim-highlight-colors paints hex, rgb, hsl, ANSI, and CSS variable colors as
  backgrounds. Tailwind is off.
- Neovim's LSP document colors are turned off, so colors aren't painted twice.

#### 5. Code smarts

##### 5.1 Language servers

- Mason + mason-tool-installer install on start, and never auto-update:
  - Servers: lua-language-server, vtsls, eslint-lsp, oxlint, biome,
    tailwindcss-language-server, css-lsp, ty, ruff, json-lsp,
    yaml-language-server, taplo, marksman, dockerfile-language-server,
    docker-compose-language-service.
  - Formatters: prettier, prettierd, oxfmt, stylua, shfmt, sqlfluff.
- nvim-lspconfig supplies defaults.
- Servers are turned on with `vim.lsp.enable`: eslint, oxlint, biome, lua_ls,
  cssls, vtsls, tailwindcss, ty, ruff, jsonls, yamlls, taplo, marksman,
  dockerls, docker_compose_language_service.
- Rust has its own plugin (5.8), so `rust_analyzer` is not enabled here.
- Every server gets file-rename support (`didRename` / `willRename`).
- Inlay hints are on for every server that supports them.
- LSP progress shows as one snacks notification with a spinner, updated in
  place.
  - Large workspaces index for a while, and nothing else shows it.

##### 5.2 Diagnostics look

- Underlined, not updated while typing, sorted by severity.
- Inline text: `● message`, with the source only when there are several.
- Gutter icons come from the shared icon set.

Example: typing `const x: number = 'a'` in a TSX file.

- The error is underlined, with `● Type 'string' is not assignable…` inline
  and an icon in the gutter.
- The line also has a "never read" hint, but the gutter shows the error icon,
  since they are sorted by severity.
- oxlint flags the unused `x` too, so each message shows its source (`ts`,
  `oxc`).

##### 5.3 Per-server settings

- Per-server settings live in `after/lsp/<name>.lua`.
  - Neovim 0.12 merges these automatically, so there's no setup boilerplate.
- vtsls:
  - Uses the workspace TypeScript and updates imports on file move.
  - Server-side fuzzy matching and function-call completion.
  - Inlay hints are short: no variable types, 30 characters max.
- lua_ls: knows the Neovim runtime, shows param-type hints, silences a few
  noisy checks.
- cssls: ignores empty rules.
- oxlint: starts with `oxlint --lsp`.

##### 5.4 Completion

- blink.cmp, version `^1`, `enter` preset: Enter accepts.
- Every language server from 5.1 also gets blink.cmp's completion
  capabilities.
- Auto-brackets after functions. Docs pop up after 200 ms.
- Menu items are colorized by Treesitter, with kind icons from the shared icon
  set.
- Ghost text is on.
- In the command line, the menu opens by itself for `:` commands only, with
  nothing preselected.

##### 5.5 Pairs

- mini.pairs with defaults, in insert and command mode.

##### 5.6 Formatting

- conform.nvim formats on save with a 1000 ms timeout, falling back to the
  LSP.
- Formatters per filetype:
  - js, ts, jsx, tsx, json, css, scss, less, html, markdown, mdx, yaml:
    biome, then oxfmt, then prettierd, then prettier (first available).
  - lua: stylua.
  - python: ruff.
  - toml: taplo.
  - sql: sqlfluff.
  - sh: shfmt.
  - fish: fish_indent.
  - rust: rustfmt, through rust-analyzer.
- biome runs only when the project has a `biome.json` or `biome.jsonc`.
- oxfmt runs only when the project has an oxfmt config, like `.oxfmtrc.json`
  or a Vite+ `vite.config.ts`.
  - Projects using prettier keep their own formatter.
- `:ToggleFormatter` turns format-on-save off or back on for the current
  buffer, with a notification.
  - The command lives in `config/commands.lua`.

##### 5.7 LSP keymaps

| Keys                    | Action                                                   |
| ----------------------- | -------------------------------------------------------- |
| `gd`                    | Goes to the definition                                   |
| `gD`                    | Goes to the declaration                                  |
| `gy`                    | Goes to the type definition                              |
| `gr`                    | Lists references                                         |
| `gI`                    | Goes to the source definition (TS) or the implementation |
| `;c`                    | Lists incoming calls                                     |
| `K`                     | Shows hover docs                                         |
| `gK` / `<C-k>` (insert) | Show signature help                                      |
| `<C-j>`                 | Jumps to the next diagnostic with a float                |
| `<leader>ca`            | Shows code actions                                       |
| `<leader>cr`            | Renames the symbol                                       |
| `<leader>cR`            | Renames the file with import updates                     |
| `<leader>f`             | Formats now                                              |
| `<leader>cl`            | Shows LSP info                                           |

- `gd`, `gD`, `gy` and `gr` go through the picker.
- In TypeScript, `gI` skips the `.d.ts` to reach the real code. In other
  languages it goes to the implementation.

##### 5.8 Rust

- rustaceanvim runs rust-analyzer. The binary comes from rustup, not Mason.
  - It matches the project toolchain.
- rust-analyzer settings:
  - `checkOnSave` off.
  - `cargo.targetDir` on, so it does not block `cargo` in the terminal.
  - `cargo.features` is `{ "db_test" }`, with no all features and no all
    targets.
  - Proc macros on.
- rust-analyzer skips `target`, `.git`, `node_modules` and similar folders.
  - Scanning them takes minutes in large workspaces.
- Diagnostics come from rust-analyzer. No bacon_ls.
- `:RustCheck` and `:RustClippy` run a fly check with `cargo check` or
  `cargo clippy --no-deps` (no workspace).

| Keys         | Action                 |
| ------------ | ---------------------- |
| `<leader>rc` | Runs `:RustCheck`      |
| `<leader>rx` | Runs `:RustClippy`     |
| `<leader>rr` | Restarts rust-analyzer |

#### 6. Git

- Since I mostly review code written by my agent now, this is the part of the
  setup I use the most.

##### 6.1 Signs and blame

- gitsigns.nvim with defaults.

| Keys         | Action                                                        |
| ------------ | ------------------------------------------------------------- |
| `<leader>gb` | Blames the line                                               |
| `<leader>gB` | Blames the buffer                                             |
| `<leader>go` | Opens the file as of the commit that last touched the line    |
| `<leader>gs` | Stages the buffer, or unstages it if nothing is left to stage |
| `<leader>gh` | Stages or unstages the hunk                                   |

- `<leader>go` opens the file in a new tab.
  - Shows the context of an old change without leaving the editor.

##### 6.2 Diff overlay

- mini.diff from the `craftzdog/mini.diff` fork, branch `feat/grouping`, with
  `view.overlay_style = "hunk"`.
  - The fork groups changes into whole hunks, the way `git diff` shows them.

| Keys         | Action              |
| ------------ | ------------------- |
| `<leader>gd` | Toggles the overlay |
| `]c` / `[c`  | Jump between hunks  |

##### 6.3 Diff view

- codediff.nvim for inline diffs and history.
  - I use it when my agent makes a lot of changes in the codebase.
- Colors mix the eldritch cyan and red into the background (`#212337`): 12%
  for lines, 24% for changed characters.
  - Cyan and red stay apart with red-green color blindness.

| Highlight     | Color     |
| ------------- | --------- |
| `line_insert` | `#1e384e` |
| `char_insert` | `#1a4d66` |
| `line_delete` | `#3a2c3e` |
| `char_delete` | `#533546` |

- delta in `git/gitconfig` uses the same colors.
- Explorer: tree view, 50 columns wide, opens files as the cursor moves, shows
  `+`/`-` line stats.
- Compact mode: only changes plus 8 context lines, with folds synced across
  panes.

| Keys         | Action                                       |
| ------------ | -------------------------------------------- |
| `<leader>dv` | Toggles the diff view                        |
| `<leader>dh` | Shows the current file's history             |
| `<leader>dH` | Shows the repo history                       |
| `<leader>dm` | Shows the changes against `master` or `main` |

- `<leader>dm` compares the working tree with the merge base of `master`
  (`:CodeDiff master...`), the same diff an MR shows.
  - Without a `master` branch, it uses `main`.

##### 6.4 Lazygit

- `;g` opens lazygit in a float through snacks.nvim, with the theme synced and
  the active border in the `WarningMsg` color.
- Pressing `e` on a file closes lazygit and opens the file in the window it was
  launched from, through `$NVIM` and `nvim --server --remote`.
  - `;g` remembers the current window.
  - `e` quits lazygit, focuses that window with `--remote-send`, then opens
    the file, so the cursor ends up in the file.
  - It quits lazygit by sending it `q`, so lazygit exits with code 0 and
    snacks.nvim closes the float. Killing the job leaves the float open with
    an exit code error.
  - Not a new tab and not a nested Neovim. Outside Neovim, it just runs
    `nvim <file>`.
  - The edit command is written in fish syntax.
- Lazygit's own config is `git/lazygit.yml` in this repo, linked to
  `~/Library/Application Support/lazygit/config.yml`. snacks.nvim loads it
  together with the synced theme. It holds:
  - The eldritch theme.
  - Diffs rendered with `delta --paging=never`.
  - The `e` edit command, so it works in every lazygit, inside Neovim or
    not.

#### 7. Agentic coding

- Small helpers that pass context from Neovim to an agent.
- Everything goes to the system clipboard and shows the copied text in a
  notification.
- Relative paths start from the current working directory. Paths start with
  `@`, and lines and columns follow as `:L<line>:C<col>`.

##### 7.1 Copy locations

| Keys         | Mode   | Copies              |
| ------------ | ------ | ------------------- |
| `<leader>yf` | Normal | The relative path   |
| `<leader>yF` | Normal | The absolute path   |
| `<leader>yp` | Normal | The cursor position |
| `<leader>yp` | Visual | The selected range  |

- Examples:
  - `@lua/config/options.lua`
  - `@/Users/me/.config/nvim/lua/config/options.lua`
  - `@lua/config/options.lua :L12:C3`
  - `@lua/config/options.lua :L12:C3-L20:C5`
- Pasting a location into an agent's prompt points it at the exact code.

##### 7.2 Copy context

| Keys         | Mode   | Copies                                   |
| ------------ | ------ | ---------------------------------------- |
| `<leader>ys` | Visual | The range, then the text in a code block |
| `<leader>yd` | Normal | The buffer's diagnostics                 |
| `<leader>yd` | Visual | The diagnostics in the selection         |

- `<leader>ys` gives the agent the code even when it cannot read the file.
  - The code block is fenced and tagged with the buffer's language.
- `<leader>yd` writes one diagnostic per line, each with its location:
  `[ERROR] Cannot find name 'foo'. vtsls 2304 @src/app.ts :L4:C7-L4:C10`.

##### 7.3 Project manifest

| Keys        | Action                                               |
| ----------- | ---------------------------------------------------- |
| `<leader>j` | Opens the nearest manifest in a centered 80% float   |
| `<leader>J` | Opens the workspace's root `Cargo.toml` the same way |

- The nearest manifest is the first `Cargo.toml`, `package.json` or
  `pyproject.toml` found walking up from the file.
  - In a Rust workspace, that is the crate's `Cargo.toml`.
- The workspace root is the outermost `Cargo.toml` above the file.
- `q` or `Esc` closes the float. Both keys work only in the float.

#### 8. Comfort

- Faster jumps, a key hint popup and shorter keys for the things I do all
  day.

##### 8.1 Jump

- flash.nvim, set up in `plugins/navigation.lua`.

| Keys | Mode                     | Action                                 |
| ---- | ------------------------ | -------------------------------------- |
| `f`  | Normal, Visual, Operator | Jumps to any visible spot with a label |
| `F`  | Normal, Visual, Operator | Selects a Treesitter node with a label |

- `f` replaces the native `f` motion, so the flash char mode is off.
  - `t`, `T`, `;` and `,` keep their native behavior.
- Labels show after 2 typed characters, in the eldritch colors.

Try it:

- `f` then `op` in `init.lua`, then a label.
- `dF` inside a function call, then a label.

##### 8.2 Key hints

- which-key.nvim with the `modern` preset, set up in `plugins/ui.lua`.
  - A wide popup at the bottom, with rounded borders and icons from
    mini.icons.
- Named groups:

| Prefix      | Group           |
| ----------- | --------------- |
| `<leader>b` | Buffers         |
| `<leader>c` | Code            |
| `<leader>d` | Diff            |
| `<leader>g` | Git             |
| `<leader>r` | Rust            |
| `<leader>y` | Copy for agents |
| `;`         | Pick            |

- `<leader>?` shows the keymaps of the current buffer.

##### 8.3 Save and quit

| Keys        | Mode                   | Action                                |
| ----------- | ---------------------- | ------------------------------------- |
| `<C-s>`     | Normal, Insert, Visual | Saves the buffer, then goes to Normal |
| `<leader>q` | Normal                 | Quits Neovim                          |

- `<leader>q` runs `:confirm qa`, so it asks before it drops unsaved changes.
- `<C-s>` runs `:silent write`, so the "written" message does not open the
  ui2 pager. Errors still show.

##### 8.4 No macro recording

- `q` does nothing in Normal mode, so a stray `q` never starts recording.
  - Floats and plugin windows keep their own `q` to close.
- The lualine `recording` component goes away.

##### 8.5 Text objects

- mini.ai, set up in `plugins/navigation.lua` with its defaults and
  `n_lines` 500.
  - It finds the text object around or ahead of the cursor, also on other
    lines.

| Object | Selects                                     |
| ------ | ------------------------------------------- |
| `q`    | Any quote: `"`, `'` or `` ` ``              |
| `b`    | Any bracket: `()`, `[]` or `{}`             |
| `a`    | A function argument, with its comma in `aa` |
| `?`    | Between two delimiters typed after it       |

- Works with every operator: `ciq`, `daa`, `yib`, `vi?|`.
- No Treesitter objects. `F` selects functions and blocks.

Try it:

- `ciq` with the cursor before a string on the same line.
- `daa` on the second argument of a call, then `.`.
