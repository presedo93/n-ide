function place(el, box) {
  el.style.left = box.x + 'px';
  el.style.top = box.y + 'px';
}
function svg(parent, name, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  parent.append(el);
  return el;
}
function graph(el, s, locked = 0) {
  const nodes = s.nodes.map((n) => ({ ...n, refs: n.refs ?? (n.ref ? [n.ref] : refs(s)) }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = (s.edges ?? []).map((raw) => {
    const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], label: raw[2] } : raw;
    const a = byId.get(e.from),
      b = byId.get(e.to);
    return {
      ...e,
      refs: e.refs ?? (e.ref ? [e.ref] : a.refs),
      kind: e.kind ?? a.kind,
      change: e.change ?? [a, b].find((n) => ['added', 'removed'].includes(n.change))?.change,
    };
  });
  const groups = [...new Set(nodes.map((n) => tr(n.group)).filter(Boolean))];
  const folded = new Set();
  const controls = add(el, 'div', null, 'bar');
  const modes = [t('Cambios', 'Diff'), t('Antes', 'Before'), t('Después', 'After')];
  let mode = locked,
    zoom = 1,
    selected,
    step = 0,
    scenario,
    timer,
    play;
  const changed = [...nodes, ...edges].some((n) => marks[n.change]);
  const versions =
    !locked &&
    changed &&
    select(controls, modes, (i) => {
      mode = i;
      clear();
      draw();
    });
  let compare;
  if (versions && nodes.some((n) => n.change !== 'added') && nodes.some((n) => n.change !== 'removed')) {
    compare = button(controls, t('En paralelo', 'Side by side'), () => {
      const dual = el.querySelector('.dual');
      if (dual) {
        dual.remove();
        wrap.hidden = false;
        compare.setAttribute('aria-pressed', false);
        return;
      }
      clear();
      highlight?.();
      caption.textContent = '';
      wrap.hidden = true;
      compare.setAttribute('aria-pressed', true);
      const area = add(el, 'div', null, 'dual');
      for (const version of [1, 2]) {
        const panel = add(area, 'div');
        panel.id = el.id + 'v' + version;
        add(panel, 'h3', modes[version]);
        graph(panel, s, version);
      }
    });
  }
  for (const group of groups) {
    const btn = button(controls, group, () => {
      if (folded.has(group)) folded.delete(group);
      else folded.add(group);
      clear();
      draw();
    });
    btn.dataset.group = group;
  }
  const scenarioList = locked ? [] : (s.scenarios ?? []);
  let picker;
  if (scenarioList.length) {
    picker = select(
      controls,
      [t('Recorrido', 'Scenario'), ...scenarioList.map((c) => (c.since ? '+ ' : '') + tr(c.title))],
      (i) => {
        clear();
        scenario = scenarioList[i - 1];
        picker.selectedIndex = i;
        if (scenario) {
          folded.clear();
          mode = scenario.version === 'before' ? 1 : 2;
          selected = scenario.path[0];
        }
        draw();
      },
    );
    play = button(controls, '▷', () => {
      if (timer) {
        stop();
        return;
      }
      if (!scenario) {
        picker.selectedIndex = 1;
        picker.onchange();
      }
      if (step === scenario.path.length - 1) step = 0;
      selected = scenario.path[step];
      draw();
      play.textContent = 'Ⅱ';
      timer = setInterval(() => {
        if (!el.isConnected || step === scenario.path.length - 1) {
          stop();
          return;
        }
        selected = scenario.path[++step];
        draw();
      }, 1700);
    });
    for (const [delta, label] of [
      [-1, '‹'],
      [1, '›'],
    ])
      button(controls, label, () => {
        if (!scenario) {
          picker.selectedIndex = 1;
          picker.onchange();
          return;
        }
        step = (step + delta + scenario.path.length) % scenario.path.length;
        selected = scenario.path[step];
        draw();
      });
  }
  button(controls, '−', () => scale(zoom / 1.2));
  button(controls, '+', () => scale(zoom * 1.2));
  button(controls, '⛶', () =>
    document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.(),
  );
  const caption = add(el, 'p');
  caption.setAttribute('aria-live', 'polite');
  if (versions) versions.ariaLabel = t('Versión', 'Version');
  if (picker) picker.ariaLabel = t('Recorrido', 'Scenario');
  const names = {
    '▷': t('Reproducir o pausar', 'Play or pause'),
    '‹': t('Anterior', 'Previous'),
    '›': t('Siguiente', 'Next'),
    '−': t('Alejar', 'Zoom out'),
    '+': t('Acercar', 'Zoom in'),
    '⛶': t('Pantalla completa', 'Fullscreen'),
  };
  for (const control of controls.querySelectorAll('button')) {
    if (Object.hasOwn(names, control.textContent)) control.ariaLabel = names[control.textContent];
  }
  const wrap = add(el, 'div'),
    view = add(wrap, 'div', null, 'viewport'),
    stage = add(view, 'div', null, 'stage'),
    canvas = add(stage, 'div', null, 'canvas'),
    guide = add(wrap, 'div', null, 'guide');
  const title = (n) => tr(mode === 1 && n.beforeLabel ? n.beforeLabel : n.label);
  function stop() {
    clearInterval(timer);
    timer = null;
    if (play) play.textContent = '▷';
  }
  function clear() {
    stop();
    selected = scenario = null;
    step = 0;
    if (picker) picker.selectedIndex = 0;
  }
  function scale(value) {
    zoom = Math.min(2, Math.max(0.5, value));
    canvas.style.transform = 'scale(' + zoom + ')';
    stage.style.width = canvas.offsetWidth * zoom + 'px';
    stage.style.height = canvas.offsetHeight * zoom + 'px';
  }
  function show(n) {
    if (
      !locked &&
      (wrap.hidden ||
        folded.has(tr(n.group)) ||
        (mode === 1 && n.change === 'added') ||
        (mode === 2 && n.change === 'removed'))
    ) {
      clear();
      folded.delete(tr(n.group));
      mode = 0;
      draw();
    }
    stop();
    selected = n.id;
    highlight(selected);
    canvas.querySelector('.selected')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    inspect(n, title(n), (panel) => {
      for (const e of edges.filter(
        (e) =>
          (e.from === n.id || e.to === n.id) &&
          !((mode === 1 && e.change === 'added') || (mode === 2 && e.change === 'removed')),
      )) {
        const next = byId.get(e.from === n.id ? e.to : e.from);
        button(panel, (e.from === n.id ? '→ ' : '← ') + title(next) + ' ' + (tr(e.label) ?? ''), () =>
          show(next),
        );
      }
    });
  }
  if (!locked)
    for (const n of nodes)
      index(
        [
          tr(n.label),
          tr(n.note),
          tr(n.fact),
          tr(n.detail),
          ...n.refs,
          ...n.refs.flatMap((r) => report.snippets?.[r]?.map((l) => l.text) ?? []),
        ].join(' '),
        el,
        () => show(n),
      );
  for (const c of scenarioList)
    index(tr(c.title), el, () => {
      picker.selectedIndex = scenarioList.indexOf(c) + 1;
      picker.onchange();
    });
  let highlight;
  function draw() {
    if (wrap.hidden) compare.click();
    if (versions) versions.selectedIndex = mode;
    for (const b of controls.querySelectorAll('[data-group]'))
      b.setAttribute('aria-pressed', folded.has(b.dataset.group));
    caption.textContent = scenario
      ? step +
        1 +
        ' / ' +
        scenario.path.length +
        ' · ' +
        tr(scenario.steps?.[step] ?? byId.get(selected).label)
      : '';
    canvas.replaceChildren();
    guide.replaceChildren();
    const tour = s.type === 'sequence' || s.type === 'timeline';
    const wide =
      !locked &&
      !mobile.matches &&
      !tour &&
      (s.type === 'architecture' || s.type === 'model' || nodes.length <= 3);
    wrap.className = wide || locked ? '' : tour ? 'split tour' : 'split';
    guide.hidden = wide || !!locked;
    const g = new dagre.graphlib.Graph({ compound: true, multigraph: true }).setGraph({
      rankdir: wide ? 'LR' : 'TB',
      nodesep: 28,
      ranksep: 50,
      marginx: 15,
      marginy: 18,
    });
    const layer = svg(canvas, 'svg', { 'aria-hidden': true });
    const visible = (n) => !((mode === 1 && n.change === 'added') || (mode === 2 && n.change === 'removed'));
    const id = (n) => (folded.has(tr(n.group)) ? '@' + tr(n.group) : n.id);
    const links = [],
      cards = new Map();
    for (const n of nodes) {
      const key = id(n),
        group = tr(n.group),
        collapsed = key !== n.id;
      if (cards.has(key)) continue;
      const open = () => (collapsed ? (folded.delete(group), draw()) : show(n));
      const role = n.role ?? 'action',
        [, icon, es, en] = roles[role];
      const box = button(canvas, '', open, 'node ' + role + ' ' + (mode ? '' : (n.change ?? '')));
      box.style.setProperty('--tone', tone(n));
      if (!mode && !collapsed && marks[n.change]) add(box, 'em', marks[n.change]);
      add(box, 'span', collapsed ? '⊞' : icon + ' ' + t(es, en) + (group ? ' · ' + group : ''), 'tag');
      add(box, 'strong', collapsed ? group : title(n));
      if (!collapsed) {
        if (n.note || (mode === 1 && n.before))
          add(box, 'small', tr(mode === 1 && n.before ? n.before : n.note));
        if (n.fact && !(mode === 1 && n.before)) add(box, 'code', tr(n.fact));
        if (kinds()[n.kind]) add(box, 'small', kinds()[n.kind]);
        if (n.refs.length) add(box, 'small', n.refs[0].split('/').pop());
      }
      let row;
      if (!wide && !locked && visible(n)) {
        row = button(guide, '', () => {
          focus(key);
          open();
        });
        row.style.setProperty('--tone', tone(n));
        add(row, 'strong', String(cards.size + 1).padStart(2, '0') + '  ' + (collapsed ? group : title(n)));
        if (!collapsed) {
          add(row, 'small', tr(mode === 1 && n.before ? n.before : (n.detail ?? n.note)));
          if (tour) add(row, 'code', n.refs.join(' · '));
        }
      }
      if (n.since && !collapsed)
        add(
          box,
          'small',
          t('Desde la revisión anterior', 'Since last review') + ' ' + marks[n.since],
          'status',
        );
      if (collapsed ? !nodes.some((m) => id(m) === key && visible(m)) : !visible(n))
        box.style.visibility = 'hidden';
      cards.set(key, { box, row });
      box.onmouseenter = () => highlight(key);
      box.onmouseleave = () => highlight(selected);
      g.setNode(key, { width: box.offsetWidth, height: box.offsetHeight });
      if (group && !collapsed) {
        if (!g.hasNode('@' + group)) g.setNode('@' + group, {});
        g.setParent(key, '@' + group);
      }
    }
    for (const e of edges) {
      const a = id(byId.get(e.from)),
        b = id(byId.get(e.to));
      if (a === b && a.startsWith('@')) continue;
      const color =
        e.change === 'removed' ? 'var(--red)' : e.change === 'added' ? 'var(--green)' : tone(byId.get(e.to));
      const label = tr(e.label) ?? (e.detail ? 'ⓘ' : '');
      const tag = label && button(canvas, label, () => inspect(e, label), 'edge');
      if (tag && !visible(e)) tag.style.visibility = 'hidden';
      if (tag) tag.style.setProperty('--tone', color);
      const name = String(links.length);
      g.setEdge(
        a,
        b,
        tag ? { width: tag.offsetWidth + 6, height: tag.offsetHeight + 6, labelpos: 'c' } : {},
        name,
      );
      links.push({ a, b, e, tag, name, color });
    }
    if (!nodes.some(visible)) {
      caption.textContent = t('Sin nodos en esta versión', 'No nodes in this version');
      canvas.replaceChildren();
      canvas.style.width = stage.style.width = '0';
      canvas.style.height = stage.style.height = '0';
      highlight = () => {};
      return;
    }
    dagre.layout(g);
    const { width, height } = g.graph();
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    layer.setAttribute('width', width);
    layer.setAttribute('height', height);
    for (const key of g.nodes()) {
      const pos = g.node(key);
      if (cards.has(key)) place(cards.get(key).box, pos);
      else {
        const region = add(canvas, 'div', null, 'group');
        region.style.width = pos.width + 'px';
        region.style.height = pos.height + 'px';
        place(region, pos);
        canvas.prepend(region);
      }
    }
    for (const link of links) {
      const { a, b, e, tag, name, color } = link,
        route = g.edge(a, b, name);
      const markerId = el.id + 'm' + name;
      const marker = svg(layer, 'marker', {
        id: markerId,
        markerWidth: 6,
        markerHeight: 6,
        refX: 5,
        refY: 3,
        orient: 'auto',
      });
      svg(marker, 'path', { d: 'M0 0L6 3L0 6Z', fill: color });
      link.line = svg(layer, 'polyline', {
        points: route.points.map((p) => p.x + ',' + p.y).join(' '),
        fill: 'none',
        stroke: color,
        'stroke-width': 2,
        'stroke-linejoin': 'round',
        'stroke-dasharray': e.async || e.change === 'removed' ? '5 5' : 'none',
        'marker-end': 'url(#' + markerId + ')',
      });
      if (e.change === 'removed' && mode === 0) {
        const p = route.points[Math.floor(route.points.length / 2)];
        svg(layer, 'path', {
          d: 'M' + (p.x - 4) + ' ' + (p.y - 4) + 'l8 8m-8 0l8 -8',
          stroke: color,
          'stroke-width': 2,
        });
      }
      if (!visible(e)) link.line.style.visibility = 'hidden';
      if (tag) place(tag, route);
    }
    function focus(key) {
      const p = g.node(key);
      view.scrollTo(
        Math.max(0, p.x * zoom - view.clientWidth / 2),
        Math.max(0, p.y * zoom - view.clientHeight / 2),
      );
    }
    highlight = (key) => {
      const active = new Set(scenario ? scenario.path.slice(0, step + 1) : [key]);
      if (key && !scenario)
        for (const [from, to] of [
          ['a', 'b'],
          ['b', 'a'],
        ]) {
          const walk = new Set([key]);
          for (const k of walk)
            for (const l of links)
              if (visible(l.e) && l[from] === k) {
                walk.add(l[to]);
                active.add(l[to]);
              }
        }
      for (const [k, { box, row }] of cards)
        for (const child of [box, row])
          if (child) {
            child.classList.toggle('dim', !!key && !active.has(k));
            child.classList.toggle('selected', k === key);
          }
      for (const l of links) {
        const lit = scenario
          ? scenario.path.slice(1, step + 1).some((b, i) => scenario.path[i] === l.a && b === l.b)
          : active.has(l.a) && active.has(l.b);
        for (const child of [l.tag, l.line]) if (child) child.classList.toggle('dim', !!key && !lit);
      }
    };
    scale(zoom);
    highlight(selected);
    if (selected && cards.has(selected)) focus(selected);
    else if (!wide && stage.offsetWidth > view.clientWidth) focus(id(nodes.find(visible)));
    else view.scrollLeft = 0;
  }
  el.addEventListener('reset-focus', () => {
    clear();
    highlight?.();
    caption.textContent = '';
  });
  draw();
}
