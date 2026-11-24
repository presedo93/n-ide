local treesitter = require("nvim-treesitter")
local parsers = {
  "astro", "bash", "c", "cmake", "cpp", "css", "diff", "dockerfile", "fish", "gitignore",
  "go", "graphql", "html", "http", "java", "javascript", "jsdoc", "json", "lua", "luadoc",
  "luap", "markdown", "markdown_inline", "php", "printf", "python", "query", "regex", "rust",
  "scss", "sql", "svelte", "toml", "tsx", "typescript", "vim", "vimdoc", "xml", "yaml",
}
treesitter.setup()
local installed = {}
for _, language in ipairs(treesitter.get_installed()) do
  installed[language] = true
end
local missing = vim.tbl_filter(function(language)
  return not installed[language]
end, parsers)
if #missing > 0 then
  treesitter.install(missing)
end

local group = vim.api.nvim_create_augroup("NvimTreesitter", { clear = true })
vim.api.nvim_create_autocmd("PackChanged", {
  group = group,
  callback = function(event)
    if event.data.kind == "update" and event.data.spec.name == "nvim-treesitter" then
      vim.cmd.TSUpdate()
    end
  end,
})
vim.api.nvim_create_autocmd("FileType", {
  group = group,
  callback = function(event)
    if vim.treesitter.get_parser(event.buf, nil, { error = false }) then
      vim.treesitter.start(event.buf)
      vim.bo[event.buf].indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
    end
  end,
})
require("todo-comments").setup()
require("nvim-highlight-colors").setup({
  render = "background",
  enable_hex = true,
  enable_rgb = true,
  enable_hsl = true,
  enable_ansi = true,
  enable_var_usage = true,
  enable_tailwind = false,
})
vim.lsp.document_color.enable(false)
