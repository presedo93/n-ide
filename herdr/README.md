# Herdr.app

This reference recreates the native Herdr desktop setup on macOS using
Herdr.app 0.1.20, `herdr-core` 0.1.23 and a personal layout named `rene`. All
paths below are relative to `~/.config/herdr-app/`. The app supplies
`AGENTS.md`, `herdr.d.ts` and `gpui-kit.d.ts` in its configuration directory;
use them as the API reference when editing or implementing mods.

## 1. Terminal preferences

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

The terminal uses DankMono at 98% cell width and 104% line height. Leave
`ui_font` at its default, Geist. Herdr.app has no independent controls for font
thickening strength, baseline offset, underline position or thickness, or
cursor thickness.

## 2. Personal layout (`rene`)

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

## 3. Floating sidebar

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

## 4. Space switcher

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

## 5. Key bindings (`keys.json`)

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
`cmd-shift-g` to `floating-tools.toggle` and `cmd-shift-t` to
`floating-tools.shell`.

The stock bindings complete the workflow. `Cmd+P` opens the full picker,
`Cmd+Shift+P` the command palette and `Cmd+,` Settings. Use `Cmd+N` to create a
space and `Ctrl+1..9` to select one by position. Use `Cmd+T/W` to open or close
a tab, `Cmd+1..9` to select a tab and `Cmd+D` to split right.
[macOS default key map](https://github.com/herdrdev/herdr-app/blob/v0.1.20/defaults/keys.macos.json)

## 6. Completion notices and floating agent bar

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

## 7. Floating tabs and copy notice

Create `mods/floating-tabs/` with `place` set to `none` in `mod.json`, copy
`mods/tabs/main.js` into it as `tabs.js`, and add `copy-notice.js` alongside
`main.js`.

In `tabs.js`, render the tab name without the zoom suffix (`Z`).
The floating tools mod shows zoom for the active tab.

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

## 8. Neovim integration (`herdr-nvim`)

Link this repository's `nvim/` profile to `~/.config/nvim` as described in
[Neovim](../SETUP.md#9-neovim). If you instead install the profile under a custom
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

## 9. Floating tools and pane zoom

Install LazyGit with `brew install lazygit` (included in [Packages](../SETUP.md#2-packages)).
Create `mods/floating-tools/` with `place` set to `none` in `mod.json` and
add this entry to the `floating` array in `layouts/rene.json`:

```json
{ "id": "floating-tools", "content": { "mod": "floating-tools" }, "edge": "top", "align": "end" }
```

| Shortcut | Command | Opens | Exit |
| --- | --- | --- | --- |
| `Cmd+Shift+T` | `floating-tools.shell` | A shell in the focused terminal's directory | Run `exit` |
| `Cmd+Shift+G` | `floating-tools.toggle` | LazyGit in the focused terminal's Git worktree | Press `q` |

Run `hc run --json --bg --no-parent --no-notify` with three labels.
Match all three when resuming a live terminal.

| Label | Value |
| --- | --- |
| `herdr.floating_space` | Active space ID, including any machine prefix |
| `herdr.floating_tool` | `shell` or `lazygit` |
| `herdr.floating_key` | `<machine>:<worktree>` or `<machine>:<cwd>` for shells outside Git. Use `local` for the local machine. |

Use an 80% × 80% `openOverlay` layout dialog. Let the terminal take focus
and handle Esc. Use a zero-height tracker with a `close()` hook to clear
the open dialog on dismissal. The same shortcut hides a tool and keeps
its session alive. Switching spaces remembers the visible terminal for
each space and restores it on return if still live. When a space goes
away, end its labeled sessions only after its machine's layout is ready.

Show 14 px icons at the top right in this order. Omit inactive indicators
and return an empty `div()` when none apply.

1. For a zoomed pane in the active tab, use `mods/pane/unzoom.svg` with
   tooltip `Exit zoom · Cmd+Z`. On click, run `pane.zoom` with that pane ID.
2. Use `icons/shell.svg` and `icons/lazygit.svg` once per live tool in
   the active space, including hidden sessions. Show the count and shortcut
   in each tooltip. Clicks run the shortcut command for the focused worktree.

Run `herdr-app check` on both `mods/floating-tools` and `mods/floating-tabs`.

## Program icons

After first launch, choose one command from the repository root. The installer
uses Python 3.9+ and works offline. Run any command again to switch themes.

| Theme | Install | Program mapping |
| --- | --- | --- |
| The Lord of the Rings | `python3 herdr/icons/install.py lotr` | [lotr.txt](icons/lotr.txt) |
| Star Wars | `python3 herdr/icons/install.py star-wars` | [star-wars.txt](icons/star-wars.txt) |
| Pokémon Gen I | `python3 herdr/icons/install.py pokemon` | [pokemon.txt](icons/pokemon.txt) |
| Digimon | `python3 herdr/icons/install.py digimon` | [digimon.txt](icons/digimon.txt) |

| Program | The Lord of the Rings | Star Wars | Pokémon Gen I | Digimon |
| --- | --- | --- | --- | --- |
| Codex | Aragorn | Darth Vader | Pikachu | Agumon |
| Neovim | Frodo | Luke Skywalker | Charizard | Gabumon |
| Antigravity | Legolas | Ahsoka | Bulbasaur | Patamon |
| Claude Code | Gandalf | Yoda | Squirtle | Gatomon |
| LazyGit | Gimli | Mandalorian | Gengar | Greymon |
| Fish (shell) | Galadriel | Leia | Eevee | Gomamon |

Herdr groups Fish and other shells under the same `shell` ID.

Each theme covers 124 program IDs with 21 full-body designs on a 48 × 48
grid. A dot marks a transparent pixel. Lowercase letters set base colors,
uppercase letters add shadows, and digits and symbols add highlights.
An underscore marks the outline. Each header lists the character and its
program IDs. The first ID uses the original colors. Each following ID gets
a different hue.

To upgrade from the portraits or 16 × 16 icons, run the command for your
current theme. The installer keeps the earlier files and writes new SVGs under
`n-ide-icons/<theme>-48/` in the Herdr home
(`~/.config/herdr-app` by default, or `HERDR_APP_HOME` when set). It updates
only `icon` and `tint` for those IDs in `programs.json`. It keeps custom launch
commands and other settings. If an existing configuration changes, the
installer prints the path to a backup. Keep the first backup to undo all
theme switches. If the installer reports a conflicting SVG, move that file
aside before retrying. It also refuses to replace a symlinked configuration.

Herdr reloads the file live. Check `herdr-app status` for errors and switch
between Codex and a shell in the Spaces list. Mods that use `program.icon`
follow the theme. Fixed icons such as the floating tool indicators in
section 9 keep their original artwork.

To undo the change, save any later edits and copy the desired backup over
`programs.json`. If there was no file before installation, move the new file
aside. The SVGs can stay in place.

## Theme values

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

## Verify the replica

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
| Open LazyGit in A, switch to B in the same worktree, then open LazyGit there | B starts without an icon and gets a separate session. Returning to A restores its original dialog. |
| Hide LazyGit, open it in a second worktree in A, then close A | One icon counts both sessions in A. Closing A ends both and keeps B's session alive. |
| Zoom a split with `Cmd+Z`, open and hide a shell, then switch tabs | The zoom icon follows the zoomed tab. The shell icon stays in the space. Click the zoom icon on return to restore the split. |
