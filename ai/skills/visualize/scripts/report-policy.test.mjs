import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

test('local delivery never calls external programs or starts a listener without personal opt-in', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'report-policy-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  const root = join(home, '.local/share/n-ide/reports');
  const guard = join(home, 'guard.cjs');
  await writeFile(
    guard,
    `
    require('node:child_process').execFileSync = () => { throw Error('Unexpected external program'); };
    require('node:net').Server.prototype.listen = () => { throw Error('Unexpected listener'); };
    require('node:module').syncBuiltinESMExports();
  `,
  );
  const run = (env, script, ...args) =>
    spawnSync(
      process.execPath,
      ['--require', guard, fileURLToPath(new URL(script, import.meta.url)), ...args],
      { env: { HOME: home, ...env }, encoding: 'utf8', timeout: 5000 },
    );
  const input = join(home, 'offline.json');
  const pair = ['Plan', 'Plan'];
  await writeFile(
    input,
    JSON.stringify({
      revision: 'test',
      title: pair,
      summary: pair,
      views: [
        {
          title: pair,
          nodes: [
            { id: 'a', at: [0, 0], kind: 'proposed', change: 'added', label: 'A', detail: pair, refs: [] },
          ],
          edges: [],
          steps: [{ node: 'a', text: pair }],
        },
      ],
    }),
  );
  const rendered = run({ IDE_PRIVATE: '' }, 'render.mjs', input);
  assert.equal(rendered.status, 0, rendered.stderr);
  function blocked(env = {}) {
    const publish = run(env, 'publish.mjs', input);
    assert.equal(publish.status, 0, publish.stderr);
    assert.equal(publish.stdout.trim(), pathToFileURL(join(home, 'offline.html')).href);
    const install = run(env, 'install-reports.mjs');
    assert.equal(install.status, 1);
    assert.match(install.stderr, /Installation skipped/);
    const server = run(env, 'reports.mjs', 'serve', home, 'example', 'user');
    assert.equal(server.status, 0, server.stderr);
  }
  blocked();
  await mkdir(root, { recursive: true });
  const flag = join(root, 'mobile-enabled');
  await writeFile(flag, 'false');
  blocked();
  await writeFile(flag, 'personal\n');
  blocked({ IDE_PRIVATE: '' });
  blocked({ IDE_PRIVATE: join(home, 'missing') });
  blocked({ IDE_PRIVATE: home });
  const xdg = join(home, 'xdg');
  await mkdir(join(xdg, 'fish'), { recursive: true });
  await writeFile(join(xdg, 'fish/fish_variables'), 'SETUVAR --export IDE_PRIVATE:\n');
  blocked({ XDG_CONFIG_HOME: xdg });
  await mkdir(join(root, 'work-profile'));
  blocked();
});
