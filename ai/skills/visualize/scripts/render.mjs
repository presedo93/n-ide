import { readFile, realpath, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validate } from './validate.mjs';

const asset = async (name) =>
  (await readFile(new URL('../assets/' + name, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');

export async function render(data) {
  validate(data);
  const [template, script, style] = await Promise.all(['template.html', 'viewer.js', 'style.css'].map(asset));
  const hash = createHash('sha256').update(script).digest('base64');
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  const parts = { hash, json, script, style };
  return template.replace(/@@(hash|json|script|style)@@/g, (_, key) => parts[key]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(await realpath(process.argv[1])).href) {
  const input = process.argv[2];
  if (!input?.endsWith('.json')) throw Error('Expected a report.json path');
  const html = await render(JSON.parse(await readFile(input, 'utf8')));
  const output = resolve(input.slice(0, -5) + '.html');
  await writeFile(output, html, { flag: 'wx', mode: 0o600 });
  console.log(output);
}
