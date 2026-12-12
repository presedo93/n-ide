local function override_highlights(highlights, colors)
  highlights["@lsp.type.unresolvedReference.rust"] = { fg = colors.fg or colors.text, underline = false }
  highlights.DiffAdd = { bg = "#405834" }
  highlights.DiffDelete = { bg = "#3a2c3e" }
  highlights.DiffTextAdd = { bg = "#577f31" }
  highlights.DiffText = { bg = "#533546" }
  highlights.GitSignsAdd = { fg = "#a1ff29" }
  highlights.CodeDiffGutterInsert = { link = "GitSignsAdd" }
  highlights.CodeDiffGutterDelete = { link = "GitSignsDelete" }
  highlights.MiniDiffSignAdd = { link = "GitSignsAdd" }
  highlights.MiniDiffOverChangeBuf = { link = "DiffTextAdd" }
  highlights.GitSignsAddInline = { link = "DiffTextAdd" }
  highlights.GitSignsDeleteInline = { link = "DiffText" }
end

require("eldritch").setup({
  transparent = true,
  styles = { sidebars = "transparent" },
  on_highlights = override_highlights,
})
vim.cmd.colorscheme("eldritch")
require("mini.icons").setup({
  lsp = {
    ["diagnostic-error"] = { glyph = "", hl = "DiagnosticError" },
    ["diagnostic-warn"] = { glyph = "", hl = "DiagnosticWarn" },
    ["diagnostic-info"] = { glyph = "", hl = "DiagnosticInfo" },
    ["diagnostic-hint"] = { glyph = "󰌵", hl = "DiagnosticHint" },
  },
})
MiniIcons.mock_nvim_web_devicons()
require("utils.tabline").setup()

require("snacks").setup({
  notifier = { enabled = true },
  indent = { enabled = true },
  statuscolumn = { enabled = true },
  words = { enabled = true },
  scroll = { enabled = false },
  picker = {
    enabled = true,
    sources = {
      files = { hidden = true },
      grep = { hidden = true },
      buffers = { jump = { reuse_win = true } },
    },
  },
  lazygit = {
    enabled = true,
    configure = true,
    win = { border = "rounded", wo = { winhighlight = "FloatBorder:WarningMsg" } },
  },
})

local tiny = require("tiny-cmdline")
tiny.setup({ position = { x = "50%", y = "20%" }, on_reposition = tiny.adapters.blink })

require("incline").setup({
  hide = { cursorline = true },
  render = function(props)
    local file = vim.api.nvim_buf_get_name(props.buf)
    local name = file == "" and "[No Name]" or vim.fs.basename(file)
    local icon, highlight = MiniIcons.get("file", name)
    return {
      { icon .. " ", group = highlight },
      name,
      vim.bo[props.buf].modified and " [+]" or "",
    }
  end,
})

local context = require("utils.status_context")
context.setup()
local function file_icon()
  if vim.bo.filetype == "" then
    return ""
  end
  local icon = MiniIcons.get("filetype", vim.bo.filetype)
  return icon
end

require("lualine").setup({
  options = {
    theme = "auto",
    globalstatus = true,
    section_separators = { left = "", right = "" },
    component_separators = { left = "", right = "" },
    refresh = { events = { "WinEnter", "BufEnter", "BufWritePost", "CursorMoved", "CursorMovedI", "ModeChanged" } },
  },
  sections = {
    lualine_a = { "mode" },
    lualine_b = { "branch" },
    lualine_c = { context.project_name, file_icon, context.location },
    lualine_x = { context.spinner, "diagnostics", "diff" },
    lualine_y = { "progress" },
    lualine_z = { "location" },
  },
})

require("which-key").setup({ preset = "modern", win = { border = "rounded", width = { min = 0.75 } } })
require("which-key").add({
  { "<leader>b", group = "Buffers" },
  { "<leader>c", group = "Code" },
  { "<leader>d", group = "Diff" },
  { "<leader>g", group = "Git" },
  { "<leader>r", group = "Rust" },
  { "<leader>y", group = "Copy for agents" },
  { ";", group = "Pick" },
})
