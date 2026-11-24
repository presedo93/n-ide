# Neovim configuration

Follow the Neovim section of ../README.md. Keep plain editor settings in
`lua/config`, plugin setup in `lua/plugins`, and server overrides in
`after/lsp`. Register plugins in the single `vim.pack.add` call and put
plugin keymaps in `lua/plugins/keymaps.lua`.

Use two-space indentation and the local StyLua config. Validate changes with
Neovim 0.12, including a headless startup when the plugins are available.
