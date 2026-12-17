vim.g.mapleader = " "
vim.g.maplocalleader = " "

local options = {
  mouse = "a",
  clipboard = "unnamedplus",
  tabstop = 2,
  shiftwidth = 2,
  softtabstop = 2,
  expandtab = true,
  smartindent = true,
  number = true,
  relativenumber = true,
  cursorline = true,
  wrap = false,
  scrolloff = 10,
  sidescrolloff = 8,
  signcolumn = "yes",
  cmdheight = 0,
  laststatus = 3,
  winborder = "rounded",
  pumheight = 10,
  pumblend = 10,
  showmatch = true,
  matchtime = 2,
  title = true,
  termguicolors = true,
  ignorecase = true,
  smartcase = true,
  wildmode = "longest:full,full",
  swapfile = false,
  writebackup = false,
  hidden = true,
  undofile = true,
  undodir = vim.fn.stdpath("cache") .. "/undodir",
  updatetime = 300,
  timeoutlen = 500,
  ttimeoutlen = 0,
  splitbelow = true,
  splitright = true,
  foldlevel = 99,
  showtabline = 1,
}

for name, value in pairs(options) do
  vim.opt[name] = value
end

vim.opt.iskeyword:append("-")
vim.opt.path:append("**")
vim.opt.wildignore:append({ "*/node_modules/*", "*.o", "*.obj", "*.pyc", "*.class", "*.jar" })
vim.opt.fillchars:append({ diff = "╱" })
vim.fn.mkdir(options.undodir, "p")

local popup = { height = 0.3 }
if vim.fn.has("nvim-0.13") == 1 then
  vim.opt.messagesopt:append({ timeout = "5000", pager = "<CR>" })
else
  popup.timeout = 5000
end

require("vim._core.ui2").enable({
  msg = {
    target = "msg",
    targets = {
      default = "msg",
      typed_cmd = "cmd",
      search_count = "cmd",
      search_cmd = "cmd",
      completion = "cmd",
      wildlist = "cmd",
      confirm = "cmd",
      emsg = "pager",
      echoerr = "pager",
      lua_error = "pager",
      rpc_error = "pager",
      list_cmd = "pager",
      verbose = "pager",
      shell_cmd = "pager",
      shell_out = "pager",
      shell_err = "pager",
      shell_ret = "pager",
      progress = "pager",
    },
    msg = popup,
    pager = { height = 0.5 },
  },
})
