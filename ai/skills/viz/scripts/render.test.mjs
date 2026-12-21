import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { capture, parsePatch } from './capture.mjs';
import { render } from './render.mjs';
import { validate } from './validate.mjs';

const section = {
  type: 'flow',
  title: 'Access',
  ref: 'head auth.ts:2',
  nodes: [
    { id: 'request', label: 'Request' },
    { id: 'check', role: 'decision', label: 'Valid?', change: 'added' },
  ],
  edges: [['request', 'check']],
  scenarios: [{ title: 'Valid token', path: ['request', 'check'] }],
};
const report = { title: 'Review', summary: 'Check access', revision: 'base..head', sections: [section] };

test('offline HTML embeds escaped data and hashes the complete script', async () => {
  const data = { ...report, summary: '</script><img src=x> $& @@script@@' };
  const html = await render(data);
  assert.equal(html.match(/<script/g).length, 2);
  assert.deepEqual(JSON.parse(html.match(/id="report">(.+?)<\/script>/s)[1]), data);
  const script = html.match(/<script>(.*)<\/script>/s)[1];
  assert(html.includes('sha256-' + createHash('sha256').update(script).digest('base64')));
  assert.equal(html, await render(data));
  assert(!html.includes('sourceMappingURL='));
});
test('rejects ungrounded, inconsistent and disconnected graphs', () => {
  validate(report);
  for (const edit of [
    (s) => delete s.ref,
    (s) => (s.nodes[1].id = 'request'),
    (s) => (s.nodes[1].role = 'invalid'),
    (s) => (s.edges[0][1] = 'unknown'),
    (s) => (s.edges[0] = { from: 'request', to: 'check', change: 'removed' }),
    (s) => (s.scenarios[0].version = 'before'),
    (s) => s.scenarios[0].path.reverse(),
    (s) => (s.ref = 'head ../secrets:4'),
    (s) => (s.ref = 'head app.ts:3-1'),
    (s) => (s.nodes[1].label = { es: 'Uno' }),
  ]) {
    const copy = structuredClone(report);
    edit(copy.sections[0]);
    assert.throws(() => validate(copy));
  }
});
test('supports bilingual labels, standalone findings and unknown evidence', () => {
  validate({ ...report, lang: 'both', title: { es: 'Prueba', en: 'Test' } });
  validate({
    ...report,
    mode: 'prove',
    sections: [],
    items: [{ title: 'Run', detail: 'Missing environment', status: 'Blocked', kind: 'unknown' }],
  });
  assert.throws(() => validate({ ...report, repo: 'javascript:alert(1)' }));
  assert.throws(() => validate({ ...report, files: [{ path: 'a', add: -1, del: 1 }] }));
});
const patch = `diff --git a/auth.ts b/auth.ts
--- a/auth.ts
+++ b/auth.ts
@@ -1,2 +1,2 @@
 context
-old()
+newCall()
diff --git a/logo file b/logo file
Binary files a/logo file and b/logo file differ
`;
test('counts every file while retaining only selected base/head lines', () => {
  const data = capture(
    {
      ...report,
      sections: [section, { type: 'code', title: 'Patch', refs: ['base auth.ts:2', 'head auth.ts:2'] }],
    },
    patch,
  );
  assert.deepEqual(data.files, [
    { path: 'auth.ts', add: 1, del: 1, covered: true },
    { path: 'logo file', add: 0, del: 0, binary: true },
  ]);
  assert.equal(data.snippets['base auth.ts:2'][0].text, 'old()');
  assert.equal(data.snippets['head auth.ts:2'][0].text, 'newCall()');
  assert(!JSON.stringify(data.snippets).includes('context'));
  assert.deepEqual(capture(report, patch).snippets, {});
});
test('rejects truncated or unsupported patches and references outside hunks', () => {
  for (const bad of [
    patch.split('+newCall')[0],
    patch.replace('b/auth.ts', 'b/moved.ts'),
    patch.replace('@@ -1,2 +1,2', '@@ -1,2 +3,2'),
    patch + patch,
  ])
    assert.throws(() => capture(report, bad));
  assert.deepEqual(parsePatch(''), []);
});
test('blocks obvious credentials, home paths and incomplete code snapshots', async () => {
  for (const summary of [
    '/Users/example/work/project',
    'ghp_' + 'a'.repeat(36),
    'https://user:password@example.org',
  ]) {
    await assert.rejects(render({ ...report, summary }), /private paths/);
  }
  const code = { ...report, sections: [{ title: 'Diff', type: 'code', ref: 'head auth.ts:2' }] };
  await assert.rejects(render(code), /Capture code/);
  const data = capture(code, patch);
  assert.match(await render(data), /newCall/);
  data.snippets['head auth.ts:2'][0].head = 5;
  assert.throws(() => validate(data));
});
test('compares stable IDs without treating omitted findings as resolved', async () => {
  const { compare } = await import('./capture.mjs');
  const old = structuredClone(report);
  old.head = 'a'.repeat(40);
  old.sections[0].id = 'access';
  const current = structuredClone(old);
  current.sections[0].nodes[0].label = 'Changed';
  current.sections[0].nodes.push({ id: 'extra', label: 'New step' });
  current.items = [
    { id: 'review', status: 'Open', title: 'New finding', detail: 'Needs review', kind: 'unknown' },
  ];
  current.previous = compare(current, old, patch);
  validate(current);
  assert.deepEqual(
    current.sections[0].nodes.map((n) => n.since),
    ['modified', undefined, 'added'],
  );
  assert.equal(current.items[0].since, 'added');
  assert.equal(current.previous.files.length, 2);
});

