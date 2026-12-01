// ثبت و خواندن سفارش‌ها. فقط در سمت سرور استفاده شود.

import { randomBytes, randomInt } from "node:crypto";
import { db } from "./db";
import type { OrderType, PricedItem } from "./pricing";

export type NewOrder = {
  name: string;
  phone: string;
  type: OrderType;
  address: string | null;
  note: string | null;
  items: PricedItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export type StoredOrder = {
  code: string;
  customerName: string;
  customerPhone: string;
  type: string;
  address: string | null;
  note: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: { itemId: string; name: string; price: number; qty: number }[];
};

// code: کد کوتاه برای گفتن به رستوران (مثلاً H48271)
// token: رشته تصادفی و غیرقابل حدس برای آدرس صفحه سفارش، تا کسی نتواند سفارش دیگران را ببیند
function makeCode(): string {
  return `H${randomInt(10000, 100000)}`;
}

export async function createOrder(
  order: NewOrder,
): Promise<{ code: string; token: string }> {
  const c = await db();
  const now = new Date().toISOString();

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = makeCode();
    const token = randomBytes(16).toString("hex");
    const tx = await c.transaction("write");
    try {
      await tx.execute({
        sql: `INSERT INTO customers (phone, name, created_at) VALUES (?, ?, ?)
              ON CONFLICT(phone) DO UPDATE SET name = excluded.name`,
        args: [order.phone, order.name, now],
      });
      const cust = await tx.execute({
        sql: "SELECT id FROM customers WHERE phone = ?",
        args: [order.phone],
      });
      const customerId = Number(cust.rows[0].id);

      const inserted = await tx.execute({
        sql: `INSERT INTO orders
          (code, token, customer_id, customer_name, customer_phone, type, address, note,
           subtotal, delivery_fee, total, payment_method, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'cod', 'new', ?)`,
        args: [
          code,
          token,
          customerId,
          order.name,
          order.phone,
          order.type,
          order.address,
          order.note,
          order.subtotal,
          order.deliveryFee,
          order.total,
          now,
        ],
      });
      const orderId = Number(inserted.lastInsertRowid);

      for (const it of order.items) {
        await tx.execute({
          sql: `INSERT INTO order_items (order_id, item_id, name, price, qty)
                VALUES (?, ?, ?, ?, ?)`,
          args: [orderId, it.id, it.name, it.price, it.qty],
        });
      }
      await tx.commit();
      return { code, token };
    } catch (err) {
      await tx.rollback().catch(() => {});
      // اگر کد تکراری بود دوباره با کد دیگر تلاش می‌کنیم
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("UNIQUE") && msg.includes("orders.code")) continue;
      throw err;
    } finally {
      tx.close();
    }
  }
  throw new Error("could not generate a unique order code");
}

export async function getOrderByToken(token: string): Promise<StoredOrder | null> {
  if (!/^[0-9a-f]{32}$/.test(token)) return null;
  const c = await db();
  const res = await c.execute({
    sql: "SELECT * FROM orders WHERE token = ?",
    args: [token],
  });
  if (res.rows.length === 0) return null;
  const o = res.rows[0];

  const items = await c.execute({
    sql: "SELECT item_id, name, price, qty FROM order_items WHERE order_id = ? ORDER BY id",
    args: [Number(o.id)],
  });

  return {
    code: String(o.code),
    customerName: String(o.customer_name),
    customerPhone: String(o.customer_phone),
    type: String(o.type),
    address: o.address === null ? null : String(o.address),
    note: o.note === null ? null : String(o.note),
    subtotal: Number(o.subtotal),
    deliveryFee: Number(o.delivery_fee),
    total: Number(o.total),
    paymentMethod: String(o.payment_method),
    status: String(o.status),
    createdAt: String(o.created_at),
    items: items.rows.map((r) => ({
      itemId: String(r.item_id),
      name: String(r.name),
      price: Number(r.price),
      qty: Number(r.qty),
    })),
  };
}
