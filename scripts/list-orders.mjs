// نمایش آخرین سفارش‌ها: node --env-file=.env scripts/list-orders.mjs
import { Pool } from "pg";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL در محیط تنظیم نشده است."); process.exit(1); }
const pool = new Pool({ connectionString: url });
try {
  const orders = await pool.query("SELECT * FROM orders ORDER BY id DESC LIMIT 20");
  if (orders.rows.length === 0) { console.log("هنوز سفارشی ثبت نشده."); process.exit(0); }
  for (const order of orders.rows) {
    const items = await pool.query("SELECT name, qty FROM order_items WHERE order_id = $1 ORDER BY id", [order.id]);
    console.log("--------------------------------------------");
    console.log(`code: ${order.code}   status: ${order.status}   time: ${order.created_at}`);
    console.log(`customer: ${order.customer_name}  phone: ${order.customer_phone}`);
    console.log(`type: ${order.type}   address: ${order.address ?? "-"}`);
    console.log(`items: ${items.rows.map((item) => `${item.name} x${item.qty}`).join(" | ")}`);
    console.log(`total: ${order.total} (delivery fee ${order.delivery_fee})   note: ${order.note ?? "-"}`);
  }
} finally { await pool.end(); }