test('checks mobile and desktop layouts for grouped cycles, long labels and workflow results', async (t) => {
  const { mkdtemp, writeFile, rm } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const { check } = await import('./check.mjs');
  const dir = await mkdtemp(join(tmpdir(), 'visualize-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const nodes = Array.from({ length: 12 }, (_, i) => ({
    id: 'n' + i,
    group: 'Layer ' + (i % 3),
    label: 'Service ' + i,
    note: 'AnUnbrokenTechnicalIdentifierThatWrapsAcrossLines',
    role: i % 2 ? 'action' : 'data',
  }));
  const edges = nodes.map((n, i) => [n.id, 'n' + ((i + 1) % nodes.length), 'Retry']);
  const fixture = {
    ...report,
    lang: 'both',
    items: [{ title: 'Run', status: 'Blocked', detail: 'No credentials', kind: 'unknown' }],
    sections: [
      { ...section, id: 'access' },
      { type: 'architecture', title: 'Cycle', ref: 'fixture', nodes, edges },
      {
        type: 'table',
        title: 'Behavior',
        kind: 'proposed',
        columns: ['Input', 'After'],
        rows: [['Retry', 'Success']],
      },
      { type: 'tree', title: 'Sources', ref: 'fixture', paths: ['src/main.ts', 'src/check.ts'] },
    ],
  };
  const path = join(dir, 'report.html');
  const page = await render(fixture);
  assert.match(page, /name="viewport" content="width=device-width/);
  await writeFile(path, page);
  await check(path);
  for (const mode of ['prove', 'draft', 'code-review']) {
    const html = await render({
      ...report,
      mode,
      sections: [],
      items: [{ title: 'Run', status: 'Blocked', detail: 'No credentials', kind: 'unknown' }],
    });
    assert(html.includes('"mode":"' + mode + '"'));
  }
});

test('can import the renderer and capture API from standard input', async () => {
  const { execFileSync } = await import('node:child_process');
  const input = ['render', 'capture']
    .map((name) => 'import ' + JSON.stringify(new URL('./' + name + '.mjs', import.meta.url).href))
    .join(';');
  assert.equal(execFileSync(process.execPath, ['--input-type=module', '-'], { input, encoding: 'utf8' }), '');
});

test('subgraphs form a navigable tree of graph sections', () => {
  const level = (id, child) => ({
    id,
    title: id,
    type: 'architecture',
    ref: 'src/app:1',
    nodes: [{ id: 'step', label: 'Step', child }],
  });
  const check = (...sections) => validate({ ...report, sections });
  check(level('api', 'login'), level('login', 'session'), level('session'));
  assert.throws(() => check({ ...level('bad', 'bad'), type: 'tree', paths: ['src'] }), /Only graphs/);
  assert.throws(() => check(level('api', 'missing')), /Missing subgraph/);
  assert.throws(() => check(level('api', 'login'), level('login', 'api')), /Cyclic/);
  assert.throws(() => check(level('api', 'login'), level('app', 'login'), level('login')), /one parent/);
});
