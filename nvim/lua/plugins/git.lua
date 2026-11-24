require("gitsigns").setup()
require("mini.diff").setup({ view = { overlay_style = "hunk" } })
require("codediff").setup({
  highlights = {
    line_insert = "#1e384e",
    char_insert = "#1a4d66",
    line_delete = "#3a2c3e",
    char_delete = "#533546",
  },
  explorer = {
    width = 50,
    view_mode = "tree",
    auto_open_on_cursor = true,
    line_stats = { enabled = true, count_untracked = true },
  },
  diff = { compact = true, compact_context_lines = 8, compact_sync_folds = true },
})
