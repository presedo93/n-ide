local M = {}

function M.close_hidden()
  for _, buf in ipairs(vim.api.nvim_list_bufs()) do
    if vim.bo[buf].buflisted and not vim.bo[buf].modified and #vim.fn.win_findbuf(buf) == 0 then
      vim.api.nvim_buf_delete(buf, {})
    end
  end
end

return M
