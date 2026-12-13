import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, realpath, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { location, validate } from './validate.mjs';

export function parsePatch(patch) {
  const files = [];
  let file,
    base,
    head,
    oldLeft = 0,
    newLeft = 0;
  for (const line of patch.split('\n')) {
    if (oldLeft || newLeft) {
      if (line.startsWith('\\ No newline')) continue;
      const op = line[0];
      assert([' ', '+', '-'].includes(op), 'Malformed hunk');
      const row = { op, text: line.slice(1) };
      if (op !== '+') {
        row.base = base++;
        oldLeft--;
      }
      if (op !== '-') {
        row.head = head++;
        newLeft--;
      }
      assert(oldLeft >= 0 && newLeft >= 0, 'Invalid hunk length');
      if (op === '+') file.add++;
      if (op === '-') file.del++;
      file.lines.push(row);
    } else if (line.startsWith('diff --git ')) {
      const match = /^diff --git a\/(.+) b\/\1$/.exec(line);
      assert(match, 'Use an unquoted Git patch with --no-renames');
      file = { path: match[1], add: 0, del: 0, lines: [] };
      files.push(file);
    } else if (line.startsWith('@@')) {
      const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
      assert(file && m, 'Invalid hunk header');
      base = +m[1];
      oldLeft = +(m[2] ?? 1);
      head = +m[3];
      newLeft = +(m[4] ?? 1);
    } else if (/^Binary files |^GIT binary patch/.test(line)) file.binary = true;
    else
      assert(
        !line ||
          /^(index |--- |\+\+\+ |new file mode |deleted file mode |old mode |new mode |\\ No newline)/.test(
            line,
          ),
        'Unsupported patch metadata',
      );
  }
  assert(!oldLeft && !newLeft, 'Truncated patch');
  return files;
}

export function capture(data, patch) {
  validate(data);
  const files = parsePatch(patch);
  const index = new Map(files.map((f) => [f.path, f]));
  const snippets = {};
  function visit(item, code = false) {
    for (const ref of item.refs ?? (item.ref ? [item.ref] : [])) {
      const m = location.exec(ref);
      if (!m) continue;
      const [, side, path, start, end = start] = m;
      const file = index.get(path);
      assert(file, 'Missing patch file ' + path);
      const lines = file.lines.filter((l) => l[side] >= +start && l[side] <= +end);
      assert(lines.length === end - start + 1, 'Missing patch lines for ' + ref);
      file.covered = true;
      if (code || item.excerpt === true) snippets[ref] = lines;
    }
  }
  for (const item of data.items ?? []) visit(item);
  for (const s of data.sections ?? []) {
    visit(s, s.type === 'code');
    for (const n of [...(s.nodes ?? []), ...(s.edges ?? [])]) visit(n);
  }
  const result = { ...data, files: files.map(({ lines, ...file }) => file), snippets };
  validate(result);
  return result;
}

export function compare(data, old, patch) {
  validate(old);
  const files = parsePatch(patch).map(({ lines, ...file }) => file);
  for (const section of data.sections ?? []) {
    const prior = old.sections?.find((s) => s.id && s.id === section.id);
    if (!prior) continue;
    for (const node of section.nodes ?? []) {
      const previous = prior.nodes?.find((n) => n.id === node.id);
      if (!previous) node.since = 'added';
      else {
        const content = ({ label, note, fact, detail, role, change }) =>
          JSON.stringify([label, note, fact, detail, role, change]);
        if (content(node) !== content(previous)) node.since = 'modified';
      }
    }
    for (const scenario of section.scenarios ?? []) {
      if (scenario.id && !prior.scenarios?.some((c) => c.id === scenario.id)) scenario.since = 'added';
    }
  }
  for (const item of data.items ?? []) {
    if (item.id && !old.items?.some((i) => i.id === item.id)) item.since = 'added';
  }
  return { head: old.head, files };
}

const git = (...args) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
  });
const sha = (id) => {
  assert(/^[0-9a-f]{7,64}$/.test(id), 'Expected a pinned commit');
  return git('rev-parse', '--verify', id + '^{commit}').trim();
};
if (
  process.argv[1] &&
  process.argv[1] !== '-' &&
  import.meta.url === pathToFileURL(await realpath(process.argv[1])).href
) {
  const [input, source, base, head, previous] = process.argv.slice(2);
  assert(input?.endsWith('.json'), 'Expected a report.json path');
  const data = JSON.parse(await readFile(input, 'utf8'));
  let patch;
  if (source === '--git') {
    data.base = sha(base);
    data.head = sha(head);
    const diff = (from) =>
      git(
        'diff',
        '--no-ext-diff',
        '--no-textconv',
        '--no-color',
        '--no-renames',
        '--src-prefix=a/',
        '--dst-prefix=b/',
        '-U3',
        from,
        data.head,
        '--',
      );
    patch = diff(data.base);
    if (previous) {
      const old = JSON.parse(await readFile(previous, 'utf8'));
      assert(old.base === data.base && old.head === sha(old.head), 'Incompatible previous snapshot');
      git('merge-base', '--is-ancestor', old.head, data.head);
      data.previous = compare(data, old, diff(old.head));
    }
  } else {
    assert(source === '--patch' && base && !head, 'Expected --git BASE HEAD [previous.json] or --patch FILE');
    patch = await readFile(base, 'utf8');
  }
  const output = input.slice(0, -5) + '.snapshot.json';
  await writeFile(output, JSON.stringify(capture(data, patch)), { flag: 'wx', mode: 0o600 });
  console.log(output);
}
