# Report format

Choose sections by question. Trace execution across files, covering relevant
happy paths, branches, data transformations, errors, indirect effects and
test gaps. Group by intent. Split dense graphs at meaningful boundaries.
Avoid duplicating facts across guide, node and summary.

```json
{
  "title": "Session validation",
  "lang": "en",
  "revision": "proposal",
  "summary": "Expired sessions return to sign-in.",
  "sections": [{
    "id": "session", "title": "Access flow", "type": "flow",
    "nodes": [
      {"id":"session","label":"Session valid?","role":"decision","fact":"expiresAt > now","kind":"proposed"},
      {"id":"login","label":"Sign in","role":"event","kind":"proposed"},
      {"id":"home","label":"Dashboard","role":"output","kind":"proposed"}
    ],
    "edges": [["session","login","No"],["session","home","Yes"]],
    "scenarios": [{"title":"Expired session","path":["session","login"]}]
  }]
}
```

- Set `lang` to `es` (default), `en` or `both`. For bilingual text use
  `{"es":"…","en":"…"}`. Plain strings stay invariant.
- Cite evidence via `ref` or `refs`. Nodes inherit shared graph references,
  and edges inherit source node refs. Prefer specific citations. Use
  `head path:line` or `base path:start-end` inside the captured patch and
  plain relative refs outside it. See [capture](pr-workflow.md).
- `kind` defaults to `verified`. Cite verified and inferred claims. Mark
  others `proposed` or `unknown`. Explain uncertainty.
- Give nodes short, stable lowercase IDs allowing digits and hyphens.
  Keep section, item and scenario IDs stable for comparisons. Omit
  coordinates and colors.
- Each graph needs a title and nodes. Choose `flow` for branches,
  `architecture` or `model` for relationships, `state` for transitions and
  `sequence` or `timeline` for walkthroughs guided in event order.
- Node roles are input, action, decision, check, data, output, error,
  external and event. Add a short `note` for responsibility, `fact` for
  literals, contracts or guards, `detail` for context and `group` for
  boundaries. Label each decision branch, e.g.
  `{"from":"api","to":"queue","label":"Job","async":true,"detail":"Retries twice."}`.
- Set `change` to added, removed, modified, renamed, indirect or context
  (default). Changed nodes need `before` and optionally `beforeLabel`.
  Show rerouting with removed and added edges. Scenarios follow real edges.
  Set `version` to before or after (default). Optional `steps` supply one
  caption per node in `path`.
- Use `type: "table"` with `columns` and `rows` for contracts and behavioral
  examples. Distinguish observed and inferred results with labels. Use
  `type: "tree"` with relative `paths` for structure. Capture generates file
  impact automatically.
- Show exact excerpts via `type: "code"` with title and narrow base/head refs.
  For inspector code set `excerpt: true` on a node or edge with its own patch
  ref. Excerpts travel with the report. Include only essential, reviewed,
  non-sensitive lines.

## Design a walkthrough

Open with an overview. Emphasize components for architecture, decisions for
flows, changed behavior for patches and findings or checks for workflow
reports. Mark unverified plan components as proposed. Size to the question,
typically 3–6 logical layers and 10–18 nodes per repository when useful.
Leave placement to the renderer.

For drill-down, give the parent graph an `id` and set a node's `child` to another
graph section's `id` in the same report. An `auth` node might link to a
`login` graph. Each child has one parent. Forbid cycles in the hierarchy.
Open children via the inspector and return to ancestors via breadcrumbs.
Use groups for simple collapsible boundaries.

Write a named scenario for each distinct path worth following. Aim for
6–8 steps when appropriate. Describe each step's inputs, changes and consumers.
Add a separate failure scenario when helpful. Without scenarios the viewer shows
an overview in author order. Scenarios may revisit nodes.

Lead diffs with the unified graph. Supply `before` and `beforeLabel` for
changed meanings or names. Compare structural changes side by side. Avoid
inferring prior state from incomplete evidence.

For single revisions include short, reviewed source excerpts when useful.
Set the node's `ref` to e.g. `head src/app.js:7` with matching top-level
`"snippets": {"head src/app.js:7": [{"head":7,"op":" ","text":"start()"}]}`.
Copy exact lines in order, preferably 5–10 or fewer. Let capture extract
diff lines. Never include secrets or whole files by default.
