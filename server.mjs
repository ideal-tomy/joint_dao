import http from 'node:http';
import {readFile} from 'node:fs/promises';

const routes = {
  '/': 'stage.html',
  '/participant': 'participant.html',
  '/family': 'participant.html',
  '/admin': 'admin.html',
  '/stage': 'stage.html',
};
const allowed = new Set([
  ...Object.values(routes),
  'index.html',
  'panel.js', 'panel.css', 'history.js', 'sample.js',
  'stage.js', 'stage.css',
]);
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
};

http.createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/health' || path === '/healthz') {
      res.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'});
      res.end('ok');
      return;
    }
    const file = routes[path] || path.slice(1);
    if (!allowed.has(file)) throw new Error('deny');
    const body = await readFile(new URL(file, import.meta.url));
    const ext = file.split('.').pop();
    res.writeHead(200, {'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-store'});
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4186, '127.0.0.1', () => console.log('http://127.0.0.1:4186/'));
