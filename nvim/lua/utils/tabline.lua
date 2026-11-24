local M = {}

local function truncate(name, from_left)
  local length = vim.fn.strchars(name)
  if length <= 20 then
    return name
  end
  if from_left then
    return "…" .. vim.fn.strcharpart(name, length - 17)
  end
  return vim.fn.strcharpart(name, 0, 17) .. "…"
end

local function label(buffer)
  local name = vim.api.nvim_buf_get_name(buffer)
  if vim.bo[buffer].buftype == "terminal" then
    return "[Terminal]"
  elseif vim.bo[buffer].filetype == "oil" then
    local directory = require("oil").get_current_dir(buffer)
    return directory and truncate(vim.fn.fnamemodify(directory, ":~"):gsub("/$", ""), true) or "[Oil]"
  elseif name == "" then
    return "[No Name]"
  end
  local filename = vim.fs.basename(name)
  return MiniIcons.get("file", filename) .. " " .. truncate(filename)
end

function M.render()
  local result = {}
  local current = vim.api.nvim_get_current_tabpage()
  for _, tab in ipairs(vim.api.nvim_list_tabpages()) do
    local buf = vim.api.nvim_win_get_buf(vim.api.nvim_tabpage_get_win(tab))
    local group = tab == current and "NvimTabActive" or "NvimTabInactive"
    local title = (vim.bo[buf].modified and "[+] " or "") .. label(buf)
    result[#result + 1] = ("%%%dT%%#%sEdge#%%#%s#   %s   %%#%sEdge#%%T"):format(
      vim.api.nvim_tabpage_get_number(tab),
      group,
      group,
      title:gsub("%%", "%%%%"),
      group
    )
  end
  return table.concat(result, "%#NvimTabFill# ") .. "%#NvimTabFill#"
end

function M.setup()
  local function highlights()
    local colors = require("eldritch.colors").setup()
    local set = vim.api.nvim_set_hl
    set(0, "NvimTabActive", { fg = colors.bg_dark, bg = colors.yellow, bold = true })
    set(0, "NvimTabActiveEdge", { fg = colors.yellow, bg = "NONE" })
    set(0, "NvimTabInactive", { fg = colors.fg_dark, bg = colors.bg_highlight })
    set(0, "NvimTabInactiveEdge", { fg = colors.bg_highlight, bg = "NONE" })
    set(0, "NvimTabFill", { bg = "NONE" })
  end
  highlights()
  vim.api.nvim_create_autocmd("ColorScheme", { callback = highlights })
  vim.o.tabline = "%!v:lua.require'utils.tabline'.render()"
end

return M
