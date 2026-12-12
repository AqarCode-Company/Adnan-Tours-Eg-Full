import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { seedFactualDefaults, UPLOAD_ROOT } from './server/db.ts';
import apiRoutes from './server/routes.ts';

async function startServer() {
  seedFactualDefaults();

  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  app.use('/api/v1', apiRoutes);

  // Safely serve uploaded media assets with strict path confinement
  app.get('/uploads/:fileName', (req, res) => {
    const safeName = path.basename(String(req.params.fileName ?? ''));
    const resolved = path.resolve(UPLOAD_ROOT, safeName);
    if (!resolved.startsWith(UPLOAD_ROOT + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist/index.html'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: { server: httpServer }, ws: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Adnan Tours server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Adnan Tours server:', err);
  process.exit(1);
});
