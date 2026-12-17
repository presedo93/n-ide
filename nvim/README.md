# Neovim

A keyboard-driven setup for editing code, reviewing Git changes and sharing
precise locations with coding agents. Inspired by
[Effective Neovim setup for agentic coding](https://www.devas.life/effective-neovim-setup-for-agentic-coding-towards-2027/).

## Installation

Follow [the setup guide](../SETUP.md#9-neovim) to link this directory from
the primary worktree to `~/.config/nvim`. Use Neovim 0.13 or newer, a Nerd
Font and the following tools.

| Tool                         | Why                                              |
| ---------------------------- | ------------------------------------------------ |
| git                          | vim.pack clones plugins with it                  |
| tree-sitter CLI + C compiler | nvim-treesitter main builds parsers locally      |
| curl and tar                 | Parser and blink.cmp binary downloads            |
| Node.js + npm                | Mason installs most language servers through npm |
| ripgrep and fd               | Back the text search and the file finder         |
| lazygit and git-delta        | The git UI and its diff renderer                 |

Install rust-analyzer through rustup for Rust projects. On first launch,
`vim.pack` installs plugins and Mason installs the configured tools.
The generated `nvim-pack-lock.json` stays local to each machine.

## Configuration map

[init.lua](init.lua) loads options, core keymaps and autocommands before
[plugins](lua/plugins/init.lua). Register plugins in the single `vim.pack.add`
call. The plugin groups load at startup, with their keymaps last.

| Location | Responsibility |
| --- | --- |
| [lua/config](lua/config/) | Editor settings, commands, autocommands and core mappings |
| [lua/plugins](lua/plugins/) | UI, navigation, syntax, language tools and Git |
| [after/lsp](after/lsp/) | Server overrides merged with nvim-lspconfig defaults |
| [lua/utils](lua/utils/) | Buffers, clipboard, Git and project context |

See [AGENTS.md](AGENTS.md) for editing conventions. The two shortcut
references are [core keymaps](lua/config/keymaps.lua) and
[plugin keymaps](lua/plugins/keymaps.lua).

## Everyday editing

`<leader>` is Space. Press `<leader>?` to see mappings for the current
buffer. Shortcuts use Normal mode unless another mode is listed.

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
| `<leader>bd` | Close hidden buffers except those with unsaved edits |
| `<C-s>` | Save in Normal, Insert or Visual mode and return to Normal |
| `<leader>q` | Quit all windows with confirmation for unsaved changes |

Tab switching takes over the terminal's `<C-i>` binding, so `<C-m>` moves
forward in the jump list. Normal-mode `q` disables accidental macro
recording. Plugin windows can still map `q` to close.

### Jumps and text objects

| Keys | Mode                     | Action                                 |
| ---- | ------------------------ | -------------------------------------- |
| `f`  | Normal, Visual, Operator | Jumps to any visible spot with a label |
| `F`  | Normal, Visual, Operator | Selects a Treesitter node with a label |

Flash uses two search characters before showing labels. Use `dF` to
delete a syntax node. The native `t`, `T`, `;` and `,` motions remain available.
Use `]]` and `[[` to jump between references to the current word.

mini.ai finds objects around or ahead of the cursor within 500 lines.

| Object | Selects                                     |
| ------ | ------------------------------------------- |
| `q`    | Any quote: `"`, `'` or `` ` ``              |
| `b`    | Any bracket: `()`, `[]` or `{}`             |
| `a`    | A function argument, with its comma in `aa` |
| `?`    | Between two delimiters typed after it       |

For example, `ciq` changes the content of a quoted string and `daa` deletes
an argument with its separator.

## Finding files

| Keys | Action                             |
| ---- | ---------------------------------- |
| `;f` | Finds files, including hidden ones |
| `;r` | Live-greps, including hidden files |
| `;;` | Reopens the last picker            |
| `\` | Lists open buffers                 |
| `;e` | Lists diagnostics                  |
| `;n` | Shows notification history         |
| `;h` | Lists Git hunks                    |

The Snacks picker can return to an existing window showing the selected
buffer. Use `;;` to resume a search after inspecting a result.

### Editing directories

| Keys | Action                                            |
| ---- | ------------------------------------------------- |
| `sf` | Opens Oil as a centered float with a live preview |
| `h`  | Goes to the parent directory                      |
| `q`  | Closes Oil                                        |

Oil replaces netrw and shows hidden files. Edit the directory buffer and
write it with `:w` to apply renames, moves or deletions. Oil requests import
updates from the language server and saves the resulting edits.

## Reading the interface

Eldritch uses a transparent background. The tabline identifies tabs and
Oil directories. Incline shows the filename, leaving room in the global
status line for project and symbol context.

- In a Worktrunk repo container, the primary and sibling worktrees show
  the same container name. Elsewhere the project name appears when the
  project root differs from the current directory.
- Rust files show their module path. For example, `src/card/order.rs`
  becomes `card::order`. Other files show the relative directory.
- When the language server supplies document symbols, the status line
  adds the enclosing types and functions, such as
  `card::order › tests › creates_order`. The path appears alone during indexing.

See [status_context.lua](lua/utils/status_context.lua) for project detection
and symbol caching.

### Messages

Neovim's ui2 shows short messages for five seconds and routes errors and
long output to a scrollable pager. Press Enter to move typed command output
into the pager. Search counts and completion stay on the command line.
Use `;n` to revisit Snacks notifications.

## Language tools

[Treesitter](lua/plugins/syntax.lua) enables highlighting and indentation
when a parser exists. The plugin update hook runs `:TSUpdate` to keep parsers
in sync. [code.lua](lua/plugins/code.lua) lists installed tools and enabled
servers. Mason installs missing tools at startup without automatic upgrades.

### Navigation and refactoring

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

In TypeScript, `gI` requests the source behind a declaration. It falls back
to the implementation picker when no source is available. Multiple source
locations open in quickfix.

Save the current file before using `<leader>cR`. The rename refuses an
existing destination. Use `<leader>ca` in Visual mode to request actions
for a selection.

### Completion

Blink uses Enter to accept a suggestion and adds brackets for functions.
The command-line menu opens automatically for `:` commands with nothing
preselected. mini.pairs handles pairs in Insert mode and on the command line.

### Formatting

Conform formats on save with a one-second timeout and falls back to the
language server. `:ToggleFormatter` toggles automatic formatting for the
current buffer. Manual formatting with `<leader>f` remains available.

| Files | Formatter |
| --- | --- |
| JavaScript, TypeScript, JSON, stylesheets, HTML, Markdown and YAML | First available of Biome, oxfmt, prettierd and Prettier |
| Lua, Python, TOML and SQL | StyLua, Ruff, Taplo and SQLFluff respectively |
| Shell and Fish | shfmt and fish_indent respectively |
| Rust | rustfmt through rust-analyzer |

Biome requires a project configuration file. oxfmt requires its own
configuration or a Vite configuration with a `fmt` field. These checks let
projects using Prettier keep their formatter.

### Rust

rustaceanvim runs the toolchain's rust-analyzer. It uses a separate Cargo
target directory to avoid blocking terminal builds. Check-on-save is off.
Run checks explicitly in the current crate with rust-analyzer attached.

| Keys         | Action                 |
| ------------ | ---------------------- |
| `<leader>rc` | Runs `:RustCheck`      |
| `<leader>rx` | Runs `:RustClippy`     |
| `<leader>rr` | Restarts rust-analyzer |

The [Cargo commands](lua/config/commands.lua) and rust-analyzer enable
the project-specific `db_test` feature. Check that the crate defines it
before using these commands. Results open in quickfix when available.

## Reviewing Git changes

### Blame and staging

| Keys         | Action                                                        |
| ------------ | ------------------------------------------------------------- |
| `<leader>gb` | Blames the line                                               |
| `<leader>gB` | Blames the buffer                                             |
| `<leader>go` | Opens the file as of the commit that last touched the line    |
| `<leader>gs` | Stages the buffer, or unstages it if nothing is left to stage |
| `<leader>gh` | Stages or unstages the hunk                                   |

`<leader>go` uses the line under the cursor to open a read-only historical
snapshot in a new tab. It follows the original filename and line number
reported by Git. An uncommitted line has no snapshot.

### Comparing changes

Use `;h` to find changed hunks. The mini.diff fork groups inline changes
into whole hunks. CodeDiff provides a file tree, history and a compact view
with eight lines of surrounding context.

| Keys         | Action                                       |
| ------------ | -------------------------------------------- |
| `<leader>gd` | Toggles the overlay |
| `]c` / `[c`  | Jump between hunks  |
| `<leader>dv` | Toggles the diff view                        |
| `<leader>dh` | Shows the current file's history             |
| `<leader>dH` | Shows the repo history                       |
| `<leader>dm` | Shows the changes against `master` or `main` |

`<leader>dm` looks for a merge base with `master`, then `main`. See
[Git helpers](lua/utils/git.lua) for branch selection and snapshot handling.

### LazyGit

`;g` opens LazyGit in a floating window. Press `e` on a file to close
the float and edit the file in the originating window. The Fish command in
[lazygit.yml](../git/lazygit.yml) uses `$NVIM` to contact that editor.
Outside Neovim it launches a new editor.

## Sharing context with agents

The [context helpers](lua/utils/context.lua) copy to the system clipboard.
Relative paths start at the current working directory.

| Keys         | Mode   | Copies              |
| ------------ | ------ | ------------------- |
| `<leader>yf` | Normal | The relative path   |
| `<leader>yF` | Normal | The absolute path   |
| `<leader>yp` | Normal | The cursor position |
| `<leader>yp` | Visual | The selected range  |
| `<leader>ys` | Visual | The range, then the text in a code block |
| `<leader>yd` | Normal | The buffer's diagnostics                 |
| `<leader>yd` | Visual | The diagnostics in the selection         |

Use `<leader>yp` for a location an agent can open directly, such as
`@lua/config/options.lua :L12:C3-L20:C5`. Use `<leader>ys` when the agent
needs the actual code. The clipboard then includes a fenced block tagged
with the buffer language.

Diagnostics include severity, source and location. For example,
`[ERROR] Cannot find name 'foo'. vtsls 2304 @src/app.ts :L4:C7-L4:C10`.

### Project manifests

| Keys        | Action                                               |
| ----------- | ---------------------------------------------------- |
| `<leader>j` | Opens the nearest manifest in a centered 80% float   |
| `<leader>J` | Opens the workspace's root `Cargo.toml` the same way |

- The nearest manifest is the first `Cargo.toml`, `package.json` or
  `pyproject.toml` found walking up from the file.
  - In a Rust workspace, that is the crate's `Cargo.toml`.
- The workspace root is the outermost `Cargo.toml` above the file.
- `q` or `Esc` closes the float. Both keys work only in the float.
