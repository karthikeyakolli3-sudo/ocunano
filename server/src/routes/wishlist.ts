import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// My wishlist (auth required)
router.get('/', requireAuth, (req, res) => {
  const userId = req.user!.id;
  const rows = db
    .prepare(
      `SELECT w.id, w.product_id, w.created_at,
              p.name, p.slug, p.price, p.mrp, p.stock, p.image_url, p.active
       FROM wishlist w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ? AND p.active = 1
       ORDER BY w.created_at DESC`
    )
    .all(userId);
  res.json(rows);
});

// Add to wishlist (auth required)
router.post('/', requireAuth, (req, res) => {
  const schema = z.object({ productId: z.number().int() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { productId } = parsed.data;
  const product = db.prepare('SELECT id FROM products WHERE id = ? AND active = 1').get(productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  try {
    db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user!.id, productId);
  } catch {
    return res.status(409).json({ error: 'Already in wishlist' });
  }
  res.status(201).json({ ok: true });
});

// Remove from wishlist (auth required)
router.delete('/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(req.user!.id, productId);
  res.json({ ok: true });
});

// Check if a product is in wishlist (auth required)
router.get('/check/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  const row = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user!.id, productId);
  res.json({ inWishlist: Boolean(row) });
});

export default router;
