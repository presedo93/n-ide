local group = vim.api.nvim_create_augroup("NvimConfig", { clear = true })

vim.api.nvim_create_autocmd("TextYankPost", {
  group = group,
  callback = function()
    vim.hl.on_yank()
  end,
})

vim.api.nvim_create_autocmd({ "WinEnter", "WinLeave", "BufWinEnter" }, {
  group = group,
  callback = function(event)
    if vim.bo.buftype == "" then
      vim.wo.cursorline = event.event ~= "WinLeave"
    end
  end,
})

vim.api.nvim_create_autocmd({ "BufWinEnter", "WinEnter", "FileType" }, {
  group = group,
  callback = function(event)
    if event.buf == vim.api.nvim_get_current_buf() then
      require("utils.fold").setup_window()
    end
  end,
})
