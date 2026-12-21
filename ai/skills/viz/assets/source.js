function sourceURL({ repo, provider, base, head }, ref) {
  if (!repo) return;
  const match = /^(?:(base|head) )?(.+):([1-9]\d*)(?:-([1-9]\d*))?$/.exec(ref);
  if (!match) return;
  const [, side, path, start, end] = match;
  const sha = side === 'base' ? base : head;
  if (!sha || (!side && base)) return;
  const segments = path.split('/');
  if (segments.some((part) => !part || part === '.' || part === '..')) return;
  const gitlab = provider === 'gitlab' || new URL(repo).hostname === 'gitlab.com';
  const route = gitlab ? '/-/blob/' : '/blob/';
  const lines = end ? start + (gitlab ? '-' : '-L') + end : start;
  return repo + route + sha + '/' + segments.map(encodeURIComponent).join('/') + '#L' + lines;
}
