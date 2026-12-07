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
export type OrderReport = {
  id: number;
  type: string;
  message: string;
  createdAt: string;
  resolvedAt: string | null;
};

const ORDER_REPORT_TYPES = [
  "not_received",
  "late",
  "missing_item",
  "wrong_item",
  "damaged",
  "quality",
  "payment",
  "other",
] as const;

export const ORDER_REPORT_LABELS: Record<string, string> = {
  not_received: "سفارش به دستم نرسیده",
  late: "تأخیر در دریافت سفارش",
  missing_item: "آیتمی از سفارش کم است",
  wrong_item: "سفارش اشتباه است",
  damaged: "سفارش آسیب‌دیده به دستم رسیده",
  quality: "مشکل کیفیت یا آماده‌سازی",
  payment: "مشکل پرداخت یا مبلغ",
  other: "سایر موارد",
};

export type StoredOrder = {
  id: number;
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
  estimatedMinutes: number | null;
  estimatedStartedAt: string | null;
  // پنجرهٔ تأیید تحویل (فقط برای ارسال با پیک)
  confirmMinutes: number | null;
  confirmStartedAt: string | null;
  extendCount: number;
  notReceivedAt: string | null;
  confirmedAt: string | null;
  items: { itemId: string; name: string; price: number; qty: number }[];
  // زمان هر تغییر وضعیت (فقط در صفحهٔ سفارش و جزئیات ادمین پر می‌شود؛ در لیست‌ها خالی است)
  events: OrderEvent[];
  reports: OrderReport[];
};

// code: کد کوتاه برای گفتن به رستوران (مثلاً H48271)
// token: رشته تصادفی و غیرقابل حدس برای آدرس صفحه سفارش، تا کسی نتواند سفارش دیگران را ببیند
function makeCode(): string {
  return `H${randomInt(10000, 100000)}`;
}

// زمان‌های پیشنهادی برآورد آماده‌سازی و تحویل (دقیقه)
export const ESTIMATED_TIME_CHOICES = [15, 30, 45, 60, 75, 90] as const;

// زمان‌های پیشنهادی پنجرهٔ تأیید تحویل (دقیقه)
export const CONFIRM_WINDOW_CHOICES = [15, 30, 45, 60, 75] as const;

function mapEta(o: Record<string, unknown>) {
  return {
    estimatedMinutes:
      o.estimated_minutes === null || o.estimated_minutes === undefined
        ? null
        : Number(o.estimated_minutes),
    estimatedStartedAt:
      o.estimated_started_at === null || o.estimated_started_at === undefined
        ? null
        : String(o.estimated_started_at),
  };
}

function mapConfirm(o: Record<string, unknown>) {
  return {
    confirmMinutes:
      o.confirm_minutes === null || o.confirm_minutes === undefined
        ? null
        : Number(o.confirm_minutes),
    confirmStartedAt:
      o.confirm_started_at === null || o.confirm_started_at === undefined
        ? null
        : String(o.confirm_started_at),
    extendCount: Number(o.extend_count ?? 0),
    notReceivedAt:
      o.not_received_at === null || o.not_received_at === undefined
        ? null
        : String(o.not_received_at),
    confirmedAt:
      o.confirmed_at === null || o.confirmed_at === undefined
        ? null
        : String(o.confirmed_at),
  };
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
    id: Number(o.id),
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
    ...mapEta(o),
    ...mapConfirm(o),
    items: items.rows.map((r) => ({
      itemId: String(r.item_id),
      name: String(r.name),
      price: Number(r.price),
      qty: Number(r.qty),
    })),
    events: await getEvents(Number(o.id)),
    reports: await getOrderReports(Number(o.id)),
  };
}

async function getOrderReports(orderId: number): Promise<OrderReport[]> {
  const c = await db();
  const res = await c.execute({
    sql: "SELECT id, report_type, message, created_at, resolved_at FROM order_reports WHERE order_id = ? ORDER BY id DESC",
    args: [orderId],
  });
  return res.rows.map((r) => ({
    id: Number(r.id),
    type: String(r.report_type),
    message: String(r.message ?? ""),
    createdAt: String(r.created_at),
    resolvedAt: r.resolved_at == null ? null : String(r.resolved_at),
  }));
}

