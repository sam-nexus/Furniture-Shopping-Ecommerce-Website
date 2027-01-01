import { join } from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { catalogRoutes } from './routes/catalog.js';
import { checkoutRoutes } from './routes/checkout.js';
import { contentRoutes } from './routes/content.js';
import { requireAuth, requireStaff } from './middleware/auth.js';

export function createApp({
  clientUrl = 'http://localhost:5173',
  catalog, users, checkout, webhookSecret, content, staticDir, supabaseUrl,
} = {}) {
  const app = express();
  const external = supabaseUrl ? [new URL(supabaseUrl).origin] : [];

  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          connectSrc: ["'self'", ...external],
          imgSrc: ["'self'", 'data:', ...external],
        },
      },
    }),
  );
  app.use(cors({ origin: clientUrl }));
  app.use(express.json({ limit: '100kb', verify: (req, res, buf) => (req.rawBody = buf) }));
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', store: 'Marefiya' });
  });

  if (catalog) app.use('/api', catalogRoutes(catalog));
  if (content) app.use('/api', contentRoutes(content));

  if (users) {
    app.get('/api/me', requireAuth(users), (req, res) => res.json(req.user));
    app.get('/api/admin/check', requireAuth(users), requireStaff, (req, res) => res.json({ ok: true }));
  }

  if (checkout) app.use('/api', checkoutRoutes({ checkout, users, webhookSecret }));

  if (staticDir) {
    app.use(express.static(staticDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.includes('.')) return next();
      res.sendFile(join(staticDir, 'index.html'));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    const message = err.expose ? err.message : status < 500 ? 'Bad request' : 'Server error';
    res.status(status).json({ error: message });
  });

  return app;
}