import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { mobileEnabled } from './report-policy.mjs';

export function reports(directory, host, login) {
  if (!host || !login) throw Error('Expected the Tailscale hostname and owner login');
  const server = createServer(async (req, res) => {
    if (!mobileEnabled()) {
      server.close();
      return res.writeHead(404, { Connection: 'close' }).end();
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
    if (
      req.headers.host !== host ||
      req.headers['tailscale-user-login'] !== login ||
      !['GET', 'HEAD'].includes(req.method) ||
      !/^\/[a-f0-9]{32}\.html$/.test(req.url)
    )
      return res.writeHead(404).end();

    let file;
    try {
      file = await open(
        join(directory, req.url.slice(1)),
        constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
      );
      const stat = await file.stat();
      if (!stat.isFile() || stat.nlink !== 1) return res.writeHead(404).end();
      const body = await file.readFile();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length });
      res.end(body);
    } catch (error) {
      res.writeHead(['ENOENT', 'ELOOP'].includes(error.code) ? 404 : 500).end();
    } finally {
      await file?.close();
    }
  });
  return server;
}

if (process.argv[2] === 'serve' && mobileEnabled()) {
  reports(...process.argv.slice(3)).listen(49371, '127.0.0.1');
}
