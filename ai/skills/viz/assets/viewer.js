'use strict';
const $ = (selector) => document.querySelector(selector);
const report = JSON.parse($('#report').textContent);
const mobile = matchMedia('(max-width:850px)');
let english = report.lang === 'en';
const t = (es, en) => (english ? en : es);
const tr = (value) => (typeof value === 'string' ? value : value?.[t('es', 'en')]);
const refs = (item) => item.refs ?? (item.ref ? [item.ref] : []);
const kinds = () => ({
  inferred: t('Deducido', 'Inferred'),
  proposed: t('Propuesta', 'Proposed'),
  unknown: t('Sin confirmar', 'Unknown'),
});
const roles = {
  input: ['blue', '↳', 'Entrada', 'Input'],
  action: ['violet', '▸', 'Acción', 'Action'],
  decision: ['gold', '◆', 'Decisión', 'Decision'],
  check: ['gold', '✓', 'Validación', 'Check'],
  data: ['cyan', '▤', 'Datos', 'Data'],
  output: ['green', '●', 'Resultado', 'Output'],
  error: ['red', '×', 'Error', 'Error'],
  external: ['blue', '↗', 'Externo', 'External'],
  event: ['cyan', '◉', 'Evento', 'Event'],
};
const tone = (n) => 'var(--' + roles[n.role ?? 'action'][0] + ')';
const marks = { added: '+', removed: '−', modified: '~', renamed: '→', indirect: '↗' };
const main = $('main'),
  nav = $('nav'),
  inspector = $('#inspector'),
  search = $('#search');
const entries = [];
const sections = report.sections ?? [];
const parents = new Map();
for (const s of sections) for (const node of s.nodes ?? []) if (node.child) parents.set(node.child, s);

function pauseTours() {
  document.dispatchEvent(new Event('pause-tours'));
}

