local M = {}

function M.open_blame_file()
  local buf = vim.api.nvim_get_current_buf()
  local file = vim.api.nvim_buf_get_name(buf)
  local root = vim.b[buf].gitsigns_status_dict and vim.b[buf].gitsigns_status_dict.root
  local relative = root and vim.fs.relpath(root, file)
  if not relative then
    return vim.notify("Current buffer is outside Git", vim.log.levels.WARN)
  end

  local row = vim.api.nvim_win_get_cursor(0)[1]
  local contents = table.concat(vim.api.nvim_buf_get_lines(buf, 0, -1, false), "\n") .. "\n"
  local blame = vim.system({
    "git", "-C", root, "blame", "--contents", "-", "--line-porcelain", "-L", row .. "," .. row, "--", relative,
  }, { text = true, stdin = contents }):wait()
  local commit, original_row = (blame.stdout or ""):match("^(%x+) (%d+) ")
  if blame.code ~= 0 or not commit or commit:match("^0+$") then
    return vim.notify("No committed version of this line", vim.log.levels.WARN)
  end

  local historical_file = blame.stdout:match("\nfilename ([^\n]+)") or relative
  if historical_file:sub(1, 1) == '"' then
    local decoded = historical_file:sub(2, -2):gsub("\\([0-7][0-7][0-7])", function(octal)
      return string.char(tonumber(octal, 8))
    end)
    historical_file = decoded:gsub('\\(["\\])', "%1")
  end
  local version = vim.system({ "git", "-C", root, "show", commit .. ":" .. historical_file }, { text = true }):wait()
  if version.code ~= 0 then
    return vim.notify(vim.trim(version.stderr or "Could not read Git version"), vim.log.levels.ERROR)
  end

  vim.cmd.tabnew()
  local snapshot = vim.api.nvim_get_current_buf()
  vim.api.nvim_buf_set_name(snapshot, commit:sub(1, 12) .. ":" .. historical_file)
  vim.api.nvim_buf_set_lines(snapshot, 0, -1, false, vim.split(version.stdout:gsub("\n$", ""), "\n", { plain = true }))
  vim.bo[snapshot].buftype = "nofile"
  vim.bo[snapshot].bufhidden = "wipe"
  vim.bo[snapshot].filetype = vim.bo[buf].filetype
  vim.bo[snapshot].modifiable = false
  vim.api.nvim_win_set_cursor(0, { tonumber(original_row), 0 })
end

function M.compare_mainline()
  local file = vim.api.nvim_buf_get_name(0)
  local cwd = file ~= "" and vim.fs.dirname(file) or vim.fn.getcwd()
  for _, branch in ipairs({ "master", "main" }) do
    local result = vim.system({ "git", "-C", cwd, "merge-base", branch, "HEAD" }, { text = true }):wait()
    if result.code == 0 then
      vim.cmd("CodeDiff " .. branch .. "...")
      return
    end
  end
  vim.notify("No merge base with master or main", vim.log.levels.WARN)
end

local lazygit
local origin

function M.open_lazygit()
  origin = vim.api.nvim_get_current_win()
  local root = vim.fs.root(0, ".git") or vim.fn.getcwd()
  local config = vim.fs.dirname(vim.uv.fs_realpath(vim.fn.stdpath("config")) or vim.fn.stdpath("config"))
    .. "/git/lazygit.yml"
  local configured = vim.env.LG_CONFIG_FILE
  if vim.uv.fs_stat(config) then
    vim.env.LG_CONFIG_FILE = config .. "," .. vim.fn.stdpath("cache") .. "/lazygit-theme.yml"
  end
  local ok, terminal = pcall(Snacks.lazygit.open, {
    cwd = root,
    env = { NVIM_LAZYGIT_OPEN = "1", NVIM = vim.v.servername },
    theme = { activeBorderColor = { fg = "WarningMsg", bold = true } },
    config = { os = { editInTerminal = false, editPreset = '""' } },
  })
  vim.env.LG_CONFIG_FILE = configured
  if not ok then
    vim.notify(terminal, vim.log.levels.ERROR)
    return
  end
  lazygit = terminal
end

function M.return_from_lazygit()
  if lazygit and lazygit.buf and vim.api.nvim_buf_is_valid(lazygit.buf) then
    local channel = vim.bo[lazygit.buf].channel
    if channel > 0 then
      vim.api.nvim_chan_send(channel, "q")
    end
  end
  if origin and vim.api.nvim_win_is_valid(origin) then
    vim.cmd.stopinsert()
    vim.api.nvim_set_current_win(origin)
  end
end

return M
