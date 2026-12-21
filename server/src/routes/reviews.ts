import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Public: list active reviews for a product
router.get('/products/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  const rows = db
    .prepare(
      `SELECT * FROM reviews WHERE product_id = ? AND active = 1
       ORDER BY created_at DESC`
    )
    .all(productId) as Array<{
      id: number; product_id: number; user_id: number | null; user_name: string;
      rating: number; title: string; comment: string; active: number; created_at: string;
    }>;
  res.json(rows);
});

// Public: get aggregate rating for a product
router.get('/products/:productId/summary', (req, res) => {
  const productId = Number(req.params.productId);
  const row = db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(AVG(rating), 0) AS avg_rating
       FROM reviews WHERE product_id = ? AND active = 1`
    )
    .get(productId) as { count: number; avg_rating: number };
  res.json({ count: row.count, avg_rating: Math.round((row.avg_rating || 0) * 10) / 10 });
});

// Create a review (auth required)
const reviewSchema = z.object({
  productId: z.number().int(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(100),
  comment: z.string().min(1).max(2000)
});
router.post('/', requireAuth, (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { productId, rating, title, comment } = parsed.data;
  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const userId = req.user!.id;
  const userName = req.user!.name || req.user!.email;
  try {
    db.prepare(
      `INSERT INTO reviews (product_id, user_id, user_name, rating, title, comment)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(productId, userId, userName, rating, title, comment);
  } catch {
    return res.status(409).json({ error: 'You have already reviewed this product' });
  }
  res.status(201).json({ ok: true });
});

// Admin: list all reviews (incl. inactive)
router.get('/all', requireAuth, (req, res) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  const rows = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all();
  res.json(rows);
});

// Admin: toggle review active
router.patch('/:id/toggle', requireAuth, (req, res) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  const id = Number(req.params.id);
  const row = db.prepare('SELECT id FROM reviews WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Review not found' });
  const current = db.prepare('SELECT active FROM reviews WHERE id = ?').get(id) as { active: number };
  db.prepare('UPDATE reviews SET active = ? WHERE id = ?').run(current.active ? 0 : 1, id);
  res.json({ ok: true });
});

export default router;
