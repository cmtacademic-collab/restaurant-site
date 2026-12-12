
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
  confirmMinutes: number | null;
  confirmStartedAt: string | null;
  extendCount: number;
  notReceivedAt: string | null;
  confirmedAt: string | null;
  items: { itemId: string; name: string; price: number; qty: number }[];
  events: OrderEvent[];
  reports: OrderReport[];\n  review: { rating: number; message: string; createdAt: string } | null;
};

function makeCode(): string {
  return `H${randomInt(10000, 100000)}`;
}

export const ESTIMATED_TIME_CHOICES = [15, 30, 45, 60, 75, 90] as const;
export const CONFIRM_WINDOW_CHOICES = [15, 30, 45, 60, 75] as const;

function mapEta(o: Record<string, unknown>) {
  return {
    estimatedMinutes:
      o.estimated_minutes == null ? null : Number(o.estimated_minutes),
    estimatedStartedAt:
      o.estimated_started_at == null ? null : String(o.estimated_started_at),
  };
}

function mapConfirm(o: Record<string, unknown>) {
  return {
    confirmMinutes:
      o.confirm_minutes == null ? null : Number(o.confirm_minutes),
    confirmStartedAt:
      o.confirm_started_at == null ? null : String(o.confirm_started_at),
    extendCount: Number(o.extend_count ?? 0),
    notReceivedAt:
      o.not_received_at == null ? null : String(o.not_received_at),
    confirmedAt: o.confirmed_at == null ? null : String(o.confirmed_at),
  };
}

function isUniqueOrderCodeError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const pgError = error as { code?: string; constraint?: string };

  return (
    pgError.code === "23505" &&
    pgError.constraint === "orders_code_key"
  );
}