export async function resolveOrderReport(orderId: number, reportId: number): Promise<boolean> {
  if (!Number.isInteger(orderId) || orderId < 1 || !Number.isInteger(reportId) || reportId < 1) return false;
  const c = await db();
  const res = await c.execute({
    sql: "UPDATE order_reports SET resolved_at = ? WHERE id = ? AND order_id = ? AND resolved_at IS NULL",
    args: [new Date().toISOString(), reportId, orderId],
  });
  return res.rowsAffected > 0;
}

export async function createOrderReport(
  token: string,
  type: string,
  message: string,
): Promise<boolean> {
  if (!/^[0-9a-f]{32}$/.test(token) || !ORDER_REPORT_TYPES.includes(type as (typeof ORDER_REPORT_TYPES)[number])) {
    return false;
  }
  const cleanMessage = message.trim().slice(0, 1000);
  if (cleanMessage.length < 3) return false;
  const c = await db();
  const order = await c.execute({
    sql: "SELECT id, status FROM orders WHERE token = ?",
    args: [token],
  });
  if (!order.rows.length || String(order.rows[0].status) === "cancelled") return false;
  await c.execute({
    sql: "INSERT INTO order_reports (order_id, report_type, message, created_at) VALUES (?, ?, ?, ?)",
    args: [Number(order.rows[0].id), type, cleanMessage, new Date().toISOString()],
  });
  return true;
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
    ...mapEta(o),
    ...mapConfirm(o),
    items,
    events: [],
    reports: [],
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
  order.reports = await getOrderReports(id);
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

export async function approveOrder(id: number, minutes: number): Promise<boolean> {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !ESTIMATED_TIME_CHOICES.includes(minutes as (typeof ESTIMATED_TIME_CHOICES)[number])
  ) {
    return false;
  }
  const c = await db();
  const tx = await c.transaction("write");
  const now = new Date().toISOString();
  try {
    const current = await tx.execute({
      sql: "SELECT status FROM orders WHERE id = ?",
      args: [id],
    });
    if (current.rows.length === 0 || String(current.rows[0].status) !== "new") {
      await tx.rollback();
      return false;
    }
    const updated = await tx.execute({
      sql: "UPDATE orders SET status = 'preparing', estimated_minutes = ?, estimated_started_at = ? WHERE id = ? AND status = 'new'",
      args: [minutes, now, id],
    });
    if (updated.rowsAffected === 0) {
      await tx.rollback();
      return false;
    }
    await tx.execute({
      sql: "INSERT INTO order_events (order_id, status, at) VALUES (?, 'preparing', ?)",
      args: [id, now],
    });
    await tx.commit();
    return true;
  } catch (error) {
    await tx.rollback().catch(() => {});
    throw error;
  } finally {
    tx.close();
  }
}

export async function updateOrderEstimate(id: number, minutes: number): Promise<boolean> {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !ESTIMATED_TIME_CHOICES.includes(minutes as (typeof ESTIMATED_TIME_CHOICES)[number])
  ) {
    return false;
  }
  const c = await db();
  const result = await c.execute({
    sql: "UPDATE orders SET estimated_minutes = ? WHERE id = ? AND estimated_started_at IS NOT NULL AND status NOT IN ('done', 'cancelled')",
    args: [minutes, id],
  });
  return result.rowsAffected > 0;
}

export async function setOrderStatus(id: number, status: string): Promise<void> {
  const c = await db();
  const cur = await c.execute({ sql: "SELECT status FROM orders WHERE id = ?", args: [id] });
  if (cur.rows.length === 0 || String(cur.rows[0].status) === status) return;
  // سفارش جدید فقط از مسیر تأیید همراه با ثبت زمان تخمینی قابل پذیرش است.
  if (String(cur.rows[0].status) === "new" && status !== "cancelled") return;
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

// ---------- پنجرهٔ تأیید تحویل ----------

// ادمین موقع «تحویل به پیک شد» زمان پنجره را انتخاب می‌کند و شمارندهٔ مشتری شروع می‌شود.
// مشتری می‌تواند «تحویل گرفتم» (پایان) یا بعد از پایان زمان «تحویل نگرفتم» (اعلام به رستوران) را بزند.
// ادمین می‌تواند هر چند بار زمان را تمدید کند (extend_count).

export async function startConfirmWindow(
  id: number,
  minutes: number,
): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE orders SET confirm_minutes = ?, confirm_started_at = ?, not_received_at = NULL WHERE id = ?",
    args: [minutes, new Date().toISOString(), id],
  });
}

