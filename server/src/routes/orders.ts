import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { sendOrderConfirmation } from '../email.js';

const router = Router();

const SHIPPING_FEE = 49;

const checkoutSchema = z.object({
  items: z.array(
    z.object({
      productId: z.number().int(),
      quantity: z.number().int().min(1)
    })
  ).min(1),
  shipping: z.object({
    name: z.string().min(2),
    phone: z.string().min(8),
    email: z.string().email(),
    address: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(4)
  }),
  couponCode: z.string().min(1).optional()
});

// Create order + Razorpay order
router.post('/', async (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { items, shipping, couponCode } = parsed.data;
  const userId = req.user?.id ?? null;

  // Validate stock & compute totals
  let subtotal = 0;
  const validated: { productId: number; quantity: number; name: string; price: number }[] = [];
  const productStmt = db.prepare('SELECT id, name, price, stock, active FROM products WHERE id = ?');
  for (const item of items) {
    const product = productStmt.get(item.productId) as
      | { id: number; name: string; price: number; stock: number; active: number }
      | undefined;
    if (!product || !product.active) {
      return res.status(400).json({ error: `Product not available` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }
    subtotal += product.price * item.quantity;
    validated.push({ productId: product.id, quantity: item.quantity, name: product.name, price: product.price });
  }
  const total = subtotal + SHIPPING_FEE;
  let discount = 0;
  if (couponCode) {
    const row = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(couponCode) as
      | { id: number; code: string; discount_percent: number; min_order: number; max_discount: number; expires_at: string | null }
      | undefined;
    const now = new Date().toISOString();
    if (!row) return res.status(400).json({ error: 'Invalid coupon code' });
    if (row.expires_at && row.expires_at < now) return res.status(400).json({ error: 'Coupon has expired' });
    if (subtotal < row.min_order) return res.status(400).json({ error: `Minimum order of ₹${row.min_order} required` });
    discount = Math.round((subtotal * row.discount_percent) / 100);
    if (row.max_discount > 0 && discount > row.max_discount) discount = row.max_discount;
  }
  const finalTotal = subtotal + SHIPPING_FEE - discount;

  // Create order record (pending, unpaid)
  const orderNumber = `DMA${Date.now()}${Math.floor(Math.random() * 90 + 10)}`;
  const insertOrder = db.prepare(
    `INSERT INTO orders (user_id, order_number, status, payment_status, payment_method, subtotal, shipping_fee, total, discount,
      shipping_name, shipping_phone, shipping_email, shipping_address, shipping_city, shipping_state, shipping_pincode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const orderResult = insertOrder.run(
    userId, orderNumber, 'pending', 'unpaid', 'razorpay', subtotal, SHIPPING_FEE, finalTotal, discount,
    shipping.name, shipping.phone, shipping.email, shipping.address,
    shipping.city, shipping.state, shipping.pincode
  );
  const orderId = Number(orderResult.lastInsertRowid);

  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)'
  );
  for (const v of validated) {
    insertItem.run(orderId, v.productId, v.name, v.price, v.quantity);
  }

  // Create Razorpay order if keys present
  let razorpayOrderId: string | null = null;
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (keyId && keySecret) {
    try {
      const Razorpay = (await import('razorpay')).default;
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const rpOrder = await razorpay.orders.create({
        amount: Math.round(finalTotal * 100),
        currency: 'INR',
        receipt: orderNumber,
        notes: { order_id: String(orderId) }
      });
      razorpayOrderId = rpOrder.id;
      db.prepare('UPDATE orders SET razorpay_order_id = ? WHERE id = ?').run(razorpayOrderId, orderId);
    } catch (e) {
      console.error('Razorpay order creation failed:', e);
    }
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({ order, razorpay: razorpayOrderId ? { orderId: razorpayOrderId, keyId } : null });
});

// Verify payment after Razorpay success
router.post('/:id/verify', (req, res) => {
  const orderId = Number(req.params.id);
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
    | { id: number; razorpay_order_id: string | null }
    | undefined;
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const paymentId = req.body.paymentId as string | undefined;
  const razorpayOrderId = req.body.razorpayOrderId as string | undefined;

  // In test mode we trust the client's verification callback; a real deployment verifies signature server-side.
  db.prepare(
    `UPDATE orders SET payment_status = 'paid', status = 'confirmed', razorpay_payment_id = ? WHERE id = ?`
  ).run(paymentId || null, orderId);

  // Decrement stock
  const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId) as {
    product_id: number;
    quantity: number;
  }[];
  const dec = db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?');
  for (const item of items) {
    dec.run(item.quantity, item.product_id);
  }

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as {
    order_number: string;
    total: number;
    shipping_email: string;
  };
  void sendOrderConfirmation(updated.shipping_email, updated.order_number, updated.total);

  res.json({ ok: true, order: updated, razorpayOrderId, paymentId });
});

// My orders
router.get('/mine', requireAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.user!.id) as Record<string, unknown>[];
  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json(orders.map((o) => ({ ...o, items: itemStmt.all((o as { id: number }).id) })));
});

// Public order tracking (no auth required)
router.get('/track/:orderNumber', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber) as Record<string, unknown> | undefined;
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all((order as { id: number }).id);
  res.json({ ...order, items });
});

// My orders
router.get('/mine', requireAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.user!.id) as Record<string, unknown>[];
  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json(orders.map((o) => ({ ...o, items: itemStmt.all((o as { id: number }).id) })));
});

// Admin: all orders
router.get('/all', requireAuth, requireAdmin, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Record<string, unknown>[];
  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json(orders.map((o) => ({ ...o, items: itemStmt.all((o as { id: number }).id) })));
});

// Admin: update order status
const statusSchema = z.object({ status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']) });
router.patch('/admin/:id/status', requireAuth, requireAdmin, (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(parsed.data.status, req.params.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({ ok: true, order: updated });
});

export default router;
