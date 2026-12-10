# n-ide

Personal and work macOS development environment unifying shell, Git worktree topology, terminal, editor, and AI agent workflows.

## Language

**Repo Container**:
The parent folder named after a repository that groups its **Primary Worktree** and every **Sibling Worktree** at the same directory level.
_Avoid_: Repo root, project folder, workspace root

**Primary Worktree**:
The initial clone inside a **Repo Container**, always named `master` on disk regardless of the remote default branch name, holding the canonical Git metadata and **Scratch Store**.
_Avoid_: Main checkout, root clone, master branch folder

**Sibling Worktree**:
A linked Git worktree inside a **Repo Container**, living alongside the **Primary Worktree** and exposing the shared **Scratch Store**.
_Avoid_: Nested worktree, `.worktrees` checkout, sub-worktree

**Scratch Store**:
The per-repository untracked knowledge base anchored in the **Primary Worktree** and linked into every **Sibling Worktree**, holding persistent repository notes and **Scratch Tasks**.
_Avoid_: Scratch pad, local wiki, temp folder

**Scratch Task**:
A sequentially numbered (`NN_slug`) folder inside a **Scratch Store** capturing the specification, tickets, verification contract, and evidence for one unit of work across sessions and worktrees.
_Avoid_: Session, dated scratch folder
