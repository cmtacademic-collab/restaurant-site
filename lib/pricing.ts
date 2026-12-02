// محاسبه قیمت سفارش. هم در مرورگر (نمایش) و هم در سرور (ثبت نهایی) استفاده می‌شود.
// سرور همیشه قیمت‌ها را خودش از دیتابیس می‌خواند و به قیمتی که مرورگر می‌فرستد اعتماد نمی‌کند.

import { siteConfig } from "@/config/site";
import type { MenuItem } from "@/lib/menu-types";

export type OrderType = "delivery" | "pickup";
export type ItemLookup = (id: string) => MenuItem | undefined;
export type RawLine = { id: string; qty: number };

export type PricedItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export function computeOrder(
  lines: RawLine[],
  type: OrderType,
  findItem: ItemLookup,
) {
  const items: PricedItem[] = lines.flatMap((l) => {
    const item = findItem(l.id);
    const validQty = Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= 50;
    if (!item || item.available === false || !validQty) return [];
    return [{ id: item.id, name: item.name, price: item.price, qty: l.qty }];
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee =
    type === "pickup" ||
    subtotal === 0 ||
    subtotal >= siteConfig.freeDeliveryOver
      ? 0
      : siteConfig.deliveryFee;

  return {
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    meetsMinOrder: subtotal >= siteConfig.minOrder,
    skippedCount: lines.length - items.length,
  };
}
