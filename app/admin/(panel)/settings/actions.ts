"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { sanitizeSettings, isValidTime } from "@/lib/store-hours";
import { STORE_TAG, getSettingsFresh, saveSettings } from "@/lib/store-settings";
import { normalizeDigits } from "@/lib/validation";
import { db } from "@/lib/db";

function done(saved: string): never {
  updateTag(STORE_TAG);
  revalidatePath("/admin", "layout");
  redirect(`/admin/settings?saved=${saved}`);
}

// ذخیره انتخاب پنل پیامکی؛ کلید API عمداً در دیتابیس نگهداری نمی‌شود.
export async function saveSmsGatewayAction(formData: FormData) {
  await requireAdmin();
  const allowedProviders = ["kavenegar", "melipayamak", "farazsms", "ippanel", "other"];
  const providerRaw = String(formData.get("provider") ?? "other");
  const provider = allowedProviders.includes(providerRaw) ? providerRaw : "other";
  const modeRaw = String(formData.get("mode") ?? "test");
  const mode = modeRaw === "live" ? "live" : "test";
  const sender = String(formData.get("sender") ?? "").trim().slice(0, 80);
  const c = await db();
  await c.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2)
     ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value`,
    ["sms_gateway", JSON.stringify({ provider, mode, sender })],
  );
  done("sms");
}

// کلید سریع «سفارش نمی‌گیریم» / «دوباره سفارش بگیر»
export async function toggleClosedAction(formData: FormData) {
  await requireAdmin();
  const cur = await getSettingsFresh();
  const close = String(formData.get("close") ?? "") === "1";
  await saveSettings({
    ...cur,
    manualClosed: close,
    closedMessage: close ? String(formData.get("message") ?? cur.closedMessage).trim().slice(0, 200) : cur.closedMessage,
  });
  done(close ? "closed" : "opened");
}

// ذخیرهٔ ساعت کاری، پیام و زمان‌ها
export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const cur = await getSettingsFresh();
  const time = (k: string, fallback: string) => {
    const v = normalizeDigits(String(formData.get(k) ?? "")).trim();
    return isValidTime(v) ? v : fallback;
  };
  const next = sanitizeSettings({
    ...cur,
    closedMessage: String(formData.get("closedMessage") ?? "").trim(),
    deliveryTime: String(formData.get("deliveryTime") ?? "").trim(),
    pickupTime: String(formData.get("pickupTime") ?? "").trim(),
    hours: cur.hours.map((h, i) => ({
      on: formData.get(`on_${i}`) === "1",
      from: time(`from_${i}`, h.from),
      to: time(`to_${i}`, h.to),
    })),
  });
  await saveSettings(next);
  done("saved");
}
