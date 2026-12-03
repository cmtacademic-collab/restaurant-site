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

export type OrderEvent = { status: string; at: string };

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
  // زمان هر تغییر وضعیت (فقط در صفحهٔ سفارش و جزئیات ادمین پر می‌شود؛ در لیست‌ها خالی است)
  events: OrderEvent[];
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
      await tx.execute({
        sql: "INSERT INTO order_events (order_id, status, at) VALUES (?, 'new', ?)",
        args: [orderId, now],
      });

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
    events: await getEvents(Number(o.id)),
  };
}

async function getEvents(orderId: number): Promise<OrderEvent[]> {
  const c = await db();
  const res = await c.execute({
    sql: "SELECT status, at FROM order_events WHERE order_id = ? ORDER BY id",
    args: [orderId],
  });
  return res.rows.map((r) => ({ status: String(r.status), at: String(r.at) }));
}

// ---------- پنل ادمین ----------

export type AdminOrder = StoredOrder & {
  id: number;
  token: string;
  itemCount: number;
};

export type OrderFilter = "active" | "done" | "cancelled" | "all";

const FILTER_SQL: Record<OrderFilter, string> = {
  active: "WHERE status IN ('new', 'preparing', 'on_the_way')",
  done: "WHERE status = 'done'",
  cancelled: "WHERE status = 'cancelled'",
  all: "",
};

function mapOrder(o: Record<string, unknown>, items: AdminOrder["items"]): AdminOrder {
  return {
    id: Number(o.id),
    token: String(o.token),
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
    items,
    events: [],
    itemCount: items.reduce((s, i) => s + i.qty, 0),
  };
}

export async function listAdminOrders(filter: OrderFilter, limit = 100): Promise<AdminOrder[]> {
  const c = await db();
  // فعال‌ها قدیمی‌ترین اول (اولویت با سفارشی است که بیشتر منتظر مانده)، بقیه جدیدترین اول
  const order = filter === "active" ? "ORDER BY id ASC" : "ORDER BY id DESC";
  const res = await c.execute({
    sql: `SELECT * FROM orders ${FILTER_SQL[filter]} ${order} LIMIT ?`,
    args: [limit],
  });
  if (res.rows.length === 0) return [];

  const ids = res.rows.map((o) => Number(o.id));
  const itemsRes = await c.execute({
    sql: `SELECT order_id, item_id, name, price, qty FROM order_items
          WHERE order_id IN (${ids.map(() => "?").join(",")}) ORDER BY id`,
    args: ids,
  });
  const byOrder = new Map<number, AdminOrder["items"]>();
  for (const r of itemsRes.rows) {
    const list = byOrder.get(Number(r.order_id)) ?? [];
    list.push({
      itemId: String(r.item_id),
      name: String(r.name),
      price: Number(r.price),
      qty: Number(r.qty),
    });
    byOrder.set(Number(r.order_id), list);
  }
  return res.rows.map((o) => mapOrder(o, byOrder.get(Number(o.id)) ?? []));
}

export async function getAdminOrder(id: number): Promise<AdminOrder | null> {
  if (!Number.isInteger(id) || id < 1) return null;
  const c = await db();
  const res = await c.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  if (res.rows.length === 0) return null;
  const items = await c.execute({
    sql: "SELECT item_id, name, price, qty FROM order_items WHERE order_id = ? ORDER BY id",
    args: [id],
  });
  const order = mapOrder(
    res.rows[0],
    items.rows.map((r) => ({
      itemId: String(r.item_id),
      name: String(r.name),
      price: Number(r.price),
      qty: Number(r.qty),
    })),
  );
  order.events = await getEvents(id);
  return order;
}

export async function getOrderCounts(): Promise<Record<OrderFilter, number>> {
  const c = await db();
  const res = await c.execute("SELECT status, COUNT(*) AS n FROM orders GROUP BY status");
  const by: Record<string, number> = {};
  for (const r of res.rows) by[String(r.status)] = Number(r.n);
  const sum = Object.values(by).reduce((a, b) => a + b, 0);
  return {
    active: (by.new ?? 0) + (by.preparing ?? 0) + (by.on_the_way ?? 0),
    done: by.done ?? 0,
    cancelled: by.cancelled ?? 0,
    all: sum,
  };
}

export async function setOrderStatus(id: number, status: string): Promise<void> {
  const c = await db();
  const cur = await c.execute({ sql: "SELECT status FROM orders WHERE id = ?", args: [id] });
  if (cur.rows.length === 0 || String(cur.rows[0].status) === status) return;
  await c.batch(
    [
      { sql: "UPDATE orders SET status = ? WHERE id = ?", args: [status, id] },
      {
        sql: "INSERT INTO order_events (order_id, status, at) VALUES (?, ?, ?)",
        args: [id, status, new Date().toISOString()],
      },
    ],
    "write",
  );
}

// برای هشدار سفارش جدید در پنل: شمارهٔ آخرین سفارش و تعداد سفارش‌های «جدید» که هنوز تأیید نشده‌اند
export async function getPollInfo(): Promise<{ newCount: number; lastId: number }> {
  const c = await db();
  const res = await c.execute(
    "SELECT COALESCE(MAX(id), 0) AS last_id, COALESCE(SUM(status = 'new'), 0) AS n FROM orders",
  );
  return { newCount: Number(res.rows[0].n), lastId: Number(res.rows[0].last_id) };
}
