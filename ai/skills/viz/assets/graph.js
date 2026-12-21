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
  const changeTone = { added: 'green', removed: 'red', modified: 'gold', renamed: 'gold', indirect: 'blue' };
  const groups = [...new Set(nodes.map((n) => tr(n.group)).filter(Boolean))];
  const folded = new Set();
  const controls = add(el, 'div', null, 'bar');
  const before = t('Antes', 'Before');
  let selected, scenario, timer, play, picker, compare, focusStep;
  let mode = locked;
  let step = 0;
  const changed = [...nodes, ...edges].some((n) => marks[n.change]);
  if (
    !locked &&
    changed &&
    nodes.some((n) => n.change !== 'added') &&
    nodes.some((n) => n.change !== 'removed')
  ) {
    compare = button(controls, t('En paralelo', 'Side by side'), () => {
      const dual = el.querySelector('.dual');
      if (dual) {
        dual.remove();
        wrap.hidden = walkthrough.hidden = false;
        compare.setAttribute('aria-pressed', false);
        return;
      }
      clear();
      draw();
      wrap.hidden = walkthrough.hidden = true;
      compare.setAttribute('aria-pressed', true);
      const area = add(el, 'div', null, 'dual');
      for (const version of [1, 2]) {
        const panel = add(area, 'div');
        panel.id = el.id + 'v' + version;
        add(panel, 'h3', version === 1 ? before : t('Después', 'After'));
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
  const wrap = add(el, 'div'),
    frame = add(wrap, 'div', null, 'frame'),
    view = add(frame, 'div', null, 'viewport'),
    canvas = add(view, 'div', null, 'canvas'),
    cameraView = camera(frame, view, canvas);
  const title = (n) => tr(mode === 1 && n.beforeLabel ? n.beforeLabel : n.label);
  const scenarioList = s.scenarios?.length
    ? s.scenarios
    : [
        {
          title: t('Vista general', 'Overview'),
          path: nodes.map((n) => n.id),
        },
      ];
  const walkthrough = add(el, 'div', null, 'walkthrough');
  const caption = add(walkthrough, 'div', null, 'caption');
  caption.setAttribute('aria-live', 'polite');
  const progress = add(walkthrough, 'progress');
  progress.ariaLabel = t('Progreso', 'Progress');
  if (locked) walkthrough.hidden = true;
  else {
    const bar = add(walkthrough, 'div', null, 'transport');
    const labels = scenarioList.map(
      (c) => (c.since ? '+ ' : '') + (c.version === 'before' ? before + ' · ' : '') + tr(c.title),
    );
    picker = select(bar, [t('Recorrido', 'Walkthrough'), ...labels], (i) => {
      clear();
      if (i) visit(i - 1, 0);
      else draw();
    });
    picker.ariaLabel = t('Recorrido', 'Walkthrough');
    button(bar, '‹', () => move(-1)).ariaLabel = t('Anterior', 'Previous');
    play = button(bar, '▶', toggle);
    play.ariaLabel = t('Reproducir', 'Play');
    button(bar, '›', () => move(1)).ariaLabel = t('Siguiente', 'Next');
    button(bar, '×', () => {
      clear();
      draw();
    }).ariaLabel = t('Finalizar recorrido', 'End walkthrough');
    const pauseOnExplore = (event) => {
      if (!play.contains(event.target)) stop();
    };
    for (const type of ['pointerdown', 'keydown', 'wheel'])
      el.addEventListener(type, pauseOnExplore, { passive: true });
  }
  function stop() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    document.removeEventListener('pause-tours', stop);
    play.textContent = '▶';
    play.ariaLabel = t('Reproducir', 'Play');
  }
  function clear() {
    stop();
    selected = scenario = null;
    mode = locked;
    step = 0;
    progress.value = 0;
    caption.replaceChildren();
    if (picker) picker.selectedIndex = 0;
  }
  function visit(index, position) {
    const redraw = folded.size || wrap.hidden || scenario !== scenarioList[index];
    folded.clear();
    scenario = scenarioList[index];
    picker.selectedIndex = index + 1;
    step = position;
    selected = scenario.path[step];
    mode = scenario.version === 'before' ? 1 : 0;
    const node = byId.get(selected);
    progress.max = scenario.path.length;
    progress.value = step + 1;
    caption.replaceChildren();
    add(caption, 'b', step + 1 + ' / ' + progress.max);
    add(caption, 'strong', title(node));
    const explanation = scenario.steps?.[step] ?? (mode ? node.before : null) ?? node.note ?? node.detail;
    if (explanation) add(caption, 'span', tr(explanation));
    caption.scrollTop = 0;
    if (redraw) draw();
    else {
      highlight(selected);
      focusStep(selected);
    }
  }
  function move(delta) {
    stop();
    if (!scenario) return visit(0, 0);
    const length = scenario.path.length;
    visit(picker.selectedIndex - 1, (step + delta + length) % length);
  }
  function toggle() {
    if (timer) return stop();
    pauseTours();
    if (!scenario) visit(0, 0);
    else visit(picker.selectedIndex - 1, step === scenario.path.length - 1 ? 0 : step);
    play.textContent = 'Ⅱ';
    play.ariaLabel = t('Pausar', 'Pause');
    document.addEventListener('pause-tours', stop);
    function advance() {
      if (!el.isConnected || step === scenario.path.length - 1) return stop();
      visit(picker.selectedIndex - 1, step + 1);
      timer = setTimeout(advance, duration());
    }
    const duration = () => Math.max(4000, caption.textContent.length * 60);
    timer = setTimeout(advance, duration());
  }
  function show(n) {
    if (locked && folded.delete(tr(n.group))) draw();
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
    focusStep(selected);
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
  if (!locked)
    scenarioList.forEach((c, i) =>
      index(tr(c.title), el, () => {
        stop();
        visit(i, 0);
      }),
    );
  let highlight;
  function draw() {
    if (wrap.hidden) compare.click();
    for (const b of controls.querySelectorAll('[data-group]'))
      b.setAttribute('aria-pressed', folded.has(b.dataset.group));
    canvas.replaceChildren();
    const wide =
      !locked && !mobile.matches && (s.type === 'architecture' || s.type === 'model' || nodes.length <= 3);
    const g = new dagre.graphlib.Graph({ compound: true, multigraph: true }).setGraph({
      rankdir: wide ? 'LR' : 'TB',
      nodesep: 28,
      ranksep: 50,
      marginx: 15,
      marginy: 18,
    });
    const layer = svg(canvas, 'svg', {});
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
      const status = !mode && !collapsed && changeTone[n.change];
      box.style.setProperty('--tone', status ? 'var(--' + status + ')' : tone(n));
      if (!mode && !collapsed && marks[n.change]) add(box, 'em', marks[n.change]);
      add(box, 'span', collapsed ? '⊞' : icon + ' ' + t(es, en) + (group ? ' · ' + group : ''), 'tag');
      add(box, 'strong', collapsed ? group : title(n) + (n.child ? ' ↘' : ''));
      if (!collapsed) {
        if (n.note || (mode === 1 && n.before))
          add(box, 'small', tr(mode === 1 && n.before ? n.before : n.note));
        if (n.fact && !(mode === 1 && n.before)) add(box, 'code', tr(n.fact));
        if (kinds()[n.kind]) add(box, 'small', kinds()[n.kind]);
        if (n.refs.length) add(box, 'small', n.refs[0].split('/').pop());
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
      cards.set(key, { box });
      box.onfocus = () => {
        if (box.matches(':focus-visible')) focusStep(key);
      };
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
      canvas.style.width = '0';
      canvas.style.height = '0';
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
      const d = curvedRoute(route.points);
      if (visible(e)) {
        const description = title(byId.get(e.from)) + ' → ' + title(byId.get(e.to));
        const hit = svg(layer, 'path', {
          d,
          class: 'connector',
          role: 'button',
          tabindex: 0,
          'aria-label': description,
          fill: 'none',
          stroke: 'transparent',
          'stroke-width': 16,
        });
        hit.onfocus = () => {
          if (hit.matches(':focus-visible'))
            cameraView.focus(route.points[Math.floor(route.points.length / 2)]);
        };
        hit.onclick = () => inspect(e, description);
        hit.onkeydown = (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            hit.onclick();
          }
        };
      }
      link.line = svg(layer, 'path', {
        d,
        class: 'route',
        'pointer-events': 'none',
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
      if (tag) {
        place(tag, route);
        tag.onfocus = () => {
          if (tag.matches(':focus-visible')) cameraView.focus(route);
        };
      }
    }
    focusStep = (key) => cameraView.focus(g.node(key));
    highlight = (key) => {
      const guided = scenario && key === scenario.path[step];
      const active = new Set(guided ? scenario.path.slice(0, step + 1) : [key]);
      if (key && !guided)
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
      for (const [k, { box }] of cards) {
        box.classList.toggle('dim', !!key && !active.has(k));
        box.classList.toggle('selected', k === key);
      }
      for (const l of links) {
        const lit = guided
          ? scenario.path.slice(1, step + 1).some((b, i) => scenario.path[i] === l.a && b === l.b)
          : active.has(l.a) && active.has(l.b);
        for (const child of [l.tag, l.line]) if (child) child.classList.toggle('dim', !!key && !lit);
      }
    };
    highlight(selected);
    if (selected && cards.has(selected)) focusStep(selected);
    else cameraView.fit();
  }
  el.addEventListener('reset-focus', () => {
    clear();
    draw();
  });
  progress.value = 0;
  draw();
}

function camera(frame, view, canvas) {
  let x = 0,
    y = 0,
    zoom = 1;
  const bar = add(frame, 'div', null, 'camera');
  function control(label, hint, run) {
    const btn = button(bar, label, run);
    btn.title = hint;
    btn.ariaLabel = hint;
    return btn;
  }
  control('−', t('Alejar', 'Zoom out'), () => scale(zoom / 1.25));
  const percent = control('100%', t('Tamaño real', 'Actual size'), () => scale(1));
  control('+', t('Acercar', 'Zoom in'), () => scale(zoom * 1.25));
  control('⊡', t('Ajustar', 'Fit to view'), () => fit(true));
  if (document.fullscreenEnabled)
    control('⛶', t('Pantalla completa', 'Fullscreen'), () =>
      document.fullscreenElement ? document.exitFullscreen() : frame.closest('section').requestFullscreen(),
    );
  function move(left, top, value, animate) {
    x = left;
    y = top;
    zoom = value;
    canvas.classList.toggle('moving', animate);
    canvas.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')';
    percent.textContent = Math.round(100 * zoom) + '%';
  }
  function center(point, value, animate) {
    move(
      view.clientWidth / 2 - point.x * value,
      (view.clientHeight - 48) / 2 - point.y * value,
      value,
      animate,
    );
  }
  function fit(animate = false) {
    const width = canvas.offsetWidth,
      height = canvas.offsetHeight;
    if (!width || !height || !view.clientWidth) return;
    const value = Math.min(1, view.clientWidth / width, (view.clientHeight - 48) / height);
    center({ x: width / 2, y: height / 2 }, value, animate);
  }
  function scale(
    value,
    cx = view.clientWidth / 2,
    cy = view.clientHeight / 2,
    dx = 0,
    dy = 0,
    animate = true,
  ) {
    value = Math.min(3, Math.max(Math.min(zoom, 0.1), value));
    move(cx + dx - ((cx - x) * value) / zoom, cy + dy - ((cy - y) * value) / zoom, value, animate);
  }
  view.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = view.getBoundingClientRect();
      scale(
        zoom * Math.exp(-event.deltaY / 200),
        event.clientX - rect.left,
        event.clientY - rect.top,
        0,
        0,
        false,
      );
    },
    { passive: false },
  );
  const pointers = new Map();
  let dragged = false;
  function gesture() {
    const [a, b = a] = pointers.values();
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    };
  }
  view.onpointerdown = (event) => {
    if (event.button !== 0) return;
    dragged = pointers.size > 0;
    pointers.set(event.pointerId, event);
    event.target.setPointerCapture(event.pointerId);
  };
  view.onpointermove = (event) => {
    if (!pointers.has(event.pointerId)) return;
    const before = gesture();
    if (!dragged && Math.hypot(event.clientX - before.x, event.clientY - before.y) < 5) return;
    dragged = true;
    view.classList.add('dragging');
    pointers.set(event.pointerId, event);
    const after = gesture(),
      rect = view.getBoundingClientRect();
    scale(
      (zoom * after.distance) / before.distance,
      before.x - rect.left,
      before.y - rect.top,
      after.x - before.x,
      after.y - before.y,
      false,
    );
  };
  view.onpointerup = view.onpointercancel = (event) => {
    pointers.delete(event.pointerId);
    if (!pointers.size) view.classList.remove('dragging');
  };
  view.addEventListener(
    'click',
    (event) => {
      if (dragged && event.detail) event.stopPropagation();
    },
    true,
  );
  new ResizeObserver(() => fit()).observe(view);
  return { fit, focus: (point) => center(point, 1, true) };
}

function curvedRoute(points) {
  const toward = (p, q) => {
    const ratio = Math.min(0.5, 16 / Math.hypot(q.x - p.x, q.y - p.y));
    return [p.x + (q.x - p.x) * ratio, p.y + (q.y - p.y) * ratio];
  };
  let path = 'M' + points[0].x + ',' + points[0].y;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    path += 'L' + toward(p, points[i - 1]) + 'Q' + p.x + ',' + p.y + ' ' + toward(p, points[i + 1]);
  }
  return path + 'L' + points.at(-1).x + ',' + points.at(-1).y;
}
