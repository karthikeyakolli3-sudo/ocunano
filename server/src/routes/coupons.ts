import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public: list active coupons
router.get('/', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM coupons WHERE active = 1
       ORDER BY CASE WHEN expires_at IS NULL THEN 1 ELSE 0 END DESC, expires_at ASC`
    )
    .all() as Array<{
      id: number; code: string; discount_percent: number; min_order: number;
      max_discount: number; active: number; expires_at: string | null;
    }>;
  const now = new Date().toISOString();
  res.json(rows.filter((c) => !c.expires_at || c.expires_at > now));
});

// Validate + apply a coupon code (public, no auth)
const applySchema = z.object({
  code: z.string().min(1),
  orderTotal: z.number().nonnegative()
});
router.post('/apply', (req, res) => {
  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { code, orderTotal } = parsed.data;
  const row = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(code) as
    | { id: number; code: string; discount_percent: number; min_order: number; max_discount: number; expires_at: string | null }
    | undefined;
  if (!row) return res.status(404).json({ error: 'Invalid coupon code' });
  if (row.expires_at && row.expires_at < new Date().toISOString()) {
    return res.status(400).json({ error: 'Coupon has expired' });
  }
  if (orderTotal < row.min_order) {
    return res.status(400).json({ error: `Minimum order of ₹${row.min_order} required` });
  }
  let discount = (orderTotal * row.discount_percent) / 100;
  if (row.max_discount > 0 && discount > row.max_discount) {
    discount = row.max_discount;
  }
  res.json({ code: row.code, discount_percent: row.discount_percent, discount: Math.round(discount * 100) / 100 });
});

// Admin: create coupon
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const schema = z.object({
    code: z.string().min(1),
    discount_percent: z.number().min(0).max(100),
    min_order: z.number().nonnegative().default(0),
    max_discount: z.number().nonnegative().default(0),
    expires_at: z.string().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { code, discount_percent, min_order, max_discount, expires_at } = parsed.data;
  try {
    db.prepare(
      `INSERT INTO coupons (code, discount_percent, min_order, max_discount, expires_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(code, discount_percent, min_order, max_discount, expires_at ?? null);
  } catch {
    return res.status(409).json({ error: 'Coupon code already exists' });
  }
  res.status(201).json({ ok: true, code });
});

// Admin: list all coupons (incl. inactive)
router.get('/all', requireAuth, requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
  res.json(rows);
});

// Admin: toggle coupon active
router.patch('/:id/toggle', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT id FROM coupons WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Coupon not found' });
  const current = db.prepare('SELECT active FROM coupons WHERE id = ?').get(id) as { active: number };
  db.prepare('UPDATE coupons SET active = ? WHERE id = ?').run(current.active ? 0 : 1, id);
  res.json({ ok: true });
});

export default router;
