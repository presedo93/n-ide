import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, writeFile, access } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { mobileEnabled, root } from './report-policy.mjs';

if (!mobileEnabled()) {
  console.error('Mobile reports disabled. Installation skipped.');
  process.exit(1);
}

const ts = '/Applications/Tailscale.app/Contents/MacOS/Tailscale';
const state = JSON.parse(execFileSync(ts, ['status', '--json']));
const host = state.Self.DNSName.replace(/\.$/, '');
const login = state.User[state.Self.UserID]?.LoginName;
if (state.BackendState !== 'Running' || !login || !host.endsWith('.ts.net'))
  throw Error('Personal Tailscale login required');
const label = 'dev.n-ide.reports';
const plist = join(homedir(), 'Library/LaunchAgents', label + '.plist');
const script = join(root, 'reports.mjs');
const directory = join(root, 'html');
const node = process.env.REPORT_NODE || process.execPath;
await access(node);
await mkdir(directory, { recursive: true, mode: 0o700 });
await mkdir(join(homedir(), 'Library/LaunchAgents'), { recursive: true });
await writeFile(join(root, 'owner.json'), JSON.stringify({ host }), { mode: 0o600, flag: 'wx' });
await copyFile(new URL('./report-policy.mjs', import.meta.url), join(root, 'report-policy.mjs'));
await copyFile(new URL('./reports.mjs', import.meta.url), script);
const job = {
  Label: label,
  ProgramArguments: [node, script, 'serve', directory, host, login],
  RunAtLoad: true,
  KeepAlive: { SuccessfulExit: false },
};
const xml = execFileSync('/usr/bin/plutil', ['-convert', 'xml1', '-o', '-', '--', '-'], {
  input: JSON.stringify(job),
});
await writeFile(plist, xml, { mode: 0o600, flag: 'wx' });
execFileSync('/bin/launchctl', ['bootstrap', 'gui/' + process.getuid(), plist]);
