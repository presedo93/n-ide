# Diagram contract

Use compact views with a clear question each. Map responsibilities for a
refactor, ordered calls for a flow, fields and relationships for a schema,
services for deployment, or parallel alternatives for a plan. Split dense
graphs. Keep unchanged neighbors only where they clarify an effect.

Every translated field is [English, Spanish]. Only node labels may instead
be a single invariant identifier. Keep identifiers, paths, code and original
commit messages unchanged. Use short labels (up to 32 characters per language).

Example structure with illustrative references only:

```json
{
  "title": ["Separate billing", "Separar la facturación"],
  "revision": "abc1234..def5678",
  "summary": ["Orders delegate charges.", "Los pedidos delegan los cobros."],
  "views": [{
    "title": ["Call flow", "Flujo de llamadas"],
    "nodes": [
      {"id":"order","at":[0,0],"label":"Order","change":"modified","kind":"verified","detail":["Calls Billing.","Llama a Billing."],"refs":["head order.ts:8"]},
      {"id":"bill","at":[1,0],"label":"Billing","change":"added","kind":"verified","detail":["Handles charges.","Gestiona cobros."],"refs":["head billing.ts:5"]}
    ],
    "edges": [
      {"from":"order","to":"bill","change":"added","kind":"verified","refs":["head order.ts:8"]}
    ],
    "steps": [
      {"node":"order","text":["Start at checkout.","Empieza por el pago."]},
      {"node":"bill","text":["Check duplicate charges.","Comprueba los cobros duplicados."]}
    ]
  }]
}
```

- revision is a technical snapshot identifier. Each view has its own IDs,
  directed edges and ordered review/story steps. Use lowercase ASCII IDs
  starting with a letter, then letters, digits or hyphens.
- at is [column,row] from zero. Keep adjacent nodes one cell apart, avoid
  crossing occupied cells, and retain coordinates between revisions.
  Arrows point from consumer to dependency or from earlier to later event.
  Explain each relationship in the source detail. Use separate removed and
  added edges for rerouting. Keep endpoints present in the same version.
- change is added, removed, modified, renamed (also moves), indirect or
  context. kind is verified, inferred or proposed. Supply refs as concise
  source strings for every verified or inferred item. Proposed items may use
  an empty array. Include revision side and path:line when available.
  Use detail for before/after differences, contracts, relevant tests and
  limitations. Steps focus nodes in compare mode. Use at least one per view.
- For modified or renamed nodes supply beforeDetail as a translated pair
  and, if the name changed, beforeLabel in the same format as label.
  Use detail and label for the new version. For a single snapshot use
  context and head references. Trace changed routes in Before or After
  to avoid mixing revisions.

## Reading at a glance

Show the mechanism in the diagram itself. Read it with the inspector closed.
Split a broad operation when it hides a decision, validation, side effect or
failure path. Follow the main path through its observable result and show
where alternatives rejoin or stop. Prefer neighboring cells in a compact
grid (typically up to three columns). Split independent concerns into views
before shrinking the text. Do not invent steps to fill empty cells.

- Set node `role` to `input`, `action`, `decision`, `check`, `fallback` or
  `output` when appropriate. The header color and icon encode this role.
  Use a question as a decision label and label every outgoing alternative.
- Add a bilingual `fact` (up to 36 characters per language) with the specific
  contract, command, guard, payload field or effect that explains this step.
  Example: `"fact":["Exit 0 may hide missing config","Código 0 sin configuración"]`.
  Preserve literals in both languages and back each fact with references.
  Keep longer context in detail. Without a fact, the last reference is shown.

- Write a bilingual node `note` (up to 38 characters per language) describing
  the concrete responsibility, constraint or result. Keep the label for the
  name. When a branch depends on a condition, give its edge a short bilingual
  `label` (up to 14 characters each). Check that labels fit between nodes.
- For a complete git diff include top-level `"diff": {"files": 1,
  "insertions": 22, "deletions": 1}` using actual shortstat counts for the
  pinned range. Omit for partial evidence or non-diff reports.
- The guide shows every story step with its node and last citation. Put the
  key reference last. Explain what to verify and why, including test gaps.
