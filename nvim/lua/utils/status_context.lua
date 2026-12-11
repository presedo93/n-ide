local M = {}
local roots = { ".git", "lua", "package.json", "Makefile", "Cargo.toml", "go.mod", "pyproject.toml" }
local paths = {}
local containers = {}
local symbols = {}
local revisions = {}
local progress = {}
local frame = 0
local spinner = { "⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏" }
local kinds = vim.lsp.protocol.SymbolKind
local visible = {
  [kinds.Module] = true,
  [kinds.Namespace] = true,
  [kinds.Package] = true,
  [kinds.Class] = true,
  [kinds.Struct] = true,
  [kinds.Enum] = true,
  [kinds.Interface] = true,
  [kinds.Function] = true,
  [kinds.Method] = true,
  [kinds.Constructor] = true,
  [kinds.Object] = true,
}

local function root(buffer)
  return vim.fs.root(buffer, { roots }) or vim.fn.getcwd()
end

local function file_context(file, project)
  local folder = vim.fs.dirname(file)
  if vim.bo.filetype == "rust" then
    local crate = vim.fs.root(file, "Cargo.toml")
    local relative = crate and vim.fs.relpath(crate .. "/src", file)
    if relative then
      local module = relative:gsub("%.rs$", ""):gsub("/mod$", "")
      if module == "lib" or module == "main" or module == "mod" then
        local manifest = table.concat(vim.fn.readfile(crate .. "/Cargo.toml"), "\n")
        local package = manifest:match("%[package%]([^%[]*)") or ""
        return (package:match('\n%s*name%s*=%s*["\']([^"\']+)') or vim.fs.basename(crate)):gsub("-", "_")
      end
      return (module:gsub("/", "::"))
    end
  end
  return vim.fs.relpath(project, folder) or vim.fn.fnamemodify(folder, ":~:.")
end

local function paths_for_buffer()
  local buffer = vim.api.nvim_get_current_buf()
  local file = vim.api.nvim_buf_get_name(buffer)
  if file == "" or vim.bo[buffer].buftype ~= "" then
    return nil
  end
  local cwd = vim.fn.getcwd()
  local entry = paths[buffer]
  if not entry or entry.cwd ~= cwd or entry.file ~= file then
    local project = root(buffer)
    entry = { cwd = cwd, file = file, project = project, prefix = file_context(file, project) }
    paths[buffer] = entry
  end
  return entry
end

local function read_first_line(path)
  local file = io.open(path, "r")
  if not file then
    return nil
  end
  local line = file:read("*l")
  file:close()
  return line and line:gsub("%s+$", "") or nil
end

local function resolve_path(base, value)
  local path = value:sub(1, 1) == "/" and value or (base .. "/" .. value)
  return vim.uv.fs_realpath(path) or vim.fs.normalize(path)
end

local function primary_worktree(git_root)
  local dot_git = git_root .. "/.git"
  local stat = vim.uv.fs_stat(dot_git)
  if not stat then
    return nil, nil
  end
  if stat.type == "directory" then
    local real = vim.uv.fs_realpath(git_root) or git_root
    return real, real .. "/.git"
  end
  if stat.type ~= "file" then
    return nil, nil
  end
  local line = read_first_line(dot_git)
  local gitdir_entry = line and line:match("^gitdir:%s*(.+)$")
  if not gitdir_entry then
    return nil, nil
  end
  local gitdir = resolve_path(git_root, gitdir_entry)
  local commondir = read_first_line(gitdir .. "/commondir")
  local common_git_dir = commondir and commondir ~= "" and resolve_path(gitdir, commondir) or gitdir
  if vim.fs.basename(common_git_dir) == ".git" then
    return vim.fs.dirname(common_git_dir), common_git_dir
  end
  return nil, nil
end

local function default_branch(common_git_dir)
  local origin_head = read_first_line(common_git_dir .. "/refs/remotes/origin/HEAD")
  local branch = origin_head and origin_head:match("^ref:%s*refs/remotes/origin/(.+)$")
  if not branch then
    local head = read_first_line(common_git_dir .. "/HEAD")
    branch = head and head:match("^ref:%s*refs/heads/(.+)$")
  end
  return branch and branch:gsub("[/\\]", "-") or nil
end

local function repo_container(target)
  local cached = containers[target]
  if cached ~= nil then
    return cached or nil
  end
  local git_root = vim.fs.root(target, ".git")
  local primary, common_git_dir = nil, nil
  if git_root then
    primary, common_git_dir = primary_worktree(git_root)
  end
  local expected = common_git_dir and default_branch(common_git_dir)
  local name = nil
  if primary and expected and vim.fs.basename(primary) == expected then
    local container = vim.fs.dirname(primary)
    local basename = container and vim.fs.basename(container) or ""
    if basename ~= "" then
      name = basename
    end
  end
  containers[target] = name or false
  return name
