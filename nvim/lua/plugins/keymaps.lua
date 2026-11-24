local function map(mode, lhs, rhs, desc, opts)
  vim.keymap.set(mode, lhs, rhs, vim.tbl_extend("force", { desc = desc, silent = true }, opts or {}))
end

local git = require("utils.git")
local signs = require("gitsigns")
local oil = require("oil")

local pickers = {
  [";f"] = { "files", "Find files" },
  [";r"] = { "grep", "Grep files" },
  [";;"] = { "resume", "Resume picker" },
  ["\\"] = { "buffers", "List buffers" },
  [";e"] = { "diagnostics", "List diagnostics" },
  [";n"] = { "notifications", "Notification history" },
  [";h"] = { "git_diff", "List Git hunks" },
  gd = { "lsp_definitions", "Go to definition" },
  gD = { "lsp_declarations", "Go to declaration" },
  gy = { "lsp_type_definitions", "Go to type definition" },
  gr = { "lsp_references", "List references" },
  [";c"] = { "lsp_incoming_calls", "List incoming calls" },
}
for key, spec in pairs(pickers) do
  map("n", key, function()
    Snacks.picker[spec[1]]()
  end, spec[2])
end

map("n", "sf", function()
  oil.open_float(nil, { preview = { vertical = true } })
end, "Open Oil with preview")
vim.api.nvim_create_autocmd("FileType", {
  pattern = "oil",
  callback = function(event)
    vim.schedule(function()
      if vim.api.nvim_buf_is_valid(event.buf) then
        map("n", "h", require("oil.actions").parent.callback, "Parent directory", { buffer = event.buf })
        map("n", "q", oil.close, "Close Oil", { buffer = event.buf, nowait = true })
      end
    end)
  end,
})

map("n", "gI", function()
  local client = vim.lsp.get_clients({ bufnr = 0, name = "vtsls" })[1]
  if not client then
    return Snacks.picker.lsp_implementations()
  end
  local buffer = vim.api.nvim_get_current_buf()
  local params = vim.lsp.util.make_position_params(0, client.offset_encoding)
  client:exec_cmd({
    command = "typescript.goToSourceDefinition",
    arguments = { params.textDocument.uri, params.position },
  }, { bufnr = buffer }, function(error, locations)
    if error or not locations or #locations == 0 then
      return Snacks.picker.lsp_implementations()
    end
    if #locations == 1 then
      vim.lsp.util.show_document(locations[1], client.offset_encoding, { focus = true, reuse_win = true })
      return
    end
    vim.fn.setqflist({}, " ", {
      title = "Source definitions",
      items = vim.lsp.util.locations_to_items(locations, client.offset_encoding),
    })
    vim.cmd.copen()
  end)
end, "Go to source definition or implementation")
map("n", "K", vim.lsp.buf.hover, "Hover documentation")
map("n", "gK", vim.lsp.buf.signature_help, "Signature help")
map("i", "<C-k>", vim.lsp.buf.signature_help, "Signature help")
map("n", "<C-j>", function()
  vim.diagnostic.jump({ count = 1, float = true })
end, "Next diagnostic")
map({ "n", "x" }, "<leader>ca", vim.lsp.buf.code_action, "Code action")
map("n", "<leader>cr", vim.lsp.buf.rename, "Rename symbol")
map("n", "<leader>cR", function()
  local from = vim.api.nvim_buf_get_name(0)
  if vim.bo.modified or vim.fn.filereadable(from) ~= 1 then
    vim.notify("Save the current file before renaming it", vim.log.levels.WARN)
    return
  end
  vim.ui.input({ prompt = "Rename file: ", default = from, completion = "file" }, function(to)
    if not to or to == "" then
      return
    end
    to = vim.fs.normalize(vim.fn.fnamemodify(to, ":p"))
    if to ~= from then
      if vim.uv.fs_lstat(to) then
        vim.notify("Target already exists: " .. to, vim.log.levels.WARN)
        return
      end
      Snacks.rename.rename_file({ from = from, to = to })
    end
  end)
end, "Rename file with import updates")
map({ "n", "x" }, "<leader>f", function()
  require("conform").format({ timeout_ms = 1000, lsp_format = "fallback" })
end, "Format")
map("n", "<leader>cl", "<cmd>LspInfo<cr>", "LSP info")
map("n", "<leader>rc", "<cmd>RustCheck<cr>", "Cargo check")
map("n", "<leader>rx", "<cmd>RustClippy<cr>", "Cargo clippy")
map("n", "<leader>rr", "<cmd>RustAnalyzer restart<cr>", "Restart rust-analyzer")

map("n", "<leader>gb", function()
  signs.blame_line({ full = true })
end, "Blame line")
map("n", "<leader>gB", signs.blame, "Blame buffer")
map("n", "<leader>go", git.open_blame_file, "Open file at blamed commit")
map("n", "<leader>gs", function()
  if #(signs.get_hunks() or {}) > 0 then
    signs.stage_buffer()
  else
    signs.reset_buffer_index()
  end
end, "Stage or unstage buffer")
map("n", "<leader>gh", signs.stage_hunk, "Stage or unstage hunk")
map("n", "<leader>gd", function()
  MiniDiff.toggle_overlay(0)
end, "Toggle diff overlay")
for key, direction in pairs({ ["]c"] = "next", ["[c"] = "prev" }) do
  map("n", key, function()
    if vim.wo.diff then
      vim.cmd.normal({ bang = true, args = { vim.v.count1 .. key } })
    else
      MiniDiff.goto_hunk(direction)
    end
  end, "Jump to " .. direction .. " hunk")
end
map("n", "<leader>dv", function()
  local lifecycle = require("codediff.ui.lifecycle")
  local tab = vim.api.nvim_get_current_tabpage()
  if lifecycle.get_session(tab) then
    lifecycle.close(tab)
  else
    vim.cmd.CodeDiff()
  end
end, "Toggle diff view")
map("n", "<leader>dh", "<cmd>CodeDiff history %<cr>", "File history")
map("n", "<leader>dH", "<cmd>CodeDiff history<cr>", "Repository history")
map("n", "<leader>dm", git.compare_mainline, "Diff against mainline")
map("n", ";g", git.open_lazygit, "Open Lazygit")

map("n", "]]", function() Snacks.words.jump(vim.v.count1) end, "Next word reference")
map("n", "[[", function() Snacks.words.jump(-vim.v.count1) end, "Previous word reference")
map({ "n", "x", "o" }, "f", function() require("flash").jump() end, "Flash jump")
map({ "n", "x", "o" }, "F", function() require("flash").treesitter() end, "Flash Treesitter")
map("n", "<leader>?", function() require("which-key").show({ global = false }) end, "Buffer keymaps")
