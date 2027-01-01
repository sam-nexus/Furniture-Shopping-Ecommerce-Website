import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function contentRoutes(db) {
  const router = Router();
  const unwrap = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };

  router.get('/branches', async (req, res) => {
    res.json(unwrap(await db.from('branches').select('id, name, address, phone, hours, map_url').order('id')));
  });

    router.get('/delivery-areas', async (req, res) => {
    res.json(
      unwrap(await db.from('delivery_areas').select('id, name, fee').eq('is_active', true).order('name')),
    );
  });

  router.get('/posts', async (req, res) => {
    res.json(
      unwrap(
        await db
          .from('blog_posts')
          .select('id, title, slug, body, created_at')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(30),
      ),
    );
  });

  router.post('/contact', rateLimit({ windowMs: 60 * 60 * 1000, limit: 5 }), async (req, res) => {
    const name = text(req.body?.name, 100);
    const email = text(req.body?.email, 120);
    const message = text(req.body?.message, 2000);

    if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ error: 'Enter your name, a valid email and a message' });
    }
    unwrap(await db.from('contact_messages').insert({ name, email, message }));
    res.status(201).json({ ok: true });
  });

  return router;
}