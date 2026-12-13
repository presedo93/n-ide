import assert from 'node:assert/strict';

function list(items, min = 1) {
  assert(Array.isArray(items) && items.length >= min, 'Expected a list with at least ' + min + ' items');
  return items;
}

function text(value) {
  assert(typeof value === 'string' && value.trim(), 'Expected nonempty text');
}

function pair(value) {
  assert(list(value).length === 2, 'Expected [English, Spanish]');
  value.forEach(text);
}

function evidence(item) {
  assert(['verified', 'inferred', 'proposed'].includes(item.kind), 'Invalid evidence kind');
  assert(
    ['context', 'added', 'removed', 'modified', 'renamed', 'indirect'].includes(item.change),
    'Invalid change',
  );
  list(item.refs, item.kind === 'proposed' ? 0 : 1).forEach(text);
}

export function validate(data) {
  pair(data.title);
  pair(data.summary);
  text(data.revision);
  if ('items' in data) {
    for (const item of list(data.items)) {
      pair(item.status);
      pair(item.title);
      pair(item.detail);
      list(item.refs, 0).forEach(text);
    }
  }
  if ('diff' in data) {
    for (const key of ['files', 'insertions', 'deletions']) {
      const n = data.diff[key];
      assert(Number.isSafeInteger(n) && n >= 0, 'Invalid diff count: ' + key);
    }
  }
  for (const view of list(data.views)) {
    pair(view.title);
    const nodes = new Map();
    const cells = new Set();
    for (const node of list(view.nodes)) {
      text(node.id);
      assert(/^[a-z][a-z0-9-]*$/.test(node.id) && !nodes.has(node.id), 'Invalid or duplicate ID ' + node.id);
      nodes.set(node.id, node);
      assert(
        list(node.at).length === 2 && node.at.every((n) => Number.isInteger(n) && n >= 0 && n < 32),
        'Invalid grid cell',
      );
      const cell = node.at.join();
      assert(!cells.has(cell), 'Duplicate position ' + cell);
      cells.add(cell);
      if (typeof node.label === 'string') text(node.label);
      else pair(node.label);
      assert(
        [node.label].flat().every((s) => s.length <= 32),
        'Shorten label for ' + node.id,
      );
      if ('beforeLabel' in node) {
        if (typeof node.beforeLabel === 'string') text(node.beforeLabel);
        else pair(node.beforeLabel);
        assert(
          [node.beforeLabel].flat().every((s) => s.length <= 32),
          'Shorten old label',
        );
      }
      if ('beforeDetail' in node) pair(node.beforeDetail);
      if ('role' in node)
        assert(
          ['input', 'action', 'decision', 'fallback', 'check', 'output'].includes(node.role),
          'Invalid node role',
        );
      if ('fact' in node) {
        pair(node.fact);
        assert(
          node.fact.every((s) => s.length <= 36),
          'Shorten fact for ' + node.id,
        );
      }
      if ('note' in node) {
        pair(node.note);
        assert(
          node.note.every((s) => s.length <= 38),
          'Shorten note for ' + node.id,
        );
      }
      pair(node.detail);
      evidence(node);
    }
    for (const edge of list(view.edges, 0)) {
      evidence(edge);
      if ('label' in edge) {
        pair(edge.label);
        assert(
          edge.label.every((s) => s.length <= 14),
          'Shorten edge label',
        );
      }
      assert(edge.from !== edge.to && nodes.has(edge.from) && nodes.has(edge.to), 'Invalid edge endpoints');
      for (const id of [edge.from, edge.to]) {
        const { change } = nodes.get(id);
        if (['added', 'removed'].includes(change))
          assert(change === edge.change, 'Edge version mismatch at ' + id);
      }
    }
    for (const step of list(view.steps)) {
      assert(nodes.has(step.node), 'Unknown story node ' + step.node);
      pair(step.text);
    }
  }
}
