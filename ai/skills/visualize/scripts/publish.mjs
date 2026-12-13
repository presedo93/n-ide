import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { render } from './render.mjs';

import { mobileEnabled, root } from './report-policy.mjs';
const input = process.argv[2];
if (!input?.endsWith('.json')) throw Error('Expected a reviewed report.json path');
const html = await render(JSON.parse(await readFile(input, 'utf8')));
if (html !== (await readFile(input.slice(0, -5) + '.html', 'utf8')))
  throw Error('Reviewed HTML does not match the report');
if (!mobileEnabled()) {
  console.log(pathToFileURL(input.slice(0, -5) + '.html').href);
  process.exit(0);
}

const tailscale = '/Applications/Tailscale.app/Contents/MacOS/Tailscale';
const state = JSON.parse(execFileSync(tailscale, ['serve', 'status', '--json']));
const { host } = JSON.parse(await readFile(join(root, 'owner.json'), 'utf8'));
if (
  !/^[a-z0-9.-]+\.ts\.net$/.test(host) ||
  state.Web?.[host + ':443']?.Handlers?.['/r']?.Proxy !== 'http://127.0.0.1:49371' ||
  state.AllowFunnel?.[host + ':443']
)
  throw Error('Private Tailscale Serve route unavailable');

const file = randomBytes(16).toString('hex') + '.html';
await writeFile(join(root, 'html', file), html, { mode: 0o600, flag: 'wx' });
const url = 'https://' + host + '/r/' + file;
const response = execFileSync('curl', ['-q', '--noproxy', '*', '--max-time', '20', '-fsS', url], {
  maxBuffer: Buffer.byteLength(html) + 1024,
});
if (!response.equals(Buffer.from(html))) throw Error('Private report verification failed');
console.log(url);
