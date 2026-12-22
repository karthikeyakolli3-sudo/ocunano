import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import crypto from 'crypto';
import { db } from '../db.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { sendContactMessage, sendPasswordReset, sendVerificationEmail } from '../email.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { name, email, password } = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, email_verified) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, hash, 'customer', 0);
  const userId = Number(result.lastInsertRowid);

  // Create email verification token (expires in 24 hours)
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES (?, ?, ?)').run(userId, token, expiresAt);

  const baseUrl = process.env.BASE_URL || (process.env.RENDER_EXTERNAL_URL ? `https://${process.env.RENDER_EXTERNAL_URL}` : 'http://localhost:4000');
  await sendVerificationEmail(email, token, baseUrl).catch(() => {});

  res.status(201).json({
    message: 'Account created. Please verify your email address before signing in.',
    email
  });
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { email, password } = parsed.data;
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | { id: number; name: string; email: string; password_hash: string; role: string }
    | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = signToken(user);
  res.json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Forgot password — public, sends a reset token by email (best-effort)
router.post('/forgot-password', (req, res) => {
  const schema = z.object({ email: z.string().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { email } = parsed.data;
  const row = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!row) {
    // Don't reveal whether the email exists
    return res.json({ ok: true });
  }
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
  db.prepare('INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)').run(email, token, expiresAt);
  const baseUrl = process.env.BASE_URL || (process.env.RENDER_EXTERNAL_URL ? `https://${process.env.RENDER_EXTERNAL_URL}` : 'http://localhost:4000');
  sendPasswordReset(email, token, baseUrl).catch(() => {});
  res.json({ ok: true });
});

// Reset password — public, requires valid token
router.post('/reset-password', (req, res) => {
  const schema = z.object({
    token: z.string().min(1),
    password: z.string().min(6)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }
  const { token, password } = parsed.data;
  const row = db.prepare('SELECT * FROM password_resets WHERE token = ? AND used = 0 AND expires_at > datetime(\'now\')').get(token) as
    | { id: number; email: string; used: number }
    | undefined;
  if (!row) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(row.email) as { id: number } | undefined;
  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, user.id);
  db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

// Verify email — public, requires valid verification token
router.get('/verify/:token', (req, res) => {
  const { token } = req.params;
  const row = db.prepare('SELECT * FROM email_verification_tokens WHERE token = ? AND used = 0 AND expires_at > datetime(\'now\')').get(token) as
    | { id: number; user_id: number; used: number }
    | undefined;
  if (!row) {
    return res.status(400).json({ error: 'Invalid or expired verification token' });
  }
  db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(row.user_id);
  db.prepare('UPDATE email_verification_tokens SET used = 1 WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

export default router;
