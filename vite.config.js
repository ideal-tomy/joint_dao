import {copyFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const legacyScripts = ['history.js', 'panel.js', 'sample.js', 'stage.js'];

const root = dirname(fileURLToPath(import.meta.url));

const routeMap = {
  '/': '/stage.html',
  '/stage': '/stage.html',
  '/participant': '/participant.html',
  '/family': '/participant.html',
  '/admin': '/admin.html',
};

function routeMiddleware() {
  return (req, _res, next) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const path = decodeURIComponent(url.pathname);
      if (path === '/health' || path === '/healthz') {
        next();
        return;
      }
      const target = routeMap[path];
      if (target) {
        req.url = target + url.search;
      }
    } catch {
      /* fall through */
    }
    next();
  };
}

function copyLegacyScripts() {
  return {
    name: 'copy-legacy-scripts',
    writeBundle(options) {
      const dir = options.dir;
      for (const name of legacyScripts) {
        copyFileSync(resolve(root, name), resolve(dir, name));
      }
      // Vercel は存在する index.html を / より優先するため、ルートは体験画面にする。
      copyFileSync(resolve(dir, 'stage.html'), resolve(dir, 'index.html'));
    },
  };
}

function jointDaoRoutes() {
  return {
    name: 'joint-dao-routes',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const path = decodeURIComponent(url.pathname);
        if (path === '/health' || path === '/healthz') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end('ok');
          return;
        }
        routeMiddleware()(req, res, next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const path = decodeURIComponent(url.pathname);
        if (path === '/health' || path === '/healthz') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end('ok');
          return;
        }
        routeMiddleware()(req, res, next);
      });
    },
  };
}

export default defineConfig({
  plugins: [jointDaoRoutes(), copyLegacyScripts()],
  server: {
    port: 4186,
    strictPort: true,
    host: '127.0.0.1',
  },
  preview: {
    port: 4186,
    strictPort: true,
    host: '127.0.0.1',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    rollupOptions: {
      input: {
        participant: resolve(root, 'participant.html'),
        admin: resolve(root, 'admin.html'),
        stage: resolve(root, 'stage.html'),
      },
    },
  },
});