import assert from 'node:assert/strict';

export const location = /^(base|head) ([^\r\n]+):([1-9]\d*)(?:-([1-9]\d*))?$/;
const changes = ['context', 'added', 'removed', 'modified', 'renamed', 'indirect'];

function list(items, min = 1) {
  assert(Array.isArray(items) && items.length >= min, 'Expected a list with at least ' + min + ' items');
  return items;
}

function text(value) {
  assert(typeof value === 'string' && value.trim(), 'Expected nonempty text');
}

function label(value) {
  if (typeof value === 'string') return text(value);
  text(value?.es);
  text(value?.en);
}

function relative(path) {
  text(path);
  assert(!/^(?:[~/]|[a-z]:)|[\\\x00-\x1f]|(?:^|\/)\.\.(?:\/|$)/i.test(path), 'Expected relative path');
}

function evidence(item, inherited = []) {
  assert(!(item.ref && item.refs), 'Use either ref or refs');
  if (item.id !== undefined) text(item.id);
  const refs = item.refs ?? (item.ref ? [item.ref] : inherited);
  const kind = item.kind ?? 'verified';
  assert(['verified', 'inferred', 'proposed', 'unknown'].includes(kind), 'Invalid evidence kind');
  assert(changes.includes(item.change ?? 'context'), 'Invalid change');
  for (const ref of list(refs, ['proposed', 'unknown'].includes(kind) ? 0 : 1)) {
    text(ref);
    const match = location.exec(ref);
    if (match) {
      relative(match[2]);
      assert(
        Number.isSafeInteger(+match[3]) &&
          (!match[4] || (Number.isSafeInteger(+match[4]) && +match[4] >= +match[3])),
        'Invalid line range',
      );
    } else {
      assert(!/^(base|head) /.test(ref), 'Invalid source reference');
      relative(ref);
    }
  }
  for (const key of ['detail', 'fact', 'before', 'beforeLabel', 'note', 'group'])
    if (key in item) label(item[key]);
  return refs;
}

function graph(section, refs) {
  const nodes = new Map();
  for (const n of list(section.nodes)) {
    text(n.id);
    assert(/^[a-z][a-z0-9-]*$/.test(n.id) && !nodes.has(n.id), 'Invalid or duplicate ID ' + n.id);
    label(n.label);
    assert(
      ['input', 'action', 'decision', 'check', 'data', 'output', 'error', 'external', 'event'].includes(
        n.role ?? 'action',
      ),
      'Invalid role',
    );
    nodes.set(n.id, { ...n, refs: evidence(n, refs) });
  }
  const edges = list(section.edges ?? [], 0).map((raw) => {
    if (Array.isArray(raw)) assert(raw.length === 2 || raw.length === 3, 'Invalid edge');
    const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], label: raw[2] } : raw;
    const a = nodes.get(e.from),
      b = nodes.get(e.to);
    assert(a && b, 'Invalid edge endpoints');
    if (e.label !== undefined) label(e.label);
    const change = e.change ?? [a, b].find((n) => ['added', 'removed'].includes(n.change))?.change;
    for (const n of [a, b])
      if (['added', 'removed'].includes(n.change)) assert(change === n.change, 'Edge version mismatch');
    evidence({ ...e, change, kind: e.kind ?? a.kind }, a.refs);
    return { ...e, change };
  });
  for (const scenario of list(section.scenarios ?? [], 0)) {
    label(scenario.title);
    const path = list(scenario.path);
    assert(['before', 'after'].includes(scenario.version ?? 'after'), 'Invalid scenario version');
    const hidden = scenario.version === 'before' ? 'added' : 'removed';
    path.forEach((id, i) => {
      assert(nodes.has(id) && nodes.get(id).change !== hidden, 'Invalid scenario node');
      if (i)
        assert(
          edges.some((e) => e.from === path[i - 1] && e.to === id && e.change !== hidden),
          'Disconnected scenario',
        );
    });
    if (scenario.steps) {
      assert(list(scenario.steps).length === path.length, 'Expected one caption per step');
      scenario.steps.forEach(label);
    }
  }
}

