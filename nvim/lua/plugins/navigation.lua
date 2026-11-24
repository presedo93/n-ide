require("oil").setup({
  default_file_explorer = true,
  columns = { "icon", "permissions", "size", "mtime" },
  view_options = { show_hidden = true },
  float = { max_width = 200, border = "rounded" },
  lsp_file_methods = { enabled = true, autosave_changes = true },
})
require("flash").setup({ modes = { char = { enabled = false } }, search = { max_length = 2 } })
require("mini.ai").setup({ n_lines = 500 })
