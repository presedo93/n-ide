vim.api.nvim_create_user_command("ToggleFormatter", function()
  vim.b.disable_autoformat = not vim.b.disable_autoformat
  vim.notify("Format on save " .. (vim.b.disable_autoformat and "disabled" or "enabled"))
end, { desc = "Toggle format-on-save for this buffer" })

for name, command in pairs({ RustCheck = "check", RustClippy = "clippy" }) do
  vim.api.nvim_create_user_command(name, function()
    local client = vim.lsp.get_clients({ bufnr = 0, name = "rust-analyzer" })[1]
    if not client then
      vim.notify("rust-analyzer is not attached", vim.log.levels.WARN)
      return
    end
    local file = vim.api.nvim_buf_get_name(0)
    local cwd = vim.fs.root(file, "Cargo.toml") or client.root_dir
    local args = { "cargo", command, "--message-format=short", "--features", "db_test" }
    if command == "clippy" then
      vim.list_extend(args, { "--", "--no-deps" })
    end
    vim.system(args, { cwd = cwd, text = true }, vim.schedule_wrap(function(result)
      local output = vim.split((result.stdout or "") .. (result.stderr or ""), "\n", { trimempty = true })
      vim.fn.setqflist({}, " ", {
        title = name,
        lines = output,
        efm = "%f:%l:%c: %t%*[^:]: %m,%f:%l:%c: %m,%-G%.%#",
      })
      if #vim.fn.getqflist() > 0 then
        vim.cmd.copen()
      end
      vim.notify(name .. (result.code == 0 and " finished" or (" exited with " .. result.code)),
        result.code == 0 and vim.log.levels.INFO or vim.log.levels.ERROR)
    end))
  end, { desc = "Run cargo " .. command .. " in the current crate" })
end
