'use strict';
const $ = (selector) => document.querySelector(selector);
const report = JSON.parse($('#report').textContent);
const map = $('#map');
const changes = {
  added: '+ Added|+ Añadido',
  removed: '− Removed|− Eliminado',
  modified: '~ Modified|~ Modificado',
  renamed: '↔ Renamed / moved|↔ Renombrado / movido',
  indirect: '◇ Indirect|◇ Indirecto',
  context: '· Context|· Contexto',
};
const kinds = {
  verified: 'Verified|Verificado',
  inferred: 'Inferred|Inferido',
  proposed: 'Proposed|Propuesto',
};
const versions = { before: 'Before|Antes', after: 'After|Después', compare: 'Compare|Comparar' };
const hash = new URLSearchParams(location.hash.slice(1));
let index = Number(hash.get('view'));
if (!Number.isInteger(index) || !report.views[index]) index = 0;
let view = report.views[index];
let focus = view.nodes.find((n) => n.id === hash.get('focus'))?.id || view.nodes[0].id;
let version = 'compare',
  filter = '',
  direction = '',
  target = '',
  step = -1,
  timer;
let spanish = false,
  dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  spanish = localStorage.getItem('visualize.lang') === 'es';
  dark = (localStorage.getItem('visualize.theme') || (dark ? 'dark' : 'light')) === 'dark';
} catch {}
const t = (s) => (Array.isArray(s) ? s : s.split('|'))[Number(spanish)];
function label(node) {
  const name = (version === 'before' && node.beforeLabel) || node.label;
  return Array.isArray(name) ? t(name) : name;
}
const color = (key) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--' + key)
    .trim();
const visible = (item) =>
  version === 'compare' || item.change !== (version === 'before' ? 'added' : 'removed');
const nodes = () => view.nodes.filter(visible);
const edges = () => view.edges.filter(visible);

function add(parent, tag, content) {
  const el = document.createElement(tag);
  el.textContent = content;
  parent.append(el);
  return el;
}

function button(parent, title, action, pressed) {
  const el = add(parent, 'button', title);
  el.onclick = action;
  if (pressed !== undefined) el.setAttribute('aria-pressed', pressed);
  return el;
}

function options(select, choices, value, action) {
  select.replaceChildren();
  for (const [id, title] of choices) select.add(new Option(title, id));
  select.value = value;
  select.setAttribute('aria-label', choices[0][1]);
  select.onchange = () => action(select.value);
}

function stop() {
  clearInterval(timer);
  timer = null;
}

function selectNode(id) {
  stop();
  step = -1;
  focus = id;
  target = direction = filter = '';
  render();
}

// Breadth-first traversal also records the shortest directed path to a target.
function trace() {
  if (!direction && !target) return;
  const seen = new Map([[focus, null]]);
  const links = new Set();
  for (const id of seen.keys()) {
    for (const edge of edges()) {
      const [a, b] = direction === 'up' ? [edge.to, edge.from] : [edge.from, edge.to];
      if (a !== id) continue;
      links.add(edge);
      if (!seen.has(b)) seen.set(b, edge);
    }
  }
  if (!target) return { ids: new Set(seen.keys()), links };
  const path = { ids: new Set([focus]), links: new Set() };
  if (seen.has(target)) {
    for (let id = target; id !== focus; id = seen.get(id).from) {
      path.ids.add(id);
      path.links.add(seen.get(id));
    }
  }
  return path;
}

