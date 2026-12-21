import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { validate } from './validate.mjs';

const script = await readFile(new URL('../assets/source.js', import.meta.url), 'utf8');
const sourceURL = runInNewContext(script + '\nsourceURL', { URL });
const head = 'a'.repeat(40);
const base = 'b'.repeat(40);
const report = {
  title: 'Overview',
  revision: head,
  head,
  summary: 'Entry point',
  sections: [{ title: 'Files', type: 'tree', paths: ['src/main.ts'], ref: 'src/main.ts:4' }],
};

test('links exact ranges on both hosted and private instances', () => {
  for (const [repo, provider, route, range] of [
    ['https://github.com/org/gitlab-tools', undefined, '/blob/', '2-L5'],
    ['https://gitlab.com/group/sub/project', undefined, '/-/blob/', '2-5'],
    ['https://code.example.org:8443/group/sub/project', 'gitlab', '/-/blob/', '2-5'],
    ['https://git.example.org/org/project', 'github', '/blob/', '2-L5'],
  ]) {
    const data = { ...report, repo, provider };
    validate(data);
    assert.equal(sourceURL(data, 'src/main.ts:4'), repo + route + head + '/src/main.ts#L4');
    assert.equal(sourceURL(data, 'base src/main.ts:1'), undefined);
    data.base = base;
    assert.equal(sourceURL(data, 'src/main.ts:4'), undefined);
    assert.equal(sourceURL(data, 'head main.ts:2'), repo + route + head + '/main.ts#L2');
    assert.equal(sourceURL(data, 'base src/a #.ts:2-5'), repo + route + base + '/src/a%20%23.ts#L' + range);
  }
});

test('rejects credentials, ambiguous providers and unstable links', () => {
  const repo = 'https://github.com/org/project';
  for (const fields of [
    { repo, provider: 'gitlab' },
    { repo, head: 'main' },
    { repo: 'https://code.example.org/group/project' },
    { repo: 'https://github.com/../project' },
    { repo: 'https://token@github.com/org/project' },
    { repo: repo + '?token=secret' },
    { summary: 'glpat-' + 'x'.repeat(20) },
  ])
    assert.throws(() => validate({ ...report, ...fields }));
  assert.equal(sourceURL(report, 'head main.ts:1'), undefined);
  assert.equal(sourceURL({ repo }, 'head main.ts:1'), undefined);
});
