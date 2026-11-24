return {
  settings = {
    Lua = {
      runtime = { version = "LuaJIT" },
      workspace = { library = { vim.env.VIMRUNTIME }, checkThirdParty = false },
      diagnostics = { globals = { "vim", "Snacks", "MiniIcons" }, disable = { "missing-fields", "inject-field" } },
      hint = { enable = true, paramType = true },
      telemetry = { enable = false },
    },
  },
}
