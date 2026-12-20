function audit() {
  const issues = new Set();
  const pixels = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function luminance(color) {
    pixels.fillStyle = color;
    pixels.fillRect(0, 0, 1, 1);
    const [r, g, b] = pixels.getImageData(0, 0, 1, 1).data.slice(0, 3).values();
    const linear = (c) => (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  }
  for (const element of document.querySelectorAll('.node strong,.node .tag,.node small,.node code,.edge')) {
    const fg = luminance(getComputedStyle(element).color);
    const bg = luminance(getComputedStyle(element.closest('.node,.edge')).backgroundColor);
    if ((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05) < 4.5) issues.add('low contrast');
  }
  if (document.body.scrollWidth > innerWidth) issues.add('page overflow');
  for (const canvas of document.querySelectorAll('.canvas')) {
    const bounds = canvas.getBoundingClientRect();
    const boxes = [...canvas.querySelectorAll('.node,.edge')].map((e) => e.getBoundingClientRect());
    for (const [i, a] of boxes.entries()) {
      if (
        a.width < 1 ||
        a.height < 1 ||
        a.top < bounds.top - 1 ||
        a.left < bounds.left - 1 ||
        a.right > bounds.right + 1 ||
        a.bottom > bounds.bottom + 1
      )
        issues.add('clipped node');
      if (
        boxes
          .slice(i + 1)
          .some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
      )
        issues.add('overlap');
    }
    if (!boxes.length) issues.add('empty diagram');
    const nodeBounds = boxes.slice(0, canvas.querySelectorAll('.node').length);
    for (const line of canvas.querySelectorAll('polyline')) {
      const points = [...line.points];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i];
        const steps = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 8);
        for (let j = 1; j < steps; j++) {
          const x = bounds.left + a.x + ((b.x - a.x) * j) / steps,
            y = bounds.top + a.y + ((b.y - a.y) * j) / steps;
          if (nodeBounds.some((r) => x > r.left + 2 && x < r.right - 2 && y > r.top + 2 && y < r.bottom - 2))
            issues.add('edge crosses node');
        }
      }
    }
  }
  return issues;
}
const checkWidth = Number(new URLSearchParams(location.search).get('check'));
if (checkWidth) {
  document.documentElement.style.width = checkWidth + 'px';
  const issues = audit();
  $('#theme').click();
  for (const issue of audit()) issues.add(issue);
  if (report.lang === 'both') {
    $('#lang').click();
    for (const issue of audit()) issues.add(issue);
  }
  document.body.dataset.check = [...issues].join(', ') || 'ok';
}
