---
name: setup
description: Discover a project and interview its owner to build or refresh local knowledge, optionally by topic.
disable-model-invocation: true
---

# Project setup

Run only on explicit request. Limit discovery and updates to the requested
topic when given, such as verification, staging access or a changed vendor.

1. Read project instructions, shared docs and existing scratch notes. Use
   `rendres:explore` to trace the relevant entry points, stack, build and test
   commands, CI, integrations and observability. Identify available CLIs, MCPs,
   team resources and vendor tools through read-only discovery. Recommend
   missing tools only when useful. Never install them during setup.
2. Use `grilling` for unresolved decisions and knowledge only the user can
   supply. Skip settled questions. Use `domain-modeling` for ambiguous terms.
   For verification, follow the actual interfaces (HTTP, WebSockets, webhooks)
   into local fixtures, vendor sandboxes, replay tools and staging. Establish
   access steps, permitted operations, isolation, costs and cleanup. Ask for
   credential locations only. Documented access never grants authorization.
3. Use `rendres:notes` to merge findings locally. Keep reported capabilities
   clearly labeled as unverified until demonstrated. Preserve unrelated notes
   and working recipe anchors. Summarize changes, remaining gaps and the
   smallest useful next check. Setup alone never runs a verification suite.
