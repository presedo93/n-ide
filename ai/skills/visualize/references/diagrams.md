# Report format

Choose sections by question. Follow the execution path across files. Include
the happy path, branches, data transformations, errors, indirect effects and
test gaps when relevant. Group by intent. Split dense graphs at meaningful
boundaries. Avoid repeating a fact in the guide, node and summary.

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

- Use `lang` of `es` (default), `en` or `both`. For both languages, supply
  translated text as `{"es":"…","en":"…"}`. Plain strings stay invariant.
- Use `ref` or `refs` for evidence. A graph may supply common references.
  Nodes inherit them and edges inherit the source node's references. Prefer
  specific citations. Use `head path:line` or `base path:start-end` for lines
  inside the captured patch. Use plain relative references for supporting
  sources outside it. See [capture](pr-workflow.md).
- `kind` defaults to `verified`. Both verified and inferred claims need
  references. Mark other claims `proposed` or `unknown`. Explain uncertainty.
- Give nodes short, stable lowercase IDs with digits and hyphens. Keep section,
  item and scenario IDs stable for later comparisons. No coordinates or colors.
- Each graph has a title and nodes. Use `flow` for branching, `architecture`
  or `model` for relationships, `state` for transitions, and `sequence` or
  `timeline` for an ordered walkthrough with the guide in event order.
- Node roles are input, action, decision, check, data, output, error, external
  and event. Add a short `note` for responsibility, `fact` for a literal,
  contract or guard, `detail` for deeper context and `group` for a boundary.
  Label each decision branch. For example, an edge can be
  `{"from":"api","to":"queue","label":"Job","async":true,"detail":"Retries twice."}`.
- Mark `change` as added, removed, modified, renamed, indirect or context
  (default). Add `before` and optionally `beforeLabel` to changed nodes.
  Represent rerouting with removed and added edges. A scenario follows real
  edges. Set `version` to before or after (default), with optional `steps`
  containing one caption per node in `path`.
- Use `type: "table"` with `columns` and `rows` for contracts and behavioral
  examples. Label observed and inferred results separately. Use `type: "tree"`
  with relative `paths` for structure. Capture generates file impact automatically.
- Use `type: "code"` with a title and narrow base/head refs to show exact
  excerpts. Put `excerpt: true` on a node or edge with its own patch ref to
  include code in the inspector. Excerpts travel with the entire report.
  Include only essential, reviewed, non-sensitive lines.
