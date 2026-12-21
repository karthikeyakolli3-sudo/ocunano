import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db, seedDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import contactRoutes from './routes/contact.js';
import { emailConfigured } from './email.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

seedDatabase();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'Dwaraka Medical Agencies', email: emailConfigured() });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`OcuNano API listening on http://0.0.0.0:${PORT}`);
});
