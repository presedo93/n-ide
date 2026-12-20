import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export async function check(path) {
  const chrome = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find(existsSync);
  if (!chrome) {
    console.error('Browser checks skipped. Inspect the report manually.');
    return;
  }
  const profile = await mkdtemp(join(tmpdir(), 'visualize-'));
  try {
    for (const width of [320, 390, 1340]) {
      const { stdout } = await promisify(execFile)(
        chrome,
        [
          '--headless',
          '--disable-background-networking',
          '--disable-extensions',
          '--no-first-run',
          '--user-data-dir=' + profile,
          '--window-size=' + width + ',900',
          '--dump-dom',
          pathToFileURL(path).href + '?check=' + width,
        ],
        { timeout: 20000, maxBuffer: 64 * 1024 * 1024 },
      );
      const result = stdout.match(/<body data-check="([^"]+)"/)?.[1];
      if (result !== 'ok')
        throw Error('Layout check at ' + width + 'px: ' + (result ?? 'viewer failed to load'));
    }
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  }
}
