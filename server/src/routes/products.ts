import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

type ProductRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  mrp: number;
  price: number;
  stock: number;
  dosage: string;
  usage_instructions: string;
  image_url: string;
  active: number;
  created_at: string;
};

function mapProduct(row: ProductRow) {
  return {
    ...row,
    active: Boolean(row.active),
    discount_percent: row.mrp > 0 ? Math.round(((row.mrp - row.price) / row.mrp) * 100) : 0
  };
}

// Public list (active only by default)
router.get('/', (req, res) => {
  const includeInactive = req.query.all === '1';
  const rows = includeInactive
    ? (db.prepare('SELECT * FROM products ORDER BY id ASC').all() as ProductRow[])
    : (db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY id ASC').all() as ProductRow[]);
  res.json(rows.map(mapProduct));
});

router.get('/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug) as
    | ProductRow
    | undefined;
  if (!row) return res.status(404).json({ error: 'Product not found' });
  res.json(mapProduct(row));
});

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  category: z.string().default('eye-drop'),
  description: z.string().default(''),
  mrp: z.number().nonnegative(),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  dosage: z.string().default(''),
  usage_instructions: z.string().default(''),
  image_url: z.string().default(''),
  active: z.boolean().default(true)
});

// Admin create
router.post('/', requireAuth, requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const p = parsed.data;
  const existing = db.prepare('SELECT id FROM products WHERE slug = ?').get(p.slug);
  if (existing) return res.status(409).json({ error: 'Slug already exists' });
  const result = db
    .prepare(
      `INSERT INTO products (name, slug, category, description, mrp, price, stock, dosage, usage_instructions, image_url, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.name, p.slug, p.category, p.description, p.mrp, p.price, p.stock,
      p.dosage, p.usage_instructions, p.image_url, p.active ? 1 : 0
    );
  const row = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as ProductRow;
  res.status(201).json(mapProduct(row));
});

// Admin update
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const merged = { ...existing, ...parsed.data };
  db.prepare(
    `UPDATE products SET name=?, slug=?, category=?, description=?, mrp=?, price=?, stock=?, dosage=?, usage_instructions=?, image_url=?, active=? WHERE id=?`
  ).run(
    merged.name, merged.slug, merged.category, merged.description, merged.mrp,
    merged.price, merged.stock, merged.dosage, merged.usage_instructions,
    merged.image_url, merged.active ? 1 : 0, id
  );
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow;
  res.json(mapProduct(row));
});

// Admin delete
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

export default router;
