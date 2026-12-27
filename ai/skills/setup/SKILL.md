---
name: setup
description: Discover a project and interview its owner to build or refresh local knowledge, optionally by topic.
disable-model-invocation: true
---

# Project setup

Run only on explicit request. Scope discovery and updates to any specified
topic, such as verification, staging access or a changed vendor.

1. Read project instructions, shared docs and scratch notes. Trace relevant
   entry points, stack, build and test commands, CI, integrations and
   observability with `rendres:explore`. Use read-only discovery for CLIs,
   MCPs, team resources and vendor tools. Recommend only useful missing tools.
   Never install them during setup.
2. Use `grilling` only for open decisions and facts only the user knows.
   Resolve ambiguous terms with `domain-modeling`. For verification, trace
   real interfaces (HTTP, WebSockets, webhooks) through local fixtures,
   vendor sandboxes, replay tools and staging. Establish access steps,
   permissions, isolation, costs and cleanup. Ask only where credentials
   live. Documented access never grants authorization.
3. Merge locally via `rendres:notes`. Label reported capabilities unverified
   until demonstrated. Preserve unrelated notes and working recipe anchors.
   Summarize changes, gaps and the smallest useful next check. Never run a
   verification suite for setup alone.
