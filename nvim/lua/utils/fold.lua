local M = {}

function M.setup_window()
  local codediff = package.loaded["codediff.ui.lifecycle"]
  if vim.wo.diff or (codediff and codediff.get_session(vim.api.nvim_get_current_tabpage())) then
    return
  end
  local file = vim.bo.buftype == "" and vim.api.nvim_buf_get_name(0) ~= ""
  local parser = file and vim.treesitter.get_parser(0, nil, { error = false })
  vim.wo.foldmethod = parser and "expr" or "manual"
  vim.wo.foldexpr = parser and "v:lua.vim.treesitter.foldexpr()" or "0"
end

return M