export async function extendConfirmWindow(
  id: number,
  minutes: number,
): Promise<void> {
  const c = await db();
  const cur = await c.execute({
    sql: "SELECT confirm_minutes, confirm_started_at, extend_count FROM orders WHERE id = ?",
    args: [id],
  });
  if (cur.rows.length === 0) return;
  const row = cur.rows[0];
  if (row.confirm_minutes === null || row.confirm_started_at === null) return;
  // تمدید = زمان از حالا دوباره شمرده می‌شود و شمارندهٔ تمدید بالا می‌رود
  await c.execute({
    sql: "UPDATE orders SET confirm_minutes = ?, confirm_started_at = ?, extend_count = ?, not_received_at = NULL WHERE id = ?",
    args: [
      minutes,
      new Date().toISOString(),
      Number(row.extend_count) + 1,
      id,
    ],
  });
}

export async function markOrderNotReceived(id: number, token: string): Promise<boolean> {
  // شناسه و توکن باید متعلق به یک سفارش باشند؛ دانستن ID به‌تنهایی مجوز تغییر سفارش نیست.
  if (!Number.isInteger(id) || id < 1 || !/^[0-9a-f]{32}$/.test(token)) return false;
  const c = await db();
  const res = await c.execute({
    sql: `UPDATE orders SET not_received_at = ?
          WHERE id = ? AND token = ? AND confirm_minutes IS NOT NULL AND not_received_at IS NULL
            AND status NOT IN ('done', 'cancelled')
            AND CAST(strftime('%s', confirm_started_at) AS INTEGER) + confirm_minutes * 60 <= CAST(strftime('%s', 'now') AS INTEGER)`,
    args: [new Date().toISOString(), id, token],
  });
  return res.rowsAffected > 0;
}

export async function confirmOrderReceived(token: string): Promise<boolean> {
  const c = await db();
  if (!/^[0-9a-f]{32}$/.test(token)) return false;
  const res = await c.execute({
    sql: `UPDATE orders
          SET status = 'done', confirmed_at = ?, not_received_at = NULL
          WHERE token = ? AND status NOT IN ('done', 'cancelled')
            AND confirm_minutes IS NOT NULL AND not_received_at IS NULL`,
    args: [new Date().toISOString(), token],
  });
  if (res.rowsAffected === 0) return false;
  const idRes = await c.execute({
    sql: "SELECT id FROM orders WHERE token = ?",
    args: [token],
  });
  if (idRes.rows.length > 0) {
    await c.execute({
      sql: "INSERT INTO order_events (order_id, status, at) VALUES (?, 'done', ?)",
      args: [Number(idRes.rows[0].id), new Date().toISOString()],
    });
  }
  return true;
}

// برای هشدار پنل: سفارش‌های در مسیر که پنجره‌شان تمام شده و مشتری نزده است
export async function getUnconfirmedCount(): Promise<number> {
  const c = await db();
  const res = await c.execute(
    `SELECT COUNT(*) AS n FROM orders
     WHERE status = 'on_the_way' AND not_received_at IS NULL AND confirm_minutes IS NOT NULL
       AND CAST(strftime('%s', confirm_started_at) AS INTEGER) + confirm_minutes * 60 <= CAST(strftime('%s', 'now') AS INTEGER)`,
  );
  return Number(res.rows[0].n);
}

// سفارش‌هایی که مشتری «تحویل نگرفتم» زده و هنوز بسته نشده‌اند (مهم‌ترین هشدار پنل)
export async function getNotReceivedOrders(): Promise<{ id: number; code: string }[]> {
  const c = await db();
  const res = await c.execute(
    `SELECT id, code FROM orders
     WHERE not_received_at IS NOT NULL AND status NOT IN ('done', 'cancelled')
     ORDER BY not_received_at ASC`,
  );
  return res.rows.map((r) => ({ id: Number(r.id), code: String(r.code) }));
}

// برای هشدار سفارش جدید در پنل: شمارهٔ آخرین سفارش و تعداد سفارش‌های «جدید» که هنوز تأیید نشده‌اند
export async function getPollInfo(): Promise<{ newCount: number; lastId: number }> {
  const c = await db();
  const res = await c.execute(
    "SELECT COALESCE(MAX(id), 0) AS last_id, COALESCE(SUM(status = 'new'), 0) AS n FROM orders",
  );
  return { newCount: Number(res.rows[0].n), lastId: Number(res.rows[0].last_id) };
}
