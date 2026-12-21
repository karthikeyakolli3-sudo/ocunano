import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'data');
mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(join(dataDir, 'ocunano.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    email_verified INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'eye-drop',
    description TEXT NOT NULL DEFAULT '',
    mrp REAL NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    dosage TEXT NOT NULL DEFAULT '',
    usage_instructions TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    order_number TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    payment_method TEXT NOT NULL DEFAULT 'razorpay',
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    subtotal REAL NOT NULL,
    discount REAL NOT NULL DEFAULT 0,
    shipping_fee REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    shipping_name TEXT NOT NULL,
    shipping_phone TEXT NOT NULL,
    shipping_email TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_city TEXT NOT NULL,
    shipping_state TEXT NOT NULL,
    shipping_pincode TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    discount_percent REAL NOT NULL DEFAULT 0,
    min_order REAL NOT NULL DEFAULT 0,
    max_discount REAL NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    expires_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    user_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT NOT NULL DEFAULT '',
    comment TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(product_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, product_id)
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function seedDatabase() {
  const userCount = (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c;
  if (userCount === 0) {
    const passwordHash = bcrypt.hashSync('Naresh@15', 10);
    db.prepare('INSERT INTO users (name, email, password_hash, role, email_verified) VALUES (?, ?, ?, ?, ?)').run(
      'Admin',
      'k.naresh9619@gmail.com',
      passwordHash,
      'admin',
      1
    );
    console.log('Seeded admin user: k.naresh9619@gmail.com / Naresh@15');
  }

  const productCount = (db.prepare('SELECT COUNT(*) AS c FROM products').get() as { c: number }).c;
  if (productCount === 0) {
    const seedProducts = [
      {
        name: 'Daily Hydrate',
        slug: 'daily-hydrate',
        category: 'eye-drop',
        description: 'Gentle daily moisturizing eye drops for persistent dryness and screen fatigue.',
        mrp: 32,
        price: 24,
        stock: 120,
        dosage: '1 drop per eye, 2-3 times daily',
        usage_instructions: 'Instill one drop into each eye as needed. Safe for daily use.',
        image_url: '',
        active: 1
      },
      {
        name: 'Night Repair',
        slug: 'night-repair',
        category: 'eye-drop',
        description: 'Overnight restorative formula that supports natural tear film recovery while you sleep.',
        mrp: 42,
        price: 32,
        stock: 80,
        dosage: '1 drop per eye before bedtime',
        usage_instructions: 'Apply one drop to each eye just before sleep.',
        image_url: '',
        active: 1
      },
      {
        name: 'Digital Relief',
        slug: 'digital-relief',
        category: 'eye-drop',
        description: 'Targeted relief for digital eye strain from screens, blue light and long focus sessions.',
        mrp: 38,
        price: 28,
        stock: 150,
        dosage: '1 drop per eye, up to 4 times daily',
        usage_instructions: 'Use whenever experiencing screen-related dryness or strain.',
        image_url: '',
        active: 1
      },
      {
        name: 'Advanced Dry Eye Therapy',
        slug: 'advanced-dry-eye-therapy',
        category: 'eye-drop',
        description: 'Clinical-strength dry eye therapy for moderate to severe dryness.',
        mrp: 55,
        price: 42,
        stock: 60,
        dosage: '1 drop per eye, 2-4 times daily',
        usage_instructions: 'Instill one drop per eye as directed by your clinician.',
        image_url: '',
        active: 1
      }
    ];
    const insert = db.prepare(
      `INSERT INTO products (name, slug, category, description, mrp, price, stock, dosage, usage_instructions, image_url, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of seedProducts) {
      insert.run(
        p.name, p.slug, p.category, p.description, p.mrp, p.price, p.stock,
        p.dosage, p.usage_instructions, p.image_url, p.active
      );
    }
    console.log(`Seeded ${seedProducts.length} products`);
  }

  const couponCount = (db.prepare('SELECT COUNT(*) AS c FROM coupons').get() as { c: number }).c;
  if (couponCount === 0) {
    const insertCoupon = db.prepare(
      `INSERT INTO coupons (code, discount_percent, min_order, max_discount, active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const coupons = [
      ['SAVE10', 10, 200, 100, 1, null],
      ['WELCOME20', 20, 300, 150, 1, null],
      ['EYECARE15', 15, 150, 75, 1, null],
    ];
    for (const c of coupons) {
      insertCoupon.run(...c);
    }
    console.log(`Seeded ${coupons.length} coupons`);
  }
}
