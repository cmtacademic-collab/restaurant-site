
// نمایش آخرین سفارش‌ها در ترمینال: node --env-file=.env scripts/list-orders.mjs

import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL در فایل محیطی تنظیم نشده است.");
  process.exit(1);
}

const c = new Client({ connectionString });

try {
  await c.connect();

  const orders = await c.query(
    "SELECT * FROM orders ORDER BY id DESC LIMIT 20",
  );

  if (orders.rows.length === 0) {
    console.log("هنوز سفارشی ثبت نشده.");
    process.exitCode = 0;
  } else {
    for (const o of orders.rows) {
      const items = await c.query(
        "SELECT name, qty FROM order_items WHERE order_id = $1",
        [o.id],
      );

      console.log("--------------------------------------------");
      console.log(`code: ${o.code}   status: ${o.status}   time: ${o.created_at}`);
      console.log(`customer: ${o.customer_name}  phone: ${o.customer_phone}`);
      console.log(`type: ${o.type}   address: ${o.address ?? "-"}`);
      console.log(`items: ${items.rows.map((r) => `${r.name} x${r.qty}`).join(" | ")}`);
      console.log(`total: ${o.total} (delivery fee ${o.delivery_fee})   note: ${o.note ?? "-"}`);
    }
  }
} catch (error) {
  console.error("خطا در خواندن سفارش‌ها:", error);
  process.exitCode = 1;
} finally {
  await c.end().catch(() => {});
}
