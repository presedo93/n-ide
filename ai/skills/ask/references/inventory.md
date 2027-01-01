# Verify the active inventory

Build the active candidate set from the current client session's loaded skill
list (confirmed active with exact client spelling) and, when the session or
read-only client tooling exposes an explicit command or skill inventory,
merge all enabled skill entries from that inventory with their exact exposed
names. To catch packaged explicit-only skills
(`disable-model-invocation: true` or `allow_implicit_invocation: false`)
omitted from those lists, inspect the active client's skills root and all
installed plugins in the current client home (not only `ask`'s plugin; never
scan unlinked skill caches or other user homes, and never treat files on disk
alone as proof of availability or spelling). Confirm each discovered
explicit-only skill before adding it to the active candidate set:

- If the session or read-only client tooling exposes an explicit command or
  skill inventory, require an enabled entry and use its exact exposed name.
  When an authoritative explicit command list omits the skill, do not assume
  a command exists unless active client plugin/config evidence confirms how
  the client exposes explicit-only skills.
- Otherwise, filter readable active client configuration and read-only plugin
  state in the current client home locally to only the relevant plugin or
  skill enablement and naming fields (never dump full config files or
  unrelated settings, and do not request sandbox escalation). For example, in
  Codex, filter `$CODEX_HOME/config.toml` and `codex --no-daemon plugin list`
  to inspect `$CODEX_HOME/skills` and `.codex-plugin` packages under
  `$CODEX_HOME/plugins`, confirming any owning plugin has `enabled = true`,
  no `[[skills.config]]` entry sets `enabled = false` for the skill's
  `SKILL.md` path or `realpath`, explicit-skill metadata in `SKILL.md` /
  `agents/openai.yaml` is present, and whether the resolved path sits under
  `.codex-plugin/plugin.json` (`<plugin>:<name>`, matching active
  `<plugin>:ask`) or directly in `$CODEX_HOME/skills` (`<name>`).
