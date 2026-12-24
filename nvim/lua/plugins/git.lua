require("gitsigns").setup()
require("mini.diff").setup({ view = { overlay_style = "hunk" } })
require("codediff").setup({
  highlights = {
    char_insert = "DiffTextAdd",
    char_delete = "DiffText",
  },
  explorer = {
    width = 50,
    view_mode = "tree",
    auto_open_on_cursor = true,
    line_stats = { enabled = true, count_untracked = true },
  },
  diff = {
    compact = true,
    compact_context_lines = 8,
    compact_sync_folds = true,
    disable_inlay_hints = false,
    gutter_signs = {},
  },
})
