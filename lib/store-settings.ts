// خواندن و ذخیرهٔ تنظیمات فروشگاه (باز/بسته، ساعت کاری، زمان تحویل). فقط در سمت سرور.

import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { sanitizeSettings, type StoreSettings } from "./store-hours";

export const STORE_TAG = "store-settings";
const KEY = "store";

// خواندن مستقیم از دیتابیس (بدون کش): برای پنل ادمین و ثبت سفارش
export async function getSettingsFresh(): Promise<StoreSettings> {
  const c = await db();
  const r = await c.execute({ sql: "SELECT value FROM settings WHERE key = ?", args: [KEY] });
  if (r.rows.length === 0) return sanitizeSettings(null);
  try {
    return sanitizeSettings(JSON.parse(String(r.rows[0].value)));
  } catch {
    return sanitizeSettings(null);
  }
}

// برای نمایش به مشتری: کش می‌شود و با هر ذخیره در پنل فوراً تازه می‌شود
export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheTag(STORE_TAG);
  cacheLife("hours");
  return getSettingsFresh();
}

export async function saveSettings(s: StoreSettings): Promise<void> {
  const c = await db();
  await c.execute({
    sql: `INSERT INTO settings (key, value) VALUES (?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [KEY, JSON.stringify(s)],
  });
}
