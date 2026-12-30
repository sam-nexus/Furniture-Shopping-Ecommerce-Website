import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

export function validSignature(rawBody, signature, secret) {
  if (!rawBody || !signature || !secret) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(rawBody).digest('hex'));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function checkoutRoutes({ checkout, users, webhookSecret }) {
  const router = Router();

  router.post('/checkout', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }), async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const user = token ? await users.fromToken(token) : null;
    res.status(201).json(await checkout.start(req.body, user?.id ?? null));
  });

  router.get('/orders/:txRef/status', async (req, res) => {
    const order = await checkout.confirm(req.params.txRef);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  });

  router.post('/payments/chapa/webhook', async (req, res) => {
    if (!validSignature(req.rawBody, req.get('x-chapa-signature'), webhookSecret)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
    if (typeof req.body.tx_ref === 'string') await checkout.confirm(req.body.tx_ref);
    res.sendStatus(200);
  });

  return router;
}