function svg(parent, name, attrs, value) {
  const el = document.createElementNS(map.namespaceURI, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (value) el.textContent = value;
  parent.append(el);
  return el;
}

const tones = ['violet', 'ocean', 'pink', 'teal', 'gold'];
const number = (node) => String(view.nodes.indexOf(node) + 1).padStart(2, '0');
const tone = (node) => color(tones[view.nodes.indexOf(node) % tones.length]);
const center = (n) => [140 + n.at[0] * 314, 88 + n.at[1] * 166];
function bounds() {
  const points = view.nodes.map(center);
  return [0, 0, Math.max(...points.map((p) => p[0])) + 140, Math.max(...points.map((p) => p[1])) + 88];
}
let box = bounds();
function pan(next) {
  box = next;
  map.setAttribute('viewBox', box.join(' '));
}

function draw(path) {
  map.replaceChildren();
  if (!nodes().length) {
    const [, , width, height] = bounds();
    svg(
      map,
      'text',
      {
        x: width / 2,
        y: height / 2,
        'text-anchor': 'middle',
        fill: color('muted'),
        'font-family': 'system-ui',
      },
      t('No components in this version|Sin componentes en esta versión'),
    );
  }
  pan(box);
  const positions = new Map(view.nodes.map((n) => [n.id, center(n)]));
  for (const edge of edges()) {
    const [x, y] = positions.get(edge.from),
      [u, v] = positions.get(edge.to);
    const dx = u - x,
      dy = v - y;
    const inset = 1 / Math.max(Math.abs(dx) / 110, Math.abs(dy) / 53);
    const endX = u - dx * inset,
      endY = v - dy * inset;
    const active = path ? path.links.has(edge) : filter ? filter === edge.change : true;
    const stroke =
      edge.change === 'context' ? tone(view.nodes.find((n) => n.id === edge.from)) : color(edge.change);
    const line = svg(map, 'g', { opacity: active ? 1 : 0.16 });
    svg(line, 'title', {}, [t(changes[edge.change]), t(kinds[edge.kind]), ...edge.refs].join(' · '));
    svg(line, 'line', {
      x1: x + dx * inset,
      y1: y + dy * inset,
      x2: endX,
      y2: endY,
      stroke,
      'stroke-width': path && active ? 4 : 2,
      'stroke-dasharray': edge.kind === 'verified' ? 'none' : edge.kind === 'inferred' ? '7 5' : '2 5',
    });
    if (edge.label) {
      const tag = svg(line, 'g', { transform: 'translate(' + (x + u) / 2 + ' ' + (y + v) / 2 + ')' });
      const text = svg(
        tag,
        'text',
        {
          'font-family': 'system-ui',
          'text-anchor': 'middle',
          y: 3,
          'font-size': 10,
          'font-weight': 650,
          fill: stroke,
        },
        t(edge.label),
      );
      const width = Math.min(82, text.getComputedTextLength() + 12);
      if (text.getComputedTextLength() > width - 12) {
        text.setAttribute('textLength', width - 12);
        text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      tag.prepend(
        svg(tag, 'rect', { x: -width / 2, y: -10, width, height: 20, rx: 6, fill: color('panel') }),
      );
    }
    svg(line, 'path', {
      d: 'M0 0 L-11 -5 V5 Z',
      fill: stroke,
      transform: 'translate(' + endX + ' ' + endY + ') rotate(' + (Math.atan2(dy, dx) * 180) / Math.PI + ')',
    });
  }
  for (const node of nodes()) {
    const [x, y] = positions.get(node.id);
    const active = path ? path.ids.has(node.id) : !filter || filter === node.change;
    const selected = node.id === focus;
    const g = svg(map, 'g', {
      transform: 'translate(' + x + ' ' + y + ')',
      opacity: active ? 1 : 0.24,
      tabindex: 0,
      role: 'button',
      'aria-label': label(node),
      'aria-pressed': selected,
      'font-family': 'system-ui',
    });
    g.onclick = () => selectNode(node.id);
    g.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        selectNode(node.id);
        map.querySelector('[aria-pressed=true]').focus();
      }
    };
    const previous = version === 'before' && node.beforeDetail;
    svg(g, 'title', {}, t(previous || node.detail));
    const ink = tone(node);
    const frame = { x: -110, y: -53, width: 220, height: 106, rx: 13 };
    if (selected) svg(g, 'rect', { ...frame, fill: 'none', stroke: ink, 'stroke-width': 9, opacity: 0.18 });
    svg(g, 'rect', { ...frame, fill: color('panel') });
    svg(g, 'rect', {
      ...frame,
      fill: ink,
      'fill-opacity': dark ? 0.13 : 0.085,
      stroke: ink,
      'stroke-opacity': selected ? 1 : 0.4,
      'stroke-width': selected ? 2 : 1,
      'stroke-dasharray': node.change === 'removed' ? '5 4' : 'none',
    });
    svg(g, 'rect', { x: -96, y: -41, width: 26, height: 20, rx: 6, fill: ink });
    svg(
      g,
      'text',
      { x: -83, y: -27, 'text-anchor': 'middle', fill: color('panel'), 'font-size': 11, 'font-weight': 750 },
      number(node),
    );
    const write = (value, y, size, fill, limit = 192) => {
      const text = svg(
        g,
        'text',
        { x: -96, y, 'font-size': size, 'font-weight': size > 14 ? 700 : 500, fill },
        value,
      );
      if (text.getComputedTextLength() > limit) {
        text.setAttribute('textLength', limit);
        text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      return text;
    };
    const status = node.change === 'context' ? t(kinds[node.kind]) : t(changes[node.change]);
    const badge = write(status, -27, 11, node.change === 'context' ? ink : color(node.change), 154);
    badge.setAttribute('x', 96);
    badge.setAttribute('text-anchor', 'end');
    write(label(node), 7, 17, color('ink'));
    const note = node.note && !previous ? t(node.note) : node.refs.length + t(' sources| fuentes');
    write(node.kind === 'verified' ? note : t(kinds[node.kind]) + ' · ' + note, 32, 12, color('muted'));
  }
}

function details(path) {
  const panel = $('aside');
  panel.replaceChildren();
  const node = nodes().find((n) => n.id === focus);
  if (node) {
    panel.style.setProperty('--tone', tone(node));
    add(panel, 'strong', number(node) + '  /  ' + t(changes[node.change]) + '  ·  ' + t(kinds[node.kind]));

    add(panel, 'h2', label(node));
    if (node.beforeDetail && version !== 'after') {
      add(panel, 'h3', t(versions.before)).className = 'before';
      add(panel, 'p', t(node.beforeDetail));
      if (version === 'compare') add(panel, 'h3', t(versions.after)).className = 'after';
    }
    if (!node.beforeDetail || version !== 'before') add(panel, 'p', t(node.detail));
    if (node.refs.length) add(panel, 'h3', t('Evidence|Evidencia') + ' · ' + node.refs.length);
    for (const ref of node.refs) add(panel, 'code', ref);
    if (
      edges().length &&
      version === 'compare' &&
      edges().some((e) => e.change === 'removed') &&
      edges().some((e) => e.change === 'added')
    ) {
      add(
        panel,
        'p',
        t('Choose Before or After to trace one version.|Elige Antes o Después para explorar una versión.'),
      );
    } else if (edges().length) {
      add(panel, 'h3', t('Trace relationships|Explorar relaciones'));
      for (const [key, name] of [
        ['up', 'Upstream|Origen'],
        ['down', 'Downstream|Destino'],
      ]) {
        button(
          panel,
          t(name),
          () => {
            stop();
            direction = direction === key ? '' : key;
            target = filter = '';
            render();
          },
          direction === key,
        );
      }
      const choices = nodes()
        .filter((n) => n !== node)
        .map((n) => [n.id, label(n)]);
      options(add(panel, 'select', ''), [['', t('Route to…|Ruta hasta…')], ...choices], target, (id) => {
        stop();
        target = id;
        direction = filter = '';
        render();
      });
      if (target && !path.links.size) add(panel, 'p', t('No directed path|No hay ruta dirigida'));
      for (const edge of edges().filter((e) => (path ? path.links.has(e) : [e.from, e.to].includes(focus)))) {
        const name = (id) => label(view.nodes.find((n) => n.id === id));
        add(
          panel,
          'code',
          [
            name(edge.from) + ' → ' + name(edge.to),
            t(changes[edge.change]),
            t(kinds[edge.kind]),
            ...edge.refs,
          ].join(' · '),
        );
      }
    }
  }
  if (node) return;
  add(panel, 'h3', t('Explore components|Explorar componentes'));
  for (const n of nodes()) button(panel, label(n), () => selectNode(n.id), n === node);
}

function overview() {
  const metrics = $('#metrics');
  metrics.replaceChildren();
  const items = [...nodes(), ...edges()];
  const refs = new Set(items.flatMap((item) => item.refs));
  const stats = report.diff
    ? [
        [report.diff.files, report.diff.files === 1 ? t('File|Archivo') : t('Files|Archivos'), 'violet'],
        [
          '+' + report.diff.insertions,
          report.diff.insertions === 1 ? t('Insertion|Adición') : t('Insertions|Adiciones'),
          'added',
        ],
        [
          '−' + report.diff.deletions,
          report.diff.deletions === 1 ? t('Deletion|Borrado') : t('Deletions|Borrados'),
          'removed',
        ],
      ]
    : [
        [nodes().length, t('Nodes|Nodos'), 'violet'],
        [edges().length, t('Links|Enlaces'), 'teal'],
        [refs.size, t('Sources|Fuentes'), 'pink'],
      ];
  for (const [value, name, key] of stats) {
    const metric = add(metrics, 'div', '');
    add(metric, 'b', value).style.color = color(key);
    add(metric, 'span', name);
  }
  $('#counts').textContent =
    nodes().length + t(' nodes  ·  | nodos  ·  ') + edges().length + t(' links| enlaces');
  const guide = $('#guide');
  guide.replaceChildren();
  add(guide, 'h2', t('Review guide|Guía de revisión'));
  view.steps.forEach((item, i) => {
    const node = view.nodes.find((n) => n.id === item.node);
    const row = button(
      guide,
      '',
      () => {
        stop();
        showStep(i);
        $('section').scrollIntoView({ block: 'nearest' });
      },
      i === step,
    );
    row.style.setProperty('--tone', tone(node));
    add(row, 'b', number(node));
    add(row, 'strong', Array.isArray(node.label) ? t(node.label) : node.label);
    add(row, 'span', t(item.text));
    add(row, 'code', node.refs.at(-1) || t(kinds[node.kind]));
  });
}

function render() {
  document.documentElement.lang = spanish ? 'es' : 'en';
  document.documentElement.classList.toggle('dark', dark);
  document.title = $('h1').textContent = t(report.title);
  $('#summary').textContent = t(report.summary);
  $('#revision').title = report.revision;
  $('#revision').textContent = report.revision.replace(/\b[0-9a-f]{40,64}\b/gi, (sha) => sha.slice(0, 12));
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  $('#lang').textContent = spanish ? 'ES' : 'US';
  $('#theme').textContent = dark ? '☾' : '☀';
  $('#fit').textContent = t('Fit|Ajustar');
  for (const [id, title] of Object.entries({
    lang: 'Switch language|Cambiar idioma',
    theme: 'Theme|Tema',
    save: 'Export|Exportar',
    minus: 'Zoom out|Alejar',
    plus: 'Zoom in|Acercar',
    full: 'Fullscreen|Pantalla completa',
    prev: 'Previous|Anterior',
    next: 'Next|Siguiente',
  })) {
    const el = $('#' + id);
    el.title = t(title);
    el.setAttribute('aria-label', el.title);
  }
  $('#views').replaceChildren();
  report.views.forEach((v, i) =>
    button(
      $('#views'),
      t(v.title),
      () => {
        index = i;
        view = v;
        box = bounds();
        version = 'compare';
        selectNode(v.nodes[0].id);
      },
      i === index,
    ),
  );
  $('#versions').replaceChildren();
  if (
    [...view.nodes, ...view.edges].some((n) => ['added', 'removed', 'modified', 'renamed'].includes(n.change))
  ) {
    for (const [key, title] of Object.entries(versions))
      button(
        $('#versions'),
        t(title),
        () => {
          version = key;
          selectNode(nodes().find((n) => n.id === focus)?.id || nodes()[0]?.id || '');
        },
        version === key,
      );
  }
  const filters = [...new Set([...nodes(), ...edges()].map((n) => n.change))];
  options(
    $('#filter'),
    [['', t('All changes|Todos los cambios')], ...filters.map((k) => [k, t(changes[k])])],
    filter,
    (k) => {
      stop();
      filter = k;
      direction = target = '';
      render();
    },
  );
  overview();
  $('#filter').hidden = filters.length < 2;
  const path = trace();
  draw(path);
  details(path);
  $('#play').textContent = timer ? t('Pause|Pausar') : t('Play|Reproducir');
  $('#counter').textContent = step + 1 + ' / ' + view.steps.length;
  const current = step < 0 ? view.steps.find((item) => item.node === focus) : view.steps[step];
  $('#caption').textContent = current ? t(current.text) : t('Guided walkthrough|Recorrido guiado');
  try {
    history.replaceState(null, '', '#view=' + index + '&focus=' + focus);
  } catch {}
}

function advance(delta) {
  const count = view.steps.length;
  showStep(((step < 0 && delta < 0 ? 0 : step) + delta + count) % count);
}

function showStep(i) {
  step = i;
  focus = view.steps[step].node;
  version = 'compare';
  target = direction = filter = '';
  box = bounds();
  if (step === view.steps.length - 1) stop();
  render();
}

$('#prev').onclick = () => {
  stop();
  advance(-1);
};
$('#next').onclick = () => {
  stop();
  advance(1);
};
$('#play').onclick = () => {
  if (timer) {
    stop();
    render();
    return;
  }
  timer = setInterval(() => advance(1), 6000);
  advance(1);
};
$('#reset').onclick = () => selectNode('');
$('#full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : $('section').requestFullscreen();
$('#lang').onclick = () => {
  spanish = !spanish;
  try {
    localStorage.setItem('visualize.lang', spanish ? 'es' : 'en');
  } catch {}
  render();
};
$('#theme').onclick = () => {
  dark = !dark;
  try {
    localStorage.setItem('visualize.theme', dark ? 'dark' : 'light');
  } catch {}
  render();
};

function zoom(scale) {
  const [x, y, w, h] = box;
  if (w * scale < 120 || w * scale > bounds()[2] * 4) return;
  pan([x + (w * (1 - scale)) / 2, y + (h * (1 - scale)) / 2, w * scale, h * scale]);
}
$('#minus').onclick = () => zoom(1.25);
$('#plus').onclick = () => zoom(0.8);
$('#fit').onclick = () => pan(bounds());
map.onwheel = (e) => {
  e.preventDefault();
  zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1);
};
map.onpointerdown = (e) => {
  if (e.target.closest('g')) return;
  map.setPointerCapture(e.pointerId);
  const [x, y, w, h] = box;
  const scale = map.getScreenCTM().a;
  map.onpointermove = (p) =>
    pan([x + (e.clientX - p.clientX) / scale, y + (e.clientY - p.clientY) / scale, w, h]);
};
map.onlostpointercapture = () => {
  map.onpointermove = null;
};

function download(blob, extension) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'visualize.' + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

const original = '<!doctype html>\n' + document.documentElement.outerHTML;
$('#save').onchange = async (e) => {
  const format = e.target.value;
  e.target.value = '';
  if (!format) return;
  if (format === 'HTML') return download(new Blob([original], { type: 'text/html' }), 'html');
  const copy = map.cloneNode(true);
  const [, , width, height] = bounds();
  copy.setAttribute('viewBox', bounds().join(' '));
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const bg = svg(copy, 'rect', { width, height, fill: color('bg') });
  copy.prepend(bg);
  const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' });
  if (format === 'SVG') return download(blob, 'svg');
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  try {
    await img.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(2, 4096 / Math.max(width, height));
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((png) => download(png, 'png'));
  } finally {
    URL.revokeObjectURL(img.src);
  }
};
render();
