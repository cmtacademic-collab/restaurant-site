"use server";

import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { findItemsFresh } from "@/lib/menu-db";
import { createOrder } from "@/lib/orders";
import { computeStoreState } from "@/lib/store-hours";
import { getSettingsFresh } from "@/lib/store-settings";
import { computeOrder, type OrderType, type RawLine } from "@/lib/pricing";
import { normalizePhone } from "@/lib/validation";
import { formatPrice } from "@/lib/format";

export type CheckoutState = {
  errors?: Partial<Record<"name" | "phone" | "address" | "note", string>>;
  message?: string;
} | null;

function parseCart(raw: FormDataEntryValue | null): RawLine[] {
  try {
    const data = JSON.parse(typeof raw === "string" ? raw : "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter((l) => l && typeof l.id === "string")
      .map((l) => ({ id: String(l.id), qty: Number(l.qty) }));
  } catch {
    return [];
  }
}

export async function placeOrder(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  // فیلد مخفی برای ربات‌ها: انسان آن را نمی‌بیند و خالی می‌ماند
  if (String(formData.get("website") ?? "") !== "") {
    return { message: "ثبت سفارش انجام نشد." };
  }

  // اگر فروشگاه بسته است (کلید پنل یا خارج از ساعت کاری)، سفارش پذیرفته نمی‌شود؛ حتی اگر کسی دکمه را دور بزند
  const store = computeStoreState(await getSettingsFresh());
  if (!store.open) {
    return {
      message: [
        "الان سفارش نمی‌گیریم.",
        store.message,
        store.next,
      ]
        .filter(Boolean)
        .join(" "),
    };
  }

  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const typeRaw = String(formData.get("type") ?? "");
  const type: OrderType = typeRaw === "pickup" ? "pickup" : "delivery";
  const address = String(formData.get("address") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  const errors: NonNullable<CheckoutState>["errors"] = {};
  if (name.length < 2 || name.length > 60) errors.name = "نام و نام خانوادگی را وارد کنید.";
  if (!phone) errors.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).";
  if (type === "delivery" && (address.length < 10 || address.length > 400)) {
    errors.address = "آدرس کامل را وارد کنید (خیابان، پلاک، واحد).";
  }
  if (note.length > 300) errors.note = "توضیحات حداکثر ۳۰۰ کاراکتر باشد.";
  if (Object.keys(errors).length > 0) return { errors };

  // قیمت و موجودی همیشه از دیتابیس خوانده می‌شود، نه از چیزی که مرورگر فرستاده
  const cart = parseCart(formData.get("cart"));
  const fresh = await findItemsFresh(cart.map((l) => l.id));
  const order = computeOrder(cart, type, (id) => fresh.get(id));
  if (order.items.length === 0) {
    return { message: "سبد خرید خالی است یا آیتم‌های آن دیگر موجود نیستند." };
  }
  if (order.skippedCount > 0) {
    return {
      message:
        "بعضی از آیتم‌های سبد دیگر موجود نیستند. سبد را بررسی و دوباره تلاش کنید.",
    };
  }
  const expected = Number(formData.get("expected"));
  if (Number.isFinite(expected) && expected > 0 && expected !== order.total) {
    return {
      message:
        "قیمت یا هزینهٔ ارسال تغییر کرده است. صفحه را دوباره بارگذاری کنید و سبد را بررسی کنید.",
    };
  }
  if (!order.meetsMinOrder) {
    return {
      message: `حداقل مبلغ سفارش ${formatPrice(siteConfig.minOrder)} است.`,
    };
  }

  let token: string;
  try {
    ({ token } = await createOrder({
      name,
      phone: phone as string,
      type,
      address: type === "delivery" ? address : null,
      note: note || null,
      items: order.items,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
    }));
  } catch (err) {
    console.error("createOrder failed", err);
    return { message: "مشکلی در ثبت سفارش پیش آمد. لطفاً دوباره تلاش کنید." };
  }

  redirect(`/order/${token}?placed=1`);
}
