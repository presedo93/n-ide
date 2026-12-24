require("mason").setup()
require("mason-tool-installer").setup({
  ensure_installed = {
    "lua-language-server", "vtsls", "eslint-lsp", "oxlint", "biome", "tailwindcss-language-server",
    "css-lsp", "ty", "ruff", "json-lsp", "yaml-language-server", "taplo", "marksman",
    "dockerfile-language-server", "docker-compose-language-service",
    "prettier", "prettierd", "oxfmt", "stylua", "shfmt", "sqlfluff",
  },
  run_on_start = true,
  auto_update = false,
})

local blink = require("blink.cmp")
blink.setup({
  keymap = { preset = "enter" },
  fuzzy = { implementation = "prefer_rust_with_warning" },
  completion = {
    accept = { auto_brackets = { enabled = true } },
    documentation = { auto_show = true, auto_show_delay_ms = 200 },
    ghost_text = { enabled = true },
    menu = {
      draw = {
        treesitter = { "lsp" },
        components = {
          kind_icon = {
            text = function(ctx)
              local icon = MiniIcons.get("lsp", ctx.kind)
              return icon .. ctx.icon_gap
            end,
            highlight = function(ctx)
              local _, highlight = MiniIcons.get("lsp", ctx.kind)
              return highlight
            end,
          },
        },
      },
    },
  },
  cmdline = {
    enabled = true,
    completion = {
      list = { selection = { preselect = false, auto_insert = false } },
      menu = {
        auto_show = function()
          return vim.fn.getcmdtype() == ":"
        end,
      },
    },
  },
})
require("mini.pairs").setup({ modes = { insert = true, command = true, terminal = false } })

local capabilities = blink.get_lsp_capabilities({
  workspace = { fileOperations = { didRename = true, willRename = true } },
}, true)
vim.lsp.config("*", { capabilities = capabilities })
vim.lsp.enable({
  "eslint", "oxlint", "biome", "lua_ls", "cssls", "vtsls", "tailwindcss", "ty",
  "ruff", "jsonls", "yamlls", "taplo", "marksman", "dockerls", "docker_compose_language_service",
})

vim.api.nvim_create_autocmd("LspAttach", {
  group = vim.api.nvim_create_augroup("NvimLsp", { clear = true }),
  callback = function(event)
    local client = vim.lsp.get_client_by_id(event.data.client_id)
    if client and client:supports_method("textDocument/inlayHint", event.buf) then
      vim.lsp.inlay_hint.enable(true, { bufnr = event.buf })
    end
  end,
})

local severity = vim.diagnostic.severity
local signs = {}
local diagnostic_icons = {
  ERROR = "diagnostic-error",
  WARN = "diagnostic-warn",
  INFO = "diagnostic-info",
  HINT = "diagnostic-hint",
}
for level, icon in pairs(diagnostic_icons) do
  signs[severity[level]] = MiniIcons.get("lsp", icon)
end
vim.diagnostic.config({
  underline = true,
  update_in_insert = false,
  severity_sort = true,
  virtual_text = { prefix = "●", source = "if_many" },
  signs = { text = signs },
})

local function root_has(markers, context)
  return vim.fs.root(context.filename, markers) ~= nil
end

local web_formatters = { "biome", "oxfmt", "prettierd", "prettier", stop_after_first = true }
local formatters = {
  lua = { "stylua" },
  python = { "ruff_format" },
  toml = { "taplo" },
  sql = { "sqlfluff" },
  sh = { "shfmt" },
  fish = { "fish_indent" },
}
for _, ft in ipairs({
  "javascript", "typescript", "javascriptreact", "typescriptreact", "json", "jsonc",
  "css", "scss", "less", "html", "markdown", "mdx", "markdown.mdx", "yaml",
}) do
  formatters[ft] = web_formatters
end

require("conform").setup({
  formatters_by_ft = formatters,
  formatters = {
    biome = {
      condition = function(_, context)
        return root_has({ "biome.json", "biome.jsonc" }, context)
      end,
    },
    oxfmt = {
      condition = function(_, context)
        local root = vim.fs.root(context.filename, { ".oxfmtrc.json", ".oxfmtrc.jsonc", ".oxfmtrc.toml" })
        if root then
          return true
        end
        local directory = vim.fs.root(context.filename, { "vite.config.ts", "vite.config.js", "vite.config.mts" })
        if directory then
          for _, file in ipairs(vim.fn.glob(directory .. "/vite.config.*", true, true)) do
            if vim.fn.filereadable(file) == 1 and table.concat(vim.fn.readfile(file), "\n"):match("%f[%w]fmt%s*:") then
              return true
            end
          end
        end
        return false
      end,
    },
  },
  format_on_save = function(buffer)
    if not vim.b[buffer].disable_autoformat then
      return { timeout_ms = 1000, lsp_format = "fallback" }
    end
  end,
})

vim.g.rustaceanvim = {
  server = {
    cmd = { "rust-analyzer" },
    capabilities = capabilities,
    default_settings = {
      ["rust-analyzer"] = {
        checkOnSave = false,
        cargo = { targetDir = true, features = { "db_test" }, allTargets = false },
        procMacro = { enable = true },
        files = {
          watcher = "client",
          excludeDirs = { "target", ".git", "node_modules", ".direnv", "vendor" },
        },
      },
    },
  },
}
require("config.commands")
