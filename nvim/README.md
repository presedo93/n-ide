# Neovim

A custom Neovim config, built step by step from the spec below. Inspired by
[Effective Neovim setup for agentic coding](https://www.devas.life/effective-neovim-setup-for-agentic-coding-towards-2027/).

## Goal

- Use Neovim 0.12 built-ins first: `vim.pack`, `vim.lsp.enable`, the ui2 message UI
  and `:restart`.
- Add a plugin only when a built-in cannot do the job.
- Review agent code fast: diffs, hunks, blame, file paths for prompts.
- Load needed plugins at startup. No lazy loading.

## Layout

```text
nvim/
├── AGENTS.md                # agent workflow for this spec
├── README.md                # full Neovim specification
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

## 0. Prerequisites

### 0.1 Neovim

- Neovim 0.12 or newer.
  - The config relies on built-ins that landed in 0.12: `vim.pack`,
    `vim.lsp.enable`, and the ui2 message UI.

### 0.2 CLI tools

| Tool                         | Why                                              |
| ---------------------------- | ------------------------------------------------ |
| git                          | vim.pack clones plugins with it                  |
| tree-sitter CLI + C compiler | nvim-treesitter main builds parsers locally      |
| curl and tar                 | Parser and blink.cmp binary downloads            |
| Node.js + npm                | Mason installs most language servers through npm |
| ripgrep and fd               | Back the text search and the file finder         |
| lazygit and git-delta        | The git UI and its diff renderer                 |

### 0.3 Font

- A Nerd Font. I use Dank Mono.
  - Icons appear in the tabline, statusline, completion menu, and file explorer,
    so a plain font shows boxes.

### 0.4 Git

- The config folder is a git repository.
- `.gitignore` lists nvim-pack-lock.json.

## 1. Foundation

### 1.1 Layout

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

### 1.2 Leader and basics

- Leader and local leader are Space.
- Mouse is on in all modes (`mouse = "a"`).
- Clipboard is `unnamedplus`, so yank and paste go through the system clipboard.
- Indent is 2 spaces:
  - `tabstop`, `shiftwidth`, and `softtabstop` are all 2.
  - `expandtab` and `smartindent` are on.
- `-` counts as part of a word, so `foo-bar` is one word.
  - Fits CSS classes and kebab-case names.

### 1.3 Look of the buffer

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

### 1.4 Search, files, undo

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

### 1.5 Splits and folds

- New splits open below and to the right.
- Folds come from Treesitter, with `foldlevel` 99.
  - Only in file buffers with a Treesitter parser (`utils/fold.lua`). Plugin
    and empty buffers get no folds.
  - Everything starts unfolded, and folds can still be closed by syntax.

Try it:

- `:split`, `:vsplit`.
- `:e $VIMRUNTIME/lua/vim/keymap.lua`, then `zc` / `zo` inside a function.
- `zM` / `zR`.

### 1.6 Messages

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

### 1.7 Autocmds

- Yanked text flashes briefly.
- Only the active window shows the cursorline.

### 1.8 Core keymaps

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

### 1.9 Close hidden buffers

- `<leader>bd` closes every hidden buffer, except unsaved ones.

## 2. Look & feel

### 2.1 Colorscheme

- eldritch, transparent background.
  - The terminal's blur shows through.
- rust-analyzer unresolved references have no underline.
  - Proc macro code shows them often, and they are not real errors.

### 2.2 Icons

- mini.icons, also mocking nvim-web-devicons.
  - One icon source for every plugin.

### 2.3 Tabline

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

### 2.4 Statusline

- lualine, one global bar, theme `auto`.
- Rounded section edges (`\u{e0b4}` and `\u{e0b6}`) and thin angled
  separators between components (`\u{e0b1}` and `\u{e0b3}`).

| Section | Content                                                                                                   |
| ------- | --------------------------------------------------------------------------------------------------------- |
| a       | Mode                                                                                                      |
| b       | Git branch                                                                                                |
| c       | Project name (Repo Container name, or project root when it differs from cwd), filetype icon, code context |
| x       | LSP loading icon, diagnostics, git diff counts                                                            |
| y       | Progress                                                                                                  |
| z       | `line:column`                                                                                             |

- The project root is found by searching upward for `.git`, `lua`,
  `package.json`, `Makefile`, `Cargo.toml`, `go.mod`, or `pyproject.toml`.
- Inside a Repo Container (a Primary Worktree named after `origin`'s default
  branch, or a Sibling Worktree whose common Git dir resolves to it), the
  project name always shows the Repo Container folder name, including on an
  empty buffer or when the project root matches cwd. Outside a Repo Container,
  it shows the project root basename only when it differs from cwd.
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

### 2.5 Window labels

- incline.nvim shows a filename tag with an icon in the top-right corner of
  each window, plus `[+]` when unsaved.
  - With a single global statusline, each split still needs to say which file
    it holds.
- The tag hides when the cursor reaches its line.

### 2.6 Snacks

- snacks.nvim provides the notifier, indent guides, statuscolumn, and word
  highlighting.
  - Later steps turn on more of it, like the picker and the lazygit
    integration.
- Words: the word under the cursor is highlighted everywhere. `]]` / `[[` jump
  between occurrences.
  - It needs a language server, so it works after step 5.1.
- Smooth scroll is off.
  - Scrolling should feel instant.

## 3. Navigating

### 3.1 Picker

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

### 3.2 File explorer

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

## 4. Syntax

### 4.1 Treesitter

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

### 4.2 Small highlights

- todo-comments.nvim highlights `TODO`, `FIXME`, and the like, with defaults.
- nvim-highlight-colors paints hex, rgb, hsl, ANSI, and CSS variable colors as
  backgrounds. Tailwind is off.
- Neovim's LSP document colors are turned off, so colors aren't painted twice.

## 5. Code smarts

### 5.1 Language servers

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

### 5.2 Diagnostics look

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

### 5.3 Per-server settings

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

### 5.4 Completion

- blink.cmp, version `^1`, `enter` preset: Enter accepts.
- Every language server from 5.1 also gets blink.cmp's completion
  capabilities.
- Auto-brackets after functions. Docs pop up after 200 ms.
- Menu items are colorized by Treesitter, with kind icons from the shared icon
  set.
- Ghost text is on.
- In the command line, the menu opens by itself for `:` commands only, with
  nothing preselected.

### 5.5 Pairs

- mini.pairs with defaults, in insert and command mode.

### 5.6 Formatting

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

### 5.7 LSP keymaps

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

### 5.8 Rust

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

## 6. Git

- Since I mostly review code written by my agent now, this is the part of the
  setup I use the most.

### 6.1 Signs and blame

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

### 6.2 Diff overlay

- mini.diff from the `craftzdog/mini.diff` fork, branch `feat/grouping`, with
  `view.overlay_style = "hunk"`.
  - The fork groups changes into whole hunks, the way `git diff` shows them.

| Keys         | Action              |
| ------------ | ------------------- |
| `<leader>gd` | Toggles the overlay |
| `]c` / `[c`  | Jump between hunks  |

### 6.3 Diff view

- codediff.nvim for inline diffs and history.
  - I use it when my agent makes a lot of changes in the codebase.
- Lime green additions are brighter than the muted red deletions. The
  backgrounds simulate translucency by mixing the accent into Eldritch
  (`#212337`). CodeDiff also shows `+` and `-` in the gutter.

| Highlight     | Color     |
| ------------- | --------- |
| `line_insert` | `#405834` |
| `char_insert` | `#577f31` |
| `line_delete` | `#3a2c3e` |
| `char_delete` | `#533546` |

- Delta, native Git diff, and diff-so-fancy use the same colors from
  `git/delta.config`. Neovim's native diff, mini.diff, and Gitsigns share
  the addition and deletion highlights.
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

### 6.4 Lazygit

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

## 7. Agentic coding

- Small helpers that pass context from Neovim to an agent.
- Everything goes to the system clipboard and shows the copied text in a
  notification.
- Relative paths start from the current working directory. Paths start with
  `@`, and lines and columns follow as `:L<line>:C<col>`.

### 7.1 Copy locations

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

### 7.2 Copy context

| Keys         | Mode   | Copies                                   |
| ------------ | ------ | ---------------------------------------- |
| `<leader>ys` | Visual | The range, then the text in a code block |
| `<leader>yd` | Normal | The buffer's diagnostics                 |
| `<leader>yd` | Visual | The diagnostics in the selection         |

- `<leader>ys` gives the agent the code even when it cannot read the file.
  - The code block is fenced and tagged with the buffer's language.
- `<leader>yd` writes one diagnostic per line, each with its location:
  `[ERROR] Cannot find name 'foo'. vtsls 2304 @src/app.ts :L4:C7-L4:C10`.

### 7.3 Project manifest

| Keys        | Action                                               |
| ----------- | ---------------------------------------------------- |
| `<leader>j` | Opens the nearest manifest in a centered 80% float   |
| `<leader>J` | Opens the workspace's root `Cargo.toml` the same way |

- The nearest manifest is the first `Cargo.toml`, `package.json` or
  `pyproject.toml` found walking up from the file.
  - In a Rust workspace, that is the crate's `Cargo.toml`.
- The workspace root is the outermost `Cargo.toml` above the file.
- `q` or `Esc` closes the float. Both keys work only in the float.

## 8. Comfort

- Faster jumps, a key hint popup and shorter keys for the things I do all
  day.

### 8.1 Jump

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

### 8.2 Key hints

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

### 8.3 Save and quit

| Keys        | Mode                   | Action                                |
| ----------- | ---------------------- | ------------------------------------- |
| `<C-s>`     | Normal, Insert, Visual | Saves the buffer, then goes to Normal |
| `<leader>q` | Normal                 | Quits Neovim                          |

- `<leader>q` runs `:confirm qa`, so it asks before it drops unsaved changes.
- `<C-s>` runs `:silent write`, so the "written" message does not open the
  ui2 pager. Errors still show.

### 8.4 No macro recording

- `q` does nothing in Normal mode, so a stray `q` never starts recording.
  - Floats and plugin windows keep their own `q` to close.
- The lualine `recording` component goes away.

### 8.5 Text objects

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
