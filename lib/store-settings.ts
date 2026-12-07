
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { sanitizeSettings, type StoreSettings } from "./store-hours";

export const STORE_TAG = "store-settings";
const KEY = "store";

// خواندن مستقیم از دیتابیس (بدون کش)
export async function getSettingsFresh(): Promise<StoreSettings> {
  const c = await db();

  const r = await c.query(
    "SELECT value FROM settings WHERE key = $1",
    [KEY],
  );

  if (r.rows.length === 0) return sanitizeSettings(null);

  try {
    return sanitizeSettings(JSON.parse(String(r.rows[0].value)));
  } catch {
    return sanitizeSettings(null);
  }
}

// برای نمایش به مشتری: کش می‌شود
export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheTag(STORE_TAG);
  cacheLife("hours");
  return getSettingsFresh();
}

export async function saveSettings(s: StoreSettings): Promise<void> {
  const c = await db();

  await c.query(
    `INSERT INTO settings (key, value)
     VALUES ($1, $2)
     ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value`,
    [KEY, JSON.stringify(s)],
  );
}
