import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

// Dashboard summary
router.get('/stats', (_req, res) => {
  const customers = (db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'").get() as { c: number }).c;
  const orders = (db.prepare('SELECT COUNT(*) AS c FROM orders').get() as { c: number }).c;
  const revenue = (db.prepare("SELECT COALESCE(SUM(total), 0) AS t FROM orders WHERE payment_status = 'paid'").get() as { t: number }).t;
  const products = (db.prepare('SELECT COUNT(*) AS c FROM products').get() as { c: number }).c;
  const lowStock = (db.prepare('SELECT COUNT(*) AS c FROM products WHERE stock <= 10').get() as { c: number }).c;
  res.json({ customers, orders, revenue, products, lowStock });
});

// Customers list
router.get('/customers', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              COUNT(o.id) AS order_count, COALESCE(SUM(o.total), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id AND o.payment_status = 'paid'
       WHERE u.role = 'customer'
       GROUP BY u.id ORDER BY u.id DESC`
    )
    .all();
  res.json(rows);
});

export default router;
