import { Router } from 'express';

const text = (value) => (typeof value === 'string' ? value.trim().slice(0, 80) : '');

export function catalogRoutes(catalog) {
  const router = Router();

  router.get('/categories', async (req, res) => {
    res.json(await catalog.listCategories());
  });

  router.get('/products', async (req, res) => {
    const { category, search } = req.query;
    res.json(await catalog.listProducts({ category: text(category), search: text(search) }));
  });

  router.get('/products/:slug', async (req, res) => {
    const product = await catalog.getProduct(req.params.slug);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  });

  return router;
}