// نمایش آخرین سفارش‌ها در ترمینال:  node scripts/list-orders.mjs
// (تا ساخته شدن پنل ادمین، برای دیدن سفارش‌های ثبت‌شده)

import { createClient } from "@libsql/client";
import { existsSync } from "node:fs";

const file = "db/restaurant.db";
if (!existsSync(file)) {
  console.log("هنوز دیتابیسی ساخته نشده. اول یک سفارش از سایت ثبت کنید.");
  process.exit(0);
}

const c = createClient({ url: `file:./${file}` });
const orders = await c.execute(
  "SELECT * FROM orders ORDER BY id DESC LIMIT 20",
);

if (orders.rows.length === 0) {
  console.log("هنوز سفارشی ثبت نشده.");
  process.exit(0);
}

for (const o of orders.rows) {
  const items = await c.execute({
    sql: "SELECT name, qty FROM order_items WHERE order_id = ?",
    args: [o.id],
  });
  console.log("--------------------------------------------");
  console.log(`code: ${o.code}   status: ${o.status}   time: ${o.created_at}`);
  console.log(`customer: ${o.customer_name}  phone: ${o.customer_phone}`);
  console.log(`type: ${o.type}   address: ${o.address ?? "-"}`);
  console.log(`items: ${items.rows.map((r) => `${r.name} x${r.qty}`).join(" | ")}`);
  console.log(`total: ${o.total} (delivery fee ${o.delivery_fee})   note: ${o.note ?? "-"}`);
}
