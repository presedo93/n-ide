import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:http';
import { once } from 'node:events';

test('only the owner can read a single named HTML snapshot', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'reports-'));
  const previous = { ...process.env };
  process.env.HOME = dir;
  process.env.XDG_CONFIG_HOME = join(dir, '.config');
  delete process.env.IDE_PRIVATE;
  t.after(() => {
    for (const key of ['HOME', 'XDG_CONFIG_HOME', 'IDE_PRIVATE']) {
      if (key in previous) process.env[key] = previous[key];
      else delete process.env[key];
    }
  });
  const { reports } = await import('./reports.mjs');
  const { root } = await import('./report-policy.mjs');
  assert.equal(root, join(dir, '.local/share/n-ide/reports'));
  await mkdir(root, { recursive: true });
  await writeFile(join(root, 'mobile-enabled'), 'personal');
  const server = reports(dir, 'host.ts.net', 'owner').listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true });
  });
  await once(server, 'listening');
  const file = 'a'.repeat(32) + '.html';
  const alias = 'b'.repeat(32) + '.html';
  await writeFile(join(dir, file), 'sample');
  await symlink(file, join(dir, alias));
  const read = (path, login = 'owner', method = 'GET', host = 'host.ts.net') =>
    new Promise((resolve, reject) => {
      request(
        {
          hostname: '127.0.0.1',
          port: server.address().port,
          path,
          method,
          headers: { host, 'tailscale-user-login': login },
        },
        (res) => {
          res.resume();
          resolve(res.statusCode);
        },
      )
        .on('error', reject)
        .end();
    });
  assert.equal(await read('/' + file), 200);
  assert.equal(await read('/' + file, 'owner', 'HEAD'), 200);
  for (const path of [
    '/',
    '/' + alias,
    '/../' + file,
    '/' + file + '?query',
    '/owner.json',
    '/' + file + '.json',
  ])
    assert.equal(await read(path), 404);
  assert.equal(await read('/' + file, 'other'), 404);
  assert.equal(await read('/' + file, ''), 404);
  assert.equal(await read('/' + file, 'owner', 'POST'), 404);
  assert.equal(await read('/' + file, 'owner', 'GET', 'wrong'), 404);
  await mkdir(join(root, 'work-profile'));
  assert.equal(await read('/' + file), 404);
  assert.equal(server.listening, false);
});
