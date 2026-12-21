import { readFile, realpath, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from './check.mjs';
import { validate } from './validate.mjs';

const asset = async (name) =>
  (await readFile(new URL('../assets/' + name, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');

export async function render(data) {
  validate(data);
  for (const s of data.sections ?? [])
    if (s.type === 'code') {
      for (const ref of s.refs ?? [s.ref])
        if (!data.snippets?.[ref]) throw Error('Capture code before rendering: ' + ref);
    }
  const [template, source, viewer, graph, audit, base, canvas, tour, dagre, license] = await Promise.all(
    [
      'template.html',
      'source.js',
      'viewer.js',
      'graph.js',
      'audit.js',
      'style.css',
      'canvas.css',
      'tour.css',
      '../vendor/dagre.min.js',
      '../vendor/dagre.min.js.LEGAL.txt',
    ].map(asset),
  );
  const style = [base, canvas, tour].join('\n');
  const bundle = [license, dagre.split('//# sourceMappingURL=')[0], source, graph, viewer, audit].join('\n');
  const script = template.match(/<script>([\s\S]*?)<\/script>/)[1].replace('@@script@@', () => bundle);
  const hash = createHash('sha256').update(script).digest('base64');
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  const parts = { hash, json, script: bundle, style };
  return template.replace(/@@(hash|json|script|style)@@/g, (_, key) => parts[key]);
}

if (
  process.argv[1] &&
  process.argv[1] !== '-' &&
  import.meta.url === pathToFileURL(await realpath(process.argv[1])).href
) {
  const input = process.argv[2];
  if (!input?.endsWith('.json')) throw Error('Expected a report.json path');
  const html = await render(JSON.parse(await readFile(input, 'utf8')));
  const output = resolve(input.slice(0, -5) + '.html');
  await writeFile(output, html, { flag: 'wx', mode: 0o600 });
  if (process.argv.includes('--check')) await check(output);
  console.log(output);
}