end

function M.project_name()
  local entry = paths_for_buffer()
  local container = repo_container(entry and entry.project or vim.fn.getcwd())
  if container then
    return container
  end
  return entry and entry.project ~= entry.cwd and vim.fs.basename(entry.project) or ""
end

local function contains(position, range)
  local row, column = position[1], position[2]
  return (row > range.start.line or row == range.start.line and column >= range.start.character)
    and (row < range["end"].line or row == range["end"].line and column < range["end"].character)
end

local function append_context(result, entries, position)
  for _, symbol in ipairs(entries or {}) do
    local range = symbol.range or (symbol.location and symbol.location.range)
    if range and contains(position, range) then
      if visible[symbol.kind] then
        result[#result + 1] = symbol.name
      end
      append_context(result, symbol.children, position)
      return
    end
  end
end

function M.location()
  local buffer = vim.api.nvim_get_current_buf()
  local entry = paths_for_buffer()
  if not entry then
    return ""
  end
  local result = {}
  local prefix = entry.prefix
  if prefix ~= "" and prefix ~= "." then
    result[1] = prefix
  end
  local state = symbols[buffer]
  if state then
    local row, column = unpack(vim.api.nvim_win_get_cursor(0))
    local line = vim.api.nvim_get_current_line()
    local index = vim.str_utfindex(line, state.encoding, column, false)
    append_context(result, state.items, { row - 1, index })
  end
  return table.concat(result, " › ")
end

local function request(buffer)
  local generation = (revisions[buffer] or 0) + 1
  revisions[buffer] = generation
  vim.defer_fn(function()
    if revisions[buffer] ~= generation or not vim.api.nvim_buf_is_loaded(buffer) then
      return
    end
    local method = "textDocument/documentSymbol"
    local clients = vim.lsp.get_clients({ bufnr = buffer, method = method })
    local client = clients[1]
    if vim.bo[buffer].filetype == "rust" then
      for _, candidate in ipairs(clients) do
        if candidate.name == "rust-analyzer" then
          client = candidate
          break
        end
      end
    end
    if client then
      client:request(method, { textDocument = vim.lsp.util.make_text_document_params(buffer) }, function(err, items)
        if not err and revisions[buffer] == generation then
          symbols[buffer] = type(items) == "table" and { items = items, encoding = client.offset_encoding } or nil
          require("lualine").refresh()
        end
      end, buffer)
    else
      symbols[buffer] = nil
    end
  end, 180)
end

function M.spinner()
  return next(progress) and spinner[math.max(1, frame)] or ""
end

function M.setup()
  local group = vim.api.nvim_create_augroup("NvimStatusContext", { clear = true })
  local refresh_events = { "LspAttach", "LspDetach", "BufWritePost", "InsertLeave", "TextChanged", "TextChangedI" }
  vim.api.nvim_create_autocmd(refresh_events, {
    group = group,
    callback = function(event)
      request(event.buf)
    end,
  })
  vim.api.nvim_create_autocmd("BufWipeout", {
    group = group,
    callback = function(event)
      symbols[event.buf] = nil
      revisions[event.buf] = nil
      paths[event.buf] = nil
    end,
  })
  vim.api.nvim_create_autocmd({ "BufWritePost", "DirChanged" }, {
    group = group,
    callback = function(event)
      paths = {}
      if event.event == "DirChanged" then
        containers = {}
      end
    end,
  })
  vim.api.nvim_create_autocmd("LspProgress", {
    group = group,
    callback = function(event)
      local client = vim.lsp.get_client_by_id(event.data.client_id)
      local params = event.data.params
      local value = params.value
      if not client or type(value) ~= "table" then
        return
      end
      local id = client.id .. ":" .. tostring(params.token)
      local message = value.message
      if value.kind == "end" then
        progress[id] = nil
      else
        progress[id] = value.title or progress[id] or client.name
        message = table.concat({ progress[id], message }, " ", 1, message and 2 or 1)
      end
      frame = frame % #spinner + 1
      local active = next(progress)
      vim.notify(
        active and (spinner[frame] .. " " .. (value.kind == "end" and progress[active] or message)) or "LSP ready",
        vim.log.levels.INFO,
        { id = "NvimLspProgress", title = "LSP", timeout = active and 30000 or 1500 }
      )
      require("lualine").refresh()
      for buffer in pairs(client.attached_buffers) do
        request(buffer)
      end
    end,
  })
end

return M