export function validate(data) {
  const raw = JSON.stringify(data);
  assert(
    !/(?:\/Users\/|\/home\/)[^/"\s]+\/|-----BEGIN [\w ]*PRIVATE KEY-----|\b(?:gh[pousr]_[\w]{30,}|github_pat_[\w]{40,}|glpat-[\w-]{20,}|AKIA[A-Z0-9]{16})\b|https?:\/\/[^/"\s]+:[^/"\s]+@/.test(
      raw,
    ),
    'Remove private paths and credentials',
  );
  label(data.title);
  label(data.summary);
  text(data.revision);
  assert(['es', 'en', 'both'].includes(data.lang ?? 'es'), 'Invalid language');
  assert(['visualize', 'code-review', 'prove', 'draft'].includes(data.mode ?? 'visualize'), 'Invalid mode');
  if (data.repo !== undefined || data.provider !== undefined) {
    text(data.repo);
    assert(/^https:\/\/[\w.-]+(?::\d+)?(?:\/[\w.-]+){2,}$/.test(data.repo), 'Invalid provider URL');
    const url = new URL(data.repo);
    assert(!/\/\.{1,2}(?:\/|$)/.test(data.repo), 'Invalid project path');
    const host = url.hostname;
    const known = host === 'github.com' ? 'github' : host === 'gitlab.com' ? 'gitlab' : undefined;
    assert(['github', 'gitlab'].includes(data.provider ?? known), 'Specify github or gitlab provider');
    if (known && data.provider !== undefined) assert(data.provider === known, 'Provider mismatch');
  }
  for (const sha of [data.base, data.head, data.previous?.head])
    if (sha !== undefined)
      assert(typeof sha === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(sha), 'Invalid revision ID');
  if (data.previous) {
    text(data.previous.head);
    list(data.previous.files, 0);
  }
  for (const files of [data.files, data.previous?.files])
    if (files !== undefined) {
      const seen = new Set();
      for (const file of list(files, 0)) {
        relative(file.path);
        assert(!seen.has(file.path), 'Duplicate file');
        seen.add(file.path);
        for (const n of [file.add, file.del]) assert(Number.isSafeInteger(n) && n >= 0, 'Invalid diff count');
      }
    }
  for (const item of list(data.items ?? [], 0)) {
    label(item.title);
    label(item.status);
    label(item.detail);
    evidence(item);
  }
  const parents = new Map();
  const graphIds = new Set();
  const sectionIds = new Set();
  for (const section of list(data.sections ?? [], data.items?.length ? 0 : 1)) {
    label(section.title);
    if (section.id) {
      text(section.id);
      assert(!sectionIds.has(section.id), 'Duplicate section ID');
      sectionIds.add(section.id);
    }
    const refs = evidence({ kind: 'unknown', ...section });
    const isGraph = ['flow', 'architecture', 'state', 'model', 'sequence', 'timeline'].includes(section.type);
    assert(isGraph || section.nodes === undefined, 'Only graphs can contain nodes');
    if (isGraph) {
      graph(section, refs);
      if (section.id) graphIds.add(section.id);
      for (const node of section.nodes) {
        if (node.child === undefined) continue;
        text(section.id);
        text(node.child);
        assert(!parents.has(node.child), 'A subgraph must have one parent');
        parents.set(node.child, section.id);
      }
    } else if (section.type === 'table') {
      list(section.columns).forEach(label);
      for (const row of list(section.rows)) {
        assert(list(row).length === section.columns.length, 'Invalid table width');
        row.forEach(label);
      }
      evidence(section);
    } else if (section.type === 'code') {
      evidence(section);
      assert(refs.length && refs.every((r) => location.test(r)), 'Expected line references');
    } else if (section.type === 'tree') {
      for (const path of list(section.paths)) relative(path);
      evidence(section);
    } else assert.fail('Invalid section type');
  }
  for (const child of parents.keys()) {
    assert(graphIds.has(child), 'Missing subgraph ' + child);
    const seen = new Set();
    for (let id = child; id; id = parents.get(id)) {
      assert(!seen.has(id), 'Cyclic subgraph ' + id);
      seen.add(id);
    }
  }
  for (const [ref, lines] of Object.entries(data.snippets ?? {})) {
    evidence({ ref });
    const m = location.exec(ref);
    assert(m && lines.length === Number(m[4] ?? m[3]) - Number(m[3]) + 1, 'Invalid excerpt reference');
    let expected = +m[3];
    for (const line of list(lines)) {
      assert(['+', '-', ' '].includes(line.op) && typeof line.text === 'string', 'Invalid patch line');
      assert(line[m[1]] === expected++, 'Invalid excerpt line number');
      assert(line.op === ' ' || line.op === (m[1] === 'head' ? '+' : '-'), 'Invalid excerpt side');
    }
  }
}