export async function createOrder(
  order: NewOrder,
): Promise<{ code: string; token: string }> {
  const pool = await db();
  const now = new Date().toISOString();

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = makeCode();
    const token = randomBytes(16).toString("hex");
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const customer = await client.query<{ id: number }>(
        `INSERT INTO customers (phone, name, created_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (phone)
         DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [order.phone, order.name, now],
      );

      const customerId = Number(customer.rows[0].id);

      const inserted = await client.query<{ id: number }>(
        `INSERT INTO orders
          (code, token, customer_id, customer_name, customer_phone, type,
           address, note, subtotal, delivery_fee, total, payment_method,
           status, created_at)
         VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'cod', 'new', $12)
         RETURNING id`,
        [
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
      );

      const orderId = Number(inserted.rows[0].id);

      await client.query(
        `INSERT INTO order_events (order_id, status, at)
         VALUES ($1, 'new', $2)`,
        [orderId, now],
      );

      for (const item of order.items) {
        await client.query(
          `INSERT INTO order_items (order_id, item_id, name, price, qty)
           VALUES ($1, $2, $3, $4, $5)`,
          [orderId, item.id, item.name, item.price, item.qty],
        );
      }

      await client.query("COMMIT");
      return { code, token };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});

      if (isUniqueOrderCodeError(error)) continue;

      throw error;
    } finally {
      client.release();
    }
  }

  throw new Error("could not generate a unique order code");
}

export async function getOrderByToken(
  token: string,
): Promise<StoredOrder | null> {
  if (!/^[0-9a-f]{32}$/.test(token)) return null;

  const c = await db();
  const res = await c.query(
    "SELECT * FROM orders WHERE token = $1",
    [token],
  );

  if (res.rows.length === 0) return null;

  const o = res.rows[0];

  const items = await c.query(
    `SELECT item_id, name, price, qty
     FROM order_items WHERE order_id = $1 ORDER BY id`,
    [Number(o.id)],
  );

  return {
    id: Number(o.id),
    code: String(o.code),
    customerName: String(o.customer_name),
    customerPhone: String(o.customer_phone),
    type: String(o.type),
    address: o.address == null ? null : String(o.address),
    note: o.note == null ? null : String(o.note),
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
    reports: await getOrderReports(Number(o.id)),\n    review: await getOrderReview(Number(o.id)),
  };
}

export async function getOrderReview(orderId: number): Promise<{ rating: number; message: string; createdAt: string } | null> {
  const c = await db();
  const result = await c.query(
    "SELECT rating, message, created_at FROM order_reviews WHERE order_id = $1",
    [orderId],
  );
  if (!result.rows.length) return null;
  return {
    rating: Number(result.rows[0].rating),
    message: String(result.rows[0].message ?? ""),
    createdAt: String(result.rows[0].created_at),
  };
}

export async function saveOrderReview(token: string, rating: number, message: string): Promise<boolean> {
  if (!/^[0-9a-f]{32}$/.test(token) || !Number.isInteger(rating) || rating < 1 || rating > 5) return false;
  const cleanMessage = message.trim().slice(0, 1000);
  if (cleanMessage.length > 1000) return false;
  const c = await db();
  const order = await c.query("SELECT id, status FROM orders WHERE token = $1", [token]);
  if (!order.rows.length || String(order.rows[0].status) !== "done") return false;
  await c.query(
    `INSERT INTO order_reviews (order_id, rating, message, created_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (order_id) DO UPDATE
     SET rating = EXCLUDED.rating, message = EXCLUDED.message, created_at = EXCLUDED.created_at`,
    [Number(order.rows[0].id), rating, cleanMessage, new Date().toISOString()],
  );
  return true;
}

async function getOrderReports(orderId: number): Promise<OrderReport[]> {
  const c = await db();

  const res = await c.query(
    `SELECT id, report_type, message, created_at, resolved_at
     FROM order_reports WHERE order_id = $1 ORDER BY id DESC`,
    [orderId],
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    type: String(r.report_type),
    message: String(r.message ?? ""),
    createdAt: String(r.created_at),
    resolvedAt: r.resolved_at == null ? null : String(r.resolved_at),
  }));
}

export async function resolveOrderReport(
  orderId: number,
  reportId: number,
): Promise<boolean> {
  if (
    !Number.isInteger(orderId) ||
    orderId < 1 ||
    !Number.isInteger(reportId) ||
    reportId < 1
  ) {
    return false;
  }

  const c = await db();

  const res = await c.query(
    `UPDATE order_reports
     SET resolved_at = $1
     WHERE id = $2 AND order_id = $3 AND resolved_at IS NULL`,
    [new Date().toISOString(), reportId, orderId],
  );

  return (res.rowCount ?? 0) > 0;
}

export async function createOrderReport(
  token: string,
  type: string,
  message: string,
): Promise<boolean> {
  if (
    !/^[0-9a-f]{32}$/.test(token) ||
    !ORDER_REPORT_TYPES.includes(type as (typeof ORDER_REPORT_TYPES)[number])
  ) {
    return false;
  }

  const cleanMessage = message.trim().slice(0, 1000);
  if (cleanMessage.length < 3) return false;

  const c = await db();

  const order = await c.query(
    "SELECT id, status FROM orders WHERE token = $1",
    [token],
  );

  if (
    !order.rows.length ||
    String(order.rows[0].status) === "cancelled"
  ) {
    return false;
  }

  await c.query(
    `INSERT INTO order_reports
     (order_id, report_type, message, created_at)
     VALUES ($1, $2, $3, $4)`,
    [
      Number(order.rows[0].id),
      type,
      cleanMessage,
      new Date().toISOString(),
    ],
  );

  return true;
}

async function getEvents(orderId: number): Promise<OrderEvent[]> {
  const c = await db();

  const res = await c.query(
    `SELECT status, at FROM order_events
     WHERE order_id = $1 ORDER BY id`,
    [orderId],
  );

  return res.rows.map((r) => ({
    status: String(r.status),
    at: String(r.at),
  }));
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

function mapOrder(
  o: Record<string, unknown>,
  items: AdminOrder["items"],
): AdminOrder {
  return {
    id: Number(o.id),
    token: String(o.token),
    code: String(o.code),
    customerName: String(o.customer_name),
    customerPhone: String(o.customer_phone),
    type: String(o.type),
    address: o.address == null ? null : String(o.address),
    note: o.note == null ? null : String(o.note),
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
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
  };
}

export async function listAdminOrders(
  filter: OrderFilter,
  limit = 100,
): Promise<AdminOrder[]> {
  const c = await db();

  const order = filter === "active" ? "ORDER BY id ASC" : "ORDER BY id DESC";

  const res = await c.query(
    `SELECT * FROM orders ${FILTER_SQL[filter]} ${order} LIMIT $1`,
    [limit],
  );

  if (res.rows.length === 0) return [];

  const ids = res.rows.map((o) => Number(o.id));

  const itemsRes = await c.query(
    `SELECT order_id, item_id, name, price, qty
     FROM order_items
     WHERE order_id = ANY($1::int[])
     ORDER BY id`,
    [ids],
  );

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

  return res.rows.map((o) =>
    mapOrder(o, byOrder.get(Number(o.id)) ?? []),
  );
}

export async function getAdminOrder(id: number): Promise<AdminOrder | null> {
  if (!Number.isInteger(id) || id < 1) return null;

  const c = await db();

  const res = await c.query(
    "SELECT * FROM orders WHERE id = $1",
    [id],
  );

  if (res.rows.length === 0) return null;

  const items = await c.query(
    `SELECT item_id, name, price, qty
     FROM order_items WHERE order_id = $1 ORDER BY id`,
    [id],
  );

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

  const res = await c.query(
    "SELECT status, COUNT(*) AS n FROM orders GROUP BY status",
  );

  const by: Record<string, number> = {};

  for (const r of res.rows) {
    by[String(r.status)] = Number(r.n);
  }

  const sum = Object.values(by).reduce((a, b) => a + b, 0);

  return {
    active:
      (by.new ?? 0) +
      (by.preparing ?? 0) +
      (by.on_the_way ?? 0),
    done: by.done ?? 0,
    cancelled: by.cancelled ?? 0,
    all: sum,
  };
}

export async function approveOrder(
  id: number,
  minutes: number,
): Promise<boolean> {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !ESTIMATED_TIME_CHOICES.includes(
      minutes as (typeof ESTIMATED_TIME_CHOICES)[number],
    )
  ) {
    return false;
  }

  const pool = await db();
  const client = await pool.connect();
  const now = new Date().toISOString();

  try {
    await client.query("BEGIN");

    const updated = await client.query(
      `UPDATE orders
       SET status = 'preparing',
           estimated_minutes = $1,
           estimated_started_at = $2
       WHERE id = $3 AND status = 'new'
       RETURNING id`,
      [minutes, now, id],
    );

    if (updated.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query(
      `INSERT INTO order_events (order_id, status, at)
       VALUES ($1, 'preparing', $2)`,
      [id, now],
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function updateOrderEstimate(
  id: number,
  minutes: number,
): Promise<boolean> {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !ESTIMATED_TIME_CHOICES.includes(
      minutes as (typeof ESTIMATED_TIME_CHOICES)[number],
    )
  ) {
    return false;
  }

  const c = await db();

  const result = await c.query(
    `UPDATE orders SET estimated_minutes = $1
     WHERE id = $2
       AND estimated_started_at IS NOT NULL
       AND status NOT IN ('done', 'cancelled')`,
    [minutes, id],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function setOrderStatus(
  id: number,
  status: string,
): Promise<void> {
  const pool = await db();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const cur = await client.query(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [id],
    );

    if (
      cur.rows.length === 0 ||
      String(cur.rows[0].status) === status
    ) {
      await client.query("ROLLBACK");
      return;
    }

    // سفارش جدید فقط از مسیر تأیید همراه با ثبت زمان تخمینی قابل پذیرش است.
    if (String(cur.rows[0].status) === "new" && status !== "cancelled") {
      await client.query("ROLLBACK");
      return;
    }

    const now = new Date().toISOString();

    await client.query(
      "UPDATE orders SET status = $1 WHERE id = $2",
      [status, id],
    );

    await client.query(
      `INSERT INTO order_events (order_id, status, at)
       VALUES ($1, $2, $3)`,
      [id, status, now],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// ---------- پنجرهٔ تأیید تحویل ----------

export async function startConfirmWindow(
  id: number,
  minutes: number,
): Promise<void> {
  const c = await db();

  await c.query(
    `UPDATE orders
     SET confirm_minutes = $1,
         confirm_started_at = $2,
         not_received_at = NULL
     WHERE id = $3`,
    [minutes, new Date().toISOString(), id],
  );
}

export async function extendConfirmWindow(
  id: number,
  minutes: number,
): Promise<void> {
  const c = await db();

  const cur = await c.query(
    `SELECT confirm_minutes, confirm_started_at, extend_count
     FROM orders WHERE id = $1`,
    [id],
  );

  if (cur.rows.length === 0) return;

  const row = cur.rows[0];

  if (row.confirm_minutes === null || row.confirm_started_at === null) {
    return;
  }

  await c.query(
    `UPDATE orders
     SET confirm_minutes = $1,
         confirm_started_at = $2,
         extend_count = $3,
         not_received_at = NULL
     WHERE id = $4`,
    [
      minutes,
      new Date().toISOString(),
      Number(row.extend_count) + 1,
      id,
    ],
  );
}

// توکن و شناسه باید هم‌زمان در دیتابیس تطبیق داده شوند.
export async function markOrderNotReceived(
  id: number,
  token: string,
): Promise<boolean> {
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !/^[0-9a-f]{32}$/.test(token)
  ) {
    return false;
  }

  const c = await db();

  const res = await c.query(
    `UPDATE orders
     SET not_received_at = $1
     WHERE id = $2
       AND token = $3
       AND confirm_minutes IS NOT NULL
       AND confirm_started_at IS NOT NULL
       AND not_received_at IS NULL
       AND status NOT IN ('done', 'cancelled')
       AND confirm_started_at::timestamptz
           + confirm_minutes * INTERVAL '1 minute' <= NOW()
     RETURNING id`,
    [new Date().toISOString(), id, token],
  );

  return (res.rowCount ?? 0) > 0;
}

export async function confirmOrderReceived(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{32}$/.test(token)) return false;

  const pool = await db();
  const client = await pool.connect();
  const now = new Date().toISOString();

  try {
    await client.query("BEGIN");

    const updated = await client.query<{ id: number }>(
      `UPDATE orders
       SET status = 'done',
           confirmed_at = $1,
           not_received_at = NULL
       WHERE token = $2
         AND status NOT IN ('done', 'cancelled')
         AND confirm_minutes IS NOT NULL
         AND not_received_at IS NULL
       RETURNING id`,
      [now, token],
    );

    if (updated.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query(
      `INSERT INTO order_events (order_id, status, at)
       VALUES ($1, 'done', $2)`,
      [Number(updated.rows[0].id), now],
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// برای هشدار پنل: سفارش‌های در مسیر که پنجره‌شان تمام شده و مشتری نزده است
export async function getUnconfirmedCount(): Promise<number> {
  const c = await db();

  const res = await c.query(
    `SELECT COUNT(*) AS n
     FROM orders
     WHERE status = 'on_the_way'
       AND not_received_at IS NULL
       AND confirm_minutes IS NOT NULL
       AND confirm_started_at IS NOT NULL
       AND confirm_started_at::timestamptz
           + confirm_minutes * INTERVAL '1 minute' <= NOW()`,
  );

  return Number(res.rows[0].n);
}

// سفارش‌هایی که مشتری «تحویل نگرفتم» زده و هنوز بسته نشده‌اند
export async function getNotReceivedOrders(): Promise<
  { id: number; code: string }[]
> {
  const c = await db();

  const res = await c.query(
    `SELECT id, code FROM orders
     WHERE not_received_at IS NOT NULL
       AND status NOT IN ('done', 'cancelled')
     ORDER BY not_received_at ASC`,
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    code: String(r.code),
  }));
}

// برای هشدار سفارش جدید در پنل
export async function getPollInfo(): Promise<{
  newCount: number;
  lastId: number;
}> {
  const c = await db();

  const res = await c.query(
    `SELECT
       COALESCE(MAX(id), 0) AS last_id,
       COUNT(*) FILTER (WHERE status = 'new') AS n
     FROM orders`,
  );

  return {
    newCount: Number(res.rows[0].n),
    lastId: Number(res.rows[0].last_id),
  };
}
