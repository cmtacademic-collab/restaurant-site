// اتصال به دیتابیس SQLite. فایل دیتابیس خودکار در db/restaurant.db ساخته می‌شود.
// فقط در سمت سرور استفاده شود. برای تغییر مسیر می‌توان DATABASE_URL را در .env گذاشت.

import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { menu as seedMenu } from "@/data/menu";

let client: Client | null = null;
let ready: Promise<void> | null = null;

function getClient(): Client {
  if (!client) {
    let url = process.env.DATABASE_URL;
    const authToken = process.env.DATABASE_AUTH_TOKEN;

    // در محیط production فقط دیتابیس میزبانی‌شده و دائمی مجاز است.
    if (!url && process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL is required in production. Configure a persistent Turso database.");
    }

    if (!url) {
      mkdirSync("db", { recursive: true });
      url = "file:./db/restaurant.db";
    }

    const isRemote = url.startsWith("libsql://") || url.startsWith("https://");
    if (process.env.NODE_ENV === "production" && !isRemote) {
      throw new Error("Production requires a remote persistent libSQL/Turso DATABASE_URL.");
    }
    if (isRemote && !authToken) {
      throw new Error("DATABASE_AUTH_TOKEN is required for a remote libSQL/Turso database.");
    }

    client = createClient({ url, ...(authToken ? { authToken } : {}) });
  }
  return client;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    token TEXT NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    type TEXT NOT NULL,
    address TEXT,
    note TEXT,
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    total INTEGER NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'cod',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL,
    estimated_minutes INTEGER,
    estimated_started_at TEXT,
    confirm_minutes INTEGER,
    confirm_started_at TEXT,
    extend_count INTEGER NOT NULL DEFAULT 0,
    not_received_at TEXT,
    confirmed_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    item_id TEXT NOT NULL,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    qty INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS menu_items (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL REFERENCES categories(id),
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    emoji TEXT NOT NULL DEFAULT '🍽️',
    image TEXT,
    popular INTEGER NOT NULL DEFAULT 0,
    available INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  // تاریخچهٔ زمان هر تغییر وضعیت سفارش (برای سنجش سرعت آشپزخانه و پیک، و بعداً CRM)
  `CREATE TABLE IF NOT EXISTS order_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    status TEXT NOT NULL,
    at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS order_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    report_type TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    resolved_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_events_order ON order_events(order_id)`,
  `CREATE INDEX IF NOT EXISTS idx_menu_items_cat ON menu_items(category_id)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id)`,
];

// ستون‌های پنجرهٔ تأیید تحویل برای دیتابیس‌های ساخته‌شده قبل از این قابلیت
async function ensureOrderColumns(c: Client) {
  for (const col of [
    "estimated_minutes INTEGER",
    "estimated_started_at TEXT",
    "confirm_minutes INTEGER",
    "confirm_started_at TEXT",
    "extend_count INTEGER NOT NULL DEFAULT 0",
    "not_received_at TEXT",
    "confirmed_at TEXT",
  ]) {
    try {
      await c.execute(`ALTER TABLE orders ADD COLUMN ${col}`);
    } catch {
      // ستون از قبل وجود دارد
    }
  }
}

// اولین بار که جدول منو خالی است، منوی نمونهٔ data/menu.ts به دیتابیس منتقل می‌شود.
async function seedMenuIfEmpty(c: Client) {
  const count = await c.execute("SELECT COUNT(*) AS n FROM categories");
  if (Number(count.rows[0].n) > 0) return;

  const stmts = seedMenu.flatMap((cat, ci) => [
    {
      sql: "INSERT INTO categories (id, title, sort) VALUES (?, ?, ?)",
      args: [cat.id, cat.title, (ci + 1) * 10],
    },
    ...cat.items.map((it, ii) => ({
      sql: `INSERT INTO menu_items
        (id, category_id, name, description, price, emoji, image, popular, available, sort)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        it.id,
        cat.id,
        it.name,
        it.description,
        it.price,
        it.emoji,
        it.image ?? null,
        it.popular ? 1 : 0,
        it.available === false ? 0 : 1,
        (ii + 1) * 10,
      ],
    })),
  ]);
  await c.batch(stmts, "write");
}

export async function db(): Promise<Client> {
  const c = getClient();
  ready ??= c
    .batch(SCHEMA, "write")
    .then(() => seedMenuIfEmpty(c))
    .then(() => ensureOrderColumns(c))
    .catch((err) => {
      ready = null; // اگر خطا شد دفعهٔ بعد دوباره تلاش شود
      throw err;
    });
  await ready;
  return c;
}
