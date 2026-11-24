local M = {}

local function relative_path(file)
  local cwd = vim.fn.getcwd()
  local relative = vim.fs.relpath(cwd, file)
  if relative then
    return relative
  end
  local steps = ""
  for parent in vim.fs.parents(cwd) do
    steps = steps .. "../"
    relative = vim.fs.relpath(parent, file)
    if relative then
      return steps .. relative
    end
  end
  return file
end

local function path(absolute)
  local name = vim.api.nvim_buf_get_name(0)
  if name == "" or vim.bo.buftype ~= "" then
    return nil
  end
  return "@" .. (absolute and name or relative_path(name))
end

local function copy(value)
  if not value or value == "" then
    vim.notify("No file context to copy", vim.log.levels.WARN)
    return
  end
  vim.fn.setreg("+", value)
  vim.notify(value, vim.log.levels.INFO, { title = "Copied for agents" })
end

local function location(first, last)
  local file = path(false)
  if not file then
    return nil
  end
  local result = ("%s :L%d:C%d"):format(file, first[2], first[3])
  return last and (result .. ("-L%d:C%d"):format(last[2], last[3])) or result
end

local function visual()
  local start = vim.fn.getpos("v")
  local cursor = vim.fn.getpos(".")
  local mode = vim.fn.mode()
  local regions = vim.fn.getregionpos(start, cursor, { type = mode })
  return regions[1][1], regions[#regions][2], vim.fn.getregion(start, cursor, { type = mode })
end

function M.copy_relative()
  copy(path(false))
end

function M.copy_absolute()
  copy(path(true))
end

function M.copy_position()
  copy(location(vim.fn.getpos(".")))
end

function M.copy_range()
  local first, last = visual()
  copy(location(first, last))
end

function M.copy_selection()
  local first, last, lines = visual()
  local where = location(first, last)
  if not where then
    return copy(nil)
  end
  local code = table.concat(lines, "\n")
  local fence = "```"
  while code:find(fence, 1, true) do
    fence = fence .. "`"
  end
  copy(table.concat({ where, fence .. vim.bo.filetype, code, fence }, "\n"))
end

function M.copy_diagnostics(selection)
  if not path(false) then
    return copy(nil)
  end
  local first, last
  if selection then
    first, last = visual()
  end
  local lines = {}
  for _, diagnostic in ipairs(vim.diagnostic.get(0)) do
    local row = diagnostic.lnum + 1
    local end_row = (diagnostic.end_lnum or diagnostic.lnum) + 1
    if not selection or (end_row >= first[2] and row <= last[2]) then
      local start = { 0, row, diagnostic.col + 1 }
      local finish = { 0, end_row, (diagnostic.end_col or diagnostic.col) + 1 }
      local source = vim.trim(("%s %s"):format(diagnostic.source or "", diagnostic.code or ""))
      lines[#lines + 1] = ("[%s] %s %s %s"):format(
        vim.diagnostic.severity[diagnostic.severity],
        diagnostic.message:gsub("%s+", " "),
        source,
        location(start, finish)
      ):gsub(" +", " ")
    end
  end
  copy(table.concat(lines, "\n"))
end

function M.open_manifest(workspace)
  local file = vim.api.nvim_buf_get_name(0)
  local directory = file ~= "" and vim.fs.dirname(file) or vim.fn.getcwd()
  local names = workspace and { "Cargo.toml" } or { "Cargo.toml", "package.json", "pyproject.toml" }
  local manifests = vim.fs.find(names, { upward = true, path = directory, limit = workspace and math.huge or 1 })
  local manifest = manifests[#manifests]
  if not manifest then
    vim.notify("No project manifest found", vim.log.levels.WARN)
    return
  end

  local width = math.max(1, math.floor(vim.o.columns * 0.8))
  local height = math.max(1, math.floor(vim.o.lines * 0.8))
  local buffer = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(buffer, 0, -1, false, vim.fn.readfile(manifest))
  vim.bo[buffer].bufhidden = "wipe"
  vim.bo[buffer].modifiable = false
  local window = vim.api.nvim_open_win(buffer, true, {
    relative = "editor",
    width = width,
    height = height,
    row = math.floor((vim.o.lines - height) / 2),
    col = math.floor((vim.o.columns - width) / 2),
    style = "minimal",
    title = " " .. vim.fn.fnamemodify(manifest, ":~:.") .. " ",
    border = "rounded",
  })
  vim.bo[buffer].filetype = vim.filetype.match({ filename = manifest }) or ""
  for _, key in ipairs({ "q", "<Esc>" }) do
    vim.keymap.set("n", key, function()
      vim.api.nvim_win_close(window, false)
    end, { buffer = buffer, nowait = true, desc = "Close manifest" })
  end
end

return M
