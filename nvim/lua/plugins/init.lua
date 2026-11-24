local function github(repo)
  return "https://github.com/" .. repo
end

vim.pack.add({
  github("eldritch-theme/eldritch.nvim"),
  github("nvim-mini/mini.icons"),
  github("nvim-lualine/lualine.nvim"),
  github("b0o/incline.nvim"),
  github("folke/snacks.nvim"),
  github("rachartier/tiny-cmdline.nvim"),
  github("folke/which-key.nvim"),
  github("stevearc/oil.nvim"),
  github("folke/flash.nvim"),
  github("nvim-mini/mini.ai"),
  { src = github("nvim-treesitter/nvim-treesitter"), version = "main" },
  github("nvim-lua/plenary.nvim"),
  github("folke/todo-comments.nvim"),
  github("brenoprata10/nvim-highlight-colors"),
  github("mason-org/mason.nvim"),
  github("WhoIsSethDaniel/mason-tool-installer.nvim"),
  github("neovim/nvim-lspconfig"),
  { src = github("saghen/blink.cmp"), version = vim.version.range("^1") },
  github("nvim-mini/mini.pairs"),
  github("stevearc/conform.nvim"),
  github("mrcjkb/rustaceanvim"),
  github("lewis6991/gitsigns.nvim"),
  { src = github("craftzdog/mini.diff"), version = "feat/grouping" },
  github("esmuellert/codediff.nvim"),
})

require("plugins.ui")
require("plugins.navigation")
require("plugins.syntax")
require("plugins.code")
require("plugins.git")
require("plugins.keymaps")
