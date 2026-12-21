import test from 'node:test';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from './render.mjs';
import { check } from './check.mjs';

const flow = {
  id: 'auth',
  title: 'Authorization',
  type: 'flow',
  ref: 'head auth.ts:2',
  nodes: [
    { id: 'start', label: 'Login', child: 'detail' },
    { id: 'legacy', change: 'removed', label: 'Session' },
    { id: 'token', change: 'added', label: 'Token' },
  ],
  edges: [
    ['start', 'legacy'],
    ['start', 'token'],
  ],
  scenarios: [
    { title: 'Current', path: ['start', 'token'], steps: ['Request', 'Validate'] },
    { title: 'Original', version: 'before', path: ['start', 'legacy'] },
  ],
};

function exercise() {
  const panel = document.querySelector('.walkthrough');
  const [previous, play, next, exit] = panel.querySelectorAll('button');
  const picker = panel.querySelector('select');
  const expect = (condition, message) => {
    if (!condition) throw Error(message);
  };
  const caption = () => panel.querySelector('.caption').textContent;
  play.click();
  expect(caption().includes('Request') && play.ariaLabel === 'Pause', 'start');
  document.querySelector('.viewport').dispatchEvent(new Event('wheel', { bubbles: true }));
  expect(play.ariaLabel === 'Play', 'pause');
  next.click();
  expect(caption().includes('Validate') && document.querySelector('.node.selected.added'), 'next');
  previous.click();
  expect(caption().includes('Request'), 'previous');
  picker.selectedIndex = 2;
  picker.onchange();
  next.click();
  expect(caption().includes('Session'), 'previous version');
  exit.click();
  expect(!caption() && document.querySelector('.node.removed'), 'reset');
  const compare = document.querySelector('.bar button');
  compare.click();
  expect(document.querySelectorAll('.dual .viewport').length === 2 && panel.hidden, 'compare');
  compare.click();
  expect(!panel.hidden && !document.querySelector('.dual'), 'restore');
  const camera = document.querySelector('.camera');
  const percent = camera.children[1];
  const initial = percent.textContent;
  camera.children[2].click();
  expect(parseInt(percent.textContent) > parseInt(initial), 'zoom');
  camera.children[3].click();
  expect(percent.textContent === initial, 'fit');
  document.querySelector('.connector').dispatchEvent(new MouseEvent('click'));
  expect(document.querySelector('article h2').textContent.includes('Login'), 'inspect edge');
  document.querySelector('#close').click();
  document.querySelector('.node').click();
  document.querySelector('.drill').click();
  expect(document.activeElement.querySelector('h2').textContent === 'Login details', 'enter child');
  document.querySelector('.breadcrumbs button').click();
  expect(document.activeElement.querySelector('h2').textContent === 'Authorization', 'return to parent');
}

test('walkthrough selects versions, pauses on exploration and restores unified changes', async () => {
  const html = await render({
    title: 'Review',
    lang: 'en',
    revision: 'v1..v2',
    summary: 'Login',
    sections: [
      flow,
      {
        id: 'detail',
        title: 'Login details',
        type: 'flow',
        ref: 'head auth.ts:1',
        nodes: [{ id: 'credentials', label: 'Credentials' }],
      },
    ],
  });
  const script = `
    if (document.body.dataset.check === 'ok') {
      document.body.dataset.check = 'walkthrough failed';
      try {
        (${exercise})();
        document.body.dataset.check = 'ok';
      } catch (error) {
        document.body.dataset.check = error.message;
      }
    }
  `;
  const hash = createHash('sha256').update(script).digest('base64');
  const fixture = html
    .replace('script-src ', "script-src 'sha256-" + hash + "' ")
    .replace('</body>', '<script>' + script + '</script></body>');
  const dir = await mkdtemp(join(tmpdir(), 'viz-tour-'));
  try {
    const path = join(dir, 'report.html');
    await writeFile(path, fixture);
    await check(path);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
