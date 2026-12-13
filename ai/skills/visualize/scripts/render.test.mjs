import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from './render.mjs';
import { validate } from './validate.mjs';

const pair = ['Entry', 'Entrada'];
const evidence = { kind: 'verified', change: 'context', refs: ['head main.ts:2'] };
const node = { ...evidence, id: 'a', label: 'A', at: [0, 0], detail: pair };
const view = {
  title: pair,
  nodes: [node, { ...node, id: 'b', at: [1, 0], change: 'added' }],
  edges: [{ ...evidence, from: 'a', to: 'b', change: 'added' }],
  steps: [{ node: 'b', text: pair }],
};
const report = { title: pair, summary: pair, revision: 'abc1234', views: [view] };

test('untrusted report data survives without closing the data block', async () => {
  const data = { ...report, summary: ['</script><img src=x>', '$& @@script@@'] };
  const html = await render(data);
  assert.equal(html.match(/<script/g).length, 2);
  assert.deepEqual(JSON.parse(html.match(/id="report">(.+?)<\/script>/s)[1]), data);
});

test('rejects broken, ungrounded and cross-version diagrams', () => {
  validate(report);
  for (const edit of [
    (v) => (v.nodes[0].refs = []),
    (v) => v.nodes[0].detail.pop(),
    (v) => (v.nodes[1].at = [0, 0]),
    (v) => (v.nodes[1].id = 'a'),
    (v) => (v.edges[0].change = 'removed'),
    (v) => (v.edges[0].to = 'c'),
    (v) => (v.steps[0].node = 'c'),
  ]) {
    const data = structuredClone(report);
    edit(data.views[0]);
    assert.throws(() => validate(data));
  }
});

test('checks optional bilingual annotations and measured diff counts', () => {
  const data = structuredClone(report);
  data.diff = { files: 1, insertions: 0, deletions: 3 };
  data.views[0].nodes[0].note = pair;
  data.views[0].edges[0].label = ['On error', 'Si falla'];
  validate(data);
  assert.throws(() => validate({ ...data, diff: { ...data.diff, files: -1 } }));
  data.views[0].edges[0].label = ['On error'];
  assert.throws(() => validate(data));
  delete data.views[0].edges[0].label;
  data.views[0].nodes[0].note = ['Only English'];
  assert.throws(() => validate(data));
});

test('accepts supported roles and requires both translations of a visible fact', () => {
  const data = structuredClone(report);
  const item = data.views[0].nodes[0];
  item.role = 'decision';
  item.fact = ['Exit code 0', 'Código de salida 0'];
  validate(data);
  item.role = 'unknown';
  assert.throws(() => validate(data));
  item.role = 'check';
  item.fact.pop();
  assert.throws(() => validate(data));
});

test('validates bilingual mobile summaries and preserves plain text', async () => {
  const item = { status: ['4/5', '4/5'], title: pair, detail: ['</script>', '<code>'], refs: ['src/a.ts:1'] };
  const html = await render({ ...report, items: [item] });
  assert.equal(html.match(/<script/g).length, 2);
  assert.throws(() => validate({ ...report, items: [{ ...item, status: ['4/5'] }] }));
  assert.throws(() => validate({ ...report, items: [{ ...item, refs: [null] }] }));
});
