# n-ide

Modular macOS development environment for Fish, Git, Herdr.app,
Neovim and coding agents.

## Getting started

Follow [SETUP.md](SETUP.md) on a new Mac or jump to
[Updating an existing machine](SETUP.md#updating-an-existing-machine).
You can also ask a coding agent directly.

> Read SETUP.md, inspect this Mac and apply the missing configuration.
> Preserve local customizations and report any conflicts.

## Repository structure

| Directory | Contents |
| --- | --- |
| [fish/](fish/) | Shell startup and Starship prompt |
| [git/](git/) | Git, Delta, LazyGit and Worktrunk |
| [rust/](rust/) | Shared Cargo settings |
| [ai/](ai/) | Agent rules, public skills and status line |
| [herdr/](herdr/README.md) | Terminal setup and keybindings |
| [nvim/](nvim/README.md) | Editor configuration and workflows |

## Configuration model

Apply Base Configuration, then optional Private Configuration, then Local
Overrides. See the [configuration policy](SETUP.md#configuration-policy)
for precedence, conflicts and switching machines.

## Available skills

[Install the local Rendres plugin](SETUP.md#rendres-plugin) to use
`$rendres:review` in Codex or `/rendres:review` in Claude Code.
Use the short name when a client omits the prefix.

| Skill | Purpose |
| --- | --- |
| [rendres:setup](ai/skills/setup/SKILL.md) | Discover project conventions and interview the owner about gaps. |
| [rendres:ask](ai/skills/ask/SKILL.md) | Recommend the right skill or workflow and how to invoke it. |
| [rendres:explore](ai/skills/explore/SKILL.md) | Trace code with ASCII diagrams and file and line references. |
| [rendres:tutor](ai/skills/tutor/SKILL.md) | Study a topic to mastery through Socratic questions and exercises. |
| [rendres:notes](ai/skills/notes/SKILL.md) | Maintain local project notes and task folders. |
| [rendres:wt](ai/skills/wt/SKILL.md) | Manage sibling worktrees and shared scratch storage. |
| [rendres:pony](ai/skills/pony/SKILL.md) | Adjust how aggressively the agent simplifies code. |
| [rendres:less](ai/skills/less/SKILL.md) | Condense an agent reply without losing information. |
| [rendres:walk](ai/skills/walk/SKILL.md) | See what each changed file contributes and where to start reviewing. |
| [rendres:review](ai/skills/review/SKILL.md) | Review changes from four perspectives. |
| [rendres:challenge](ai/skills/challenge/SKILL.md) | Test ambitious improvements to existing code and rank them by evidence. |
| [rendres:plan](ai/skills/plan/SKILL.md) | Write the task spec and verification plan without executing checks. |
| [rendres:check](ai/skills/check/SKILL.md) | Exercise the change during development. |
| [rendres:prove](ai/skills/prove/SKILL.md) | Independently verify the result and preserve evidence. |
| [rendres:draft](ai/skills/draft/SKILL.md) | Prepare commits and open a draft PR or MR. |
| [rendres:run](ai/skills/run/SKILL.md) | Coordinate agents in Herdr panes with `$rendres:run`. |
| [rendres:viz](ai/skills/viz/SKILL.md) | Present repositories, changes or complex evidence in offline HTML. |

See the [agent rules](ai/AGENTS.md) and [installation steps](SETUP.md#11-ai).
Visualize builds a single offline HTML file with interactive graphs and guided tours for desktop and mobile. It supports local projects, GitHub and GitLab.