async function navigate(section) {
  pauseTours();
  inspector.close();
  if (document.fullscreenElement) await document.exitFullscreen();
  const target = document.getElementById('graph-' + sections.indexOf(section));
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

function breadcrumbs(el, s) {
  const trail = [];
  for (let parent = parents.get(s.id); parent; parent = parents.get(parent.id)) trail.unshift(parent);
  if (!trail.length) return;
  const path = add(el, 'div', null, 'breadcrumbs');
  for (const parent of trail) {
    button(path, tr(parent.title), () => navigate(parent));
    add(path, 'span', '›');
  }
  el.prepend(path);
}
function add(parent, tag, value, cls) {
  const el = document.createElement(tag);
  if (value != null) el.textContent = value;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, title, fn, cls) {
  const el = add(parent, 'button', title, cls);
  el.onclick = fn;
  return el;
}
function select(parent, labels, fn) {
  const el = add(parent, 'select');
  for (const label of labels) add(el, 'option', label);
  el.onchange = () => fn(el.selectedIndex);
  return el;
}
function index(title, el, action) {
  entries.push({
    title,
    run: () => {
      for (let p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
      el.scrollIntoView({ block: 'center' });
      action?.();
    },
  });
}
function section(title, s) {
  const el = add(main, 'section');
  el.id = s ? 'graph-' + sections.indexOf(s) : 's' + main.children.length;
  el.tabIndex = -1;
  add(el, 'h2', title);
  const a = add(nav, 'a', title);
  a.href = '#' + el.id;
  a.onclick = pauseTours;
  index(title, el);
  return el;
}
function excerpt(parent, ref) {
  const lines = report.snippets?.[ref];
  if (!Array.isArray(lines)) return;
  const pre = add(parent, 'pre');
  for (const l of lines) {
    const row = add(pre, 'span', null, l.op === '+' ? 'plus' : l.op === '-' ? 'minus' : '');
    add(
      row,
      'small',
      String(l.base ?? '').padStart(4) + ' ' + String(l.head ?? '').padStart(4) + ' ' + l.op + ' ',
    );
    for (const part of l.text
      .split(
        /(\b(?:const|let|var|function|return|if|else|class|async|await|fn|pub|export|import|def|from|true|false|null)\b)/g,
      )
      .entries()) {
      if (part[0] % 2) add(row, 'b', part[1]);
      else row.append(part[1]);
    }
  }
  if (parent.closest('main')) index(ref + ' ' + lines.map((l) => l.text).join(' '), pre);
}
function sources(parent, item, showCode = false) {
  for (const ref of refs(item)) {
    const href = sourceURL(report, ref);
    const code = add(parent, 'code');
    if (href) {
      const link = add(code, 'a', ref);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noreferrer';
    } else code.textContent = ref;
    if (showCode) excerpt(parent, ref);
  }
}
function inspect(item, title, extra) {
  pauseTours();
  const el = $('article');
  el.replaceChildren();
  add(el, 'h2', title);
  add(el, 'small', kinds()[item.kind] ?? t('Verificado', 'Verified'));
  for (const key of ['before', 'note', 'fact', 'detail'])
    if (item[key]) add(el, 'p', (key === 'before' ? t('Antes · ', 'Before · ') : '') + tr(item[key]));
  if (item.child && extra) {
    const child = sections.find((s) => s.id === item.child);
    button(el, t('Explorar', 'Explore') + ' · ' + tr(child.title) + ' ↘', () => navigate(child), 'drill');
  }
  extra?.(el);
  sources(el, item, true);
  inspector.showModal();
  inspector.scrollTop = 0;
}
function tree(parent, files) {
  const max = files.reduce((max, f) => Math.max(max, (f.add ?? 0) + (f.del ?? 0)), 1);
  const folders = new Map([['', parent]]);
  for (const f of files) {
    const parts = f.path.split('/'),
      file = parts.pop();
    let path = '',
      folder = parent;
    for (const name of parts) {
      path += name + '/';
      if (!folders.has(path)) {
        const group = add(folder, 'details');
        add(group, 'summary', name);
        folders.set(path, group);
      }
      folder = folders.get(path);
    }
    const row = add(folder, 'div', null, 'file');
    const target = entries.find(
      (e) => e.title.includes(' ' + f.path + ':') || e.title.startsWith('head ' + f.path + ':'),
    );
    if (target) button(row, file, target.run);
    else add(row, 'code', file);
    if (f.add !== undefined) {
      const meter = add(row, 'meter');
      meter.max = max;
      meter.value = f.add + f.del;
      add(row, 'small', '+' + f.add, 'plus');
      add(row, 'small', '−' + f.del, 'minus');
      if (f.binary || (files === report.files && !f.covered))
        add(row, 'small', f.binary ? t('Binario', 'Binary') : t('Sin cita', 'Uncited'));
    }
    index(f.path, row);
  }
}
function impact(files, title) {
  const el = section(title);
  const total = (key) => files.reduce((sum, f) => sum + f[key], 0);
  add(
    el,
    'p',
    files.length +
      t(' archivos', ' files') +
      '  ·  +' +
      total('add') +
      '  −' +
      total('del') +
      (files === report.files
        ? '  ·  ' + files.filter((f) => f.covered).length + t(' citados', ' cited')
        : ''),
  );
  return () => tree(el, files);
}
function render() {
  pauseTours();
  main.replaceChildren();
  nav.replaceChildren();
  entries.length = 0;
  document.documentElement.lang = t('es', 'en');
  document.title = tr(report.title);
  $('#lang').hidden = report.lang !== 'both';
  $('#lang').textContent = t('EN', 'ES');
  $('#find').ariaLabel = $('input').placeholder = t('Buscar en el informe', 'Search report');
  $('#theme').ariaLabel = t('Cambiar tema', 'Toggle theme');
  $('#close').ariaLabel = t('Cerrar', 'Close');
  add(main, 'code', (report.mode ?? 'visualize') + ' · ' + report.revision);
  add(main, 'h1', document.title);
  add(main, 'p', tr(report.summary));
  if (report.items?.length) {
    const area = section(
      {
        prove: t('Verificaciones', 'Checks'),
        'code-review': t('Hallazgos', 'Findings'),
        draft: t('Decisiones', 'Decisions'),
      }[report.mode] ?? t('Resumen', 'Summary'),
    );
    for (const item of report.items) {
      const el = add(area, 'details');
      const sum = add(el, 'summary');
      add(sum, 'span', tr(item.status) + '  ', 'status');
      sum.append((item.since ? '+ ' : '') + tr(item.title));
      add(el, 'p', tr(item.detail));
      if (kinds()[item.kind]) add(el, 'small', kinds()[item.kind]);
      sources(el, item, true);
      index(tr(item.title) + ' ' + tr(item.detail), el, () => (el.open = true));
    }
  }
  for (const s of sections) {
    const el = section(tr(s.title), s);
    breadcrumbs(el, s);
    if (s.detail) add(el, 'p', tr(s.detail));
    if (kinds()[s.kind]) add(el, 'small', kinds()[s.kind]);
    if (s.type === 'table') {
      const table = add(add(el, 'div', null, 'scroll'), 'table');
      for (const cells of [s.columns, ...s.rows]) {
        const row = add(table, 'tr');
        for (const cell of cells) add(row, cells === s.columns ? 'th' : 'td', tr(cell));
        index(cells.map(tr).join(' · '), row);
      }
    } else if (s.type === 'tree')
      tree(
        el,
        s.paths.map((path) => ({ path })),
      );
    else if (s.type !== 'code') graph(el, s);
    sources(el, s, true);
  }
  const trees = [];
  if (report.files) trees.push(impact(report.files, t('Impacto', 'Impact')));
  if (report.previous)
    trees.push(impact(report.previous.files, t('Desde ', 'Since ') + report.previous.head.slice(0, 8)));
  trees.forEach((run) => run());
  nav.hidden = nav.children.length < 3;
  onscroll = () => {
    const active = [...main.querySelectorAll('section')]
      .filter((s) => s.getBoundingClientRect().top <= 100)
      .pop();
    for (const a of nav.children) a.classList.toggle('active', a.hash === '#' + active?.id);
  };
  onscroll();
}
const input = $('input');
input.oninput = () => {
  const results = $('#search div');
  results.replaceChildren();
  for (const entry of entries
    .filter((e) => e.title.toLowerCase().includes(input.value.toLowerCase()))
    .slice(0, 50))
    button(results, entry.title.slice(0, 180), () => {
      search.close();
      entry.run();
    });
};
$('#find').onclick = () => {
  pauseTours();
  input.value = '';
  input.oninput();
  search.showModal();
  input.focus();
};
$('#close').onclick = () => inspector.close();
$('#lang').onclick = () => {
  english = !english;
  render();
};
$('#theme').onclick = () => document.documentElement.classList.toggle('day');
for (const dialog of [inspector, search])
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
let touch;
inspector.ontouchstart = (e) => (touch = e.touches[0].clientY);
inspector.ontouchend = (e) => {
  if (!inspector.scrollTop && e.changedTouches[0].clientY - touch > 90) inspector.close();
};
onkeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    inspector.close();
    $('#find').click();
  }
  if (e.key === 'Escape' && !inspector.open && !search.open)
    for (const s of main.querySelectorAll('section')) s.dispatchEvent(new Event('reset-focus'));
};
mobile.onchange = render;
if (matchMedia('(prefers-color-scheme:light)').matches) $('#theme').click();
render();
