"use client";

import { formatNumber } from "@/lib/format";
import { useCart } from "@/lib/use-cart";

// اگر غذایی در سبد مشتری بعداً ناموجود یا حذف شود، به‌جای ناپدید شدن بی‌صدا، پیام می‌دهیم.
export default function UnavailableNotice() {
  const { unavailable, remove } = useCart();
  if (unavailable.length === 0) return null;

  const names = unavailable.map((u) => u.name).filter(Boolean);
  const unknown = unavailable.length - names.length;
  const parts = [...names, ...(unknown > 0 ? [`${formatNumber(unknown)} غذای حذف‌شده`] : [])];

  return (
    <div
      role="status"
      className="mt-3 rounded-xl bg-brand-soft px-3 py-2.5 text-xs leading-6 text-brand"
    >
      <p>
        این مورد دیگر موجود نیست و در مبلغ سفارش حساب نشده است:{" "}
        <span className="font-bold">{parts.join("، ")}</span>
      </p>
      <button
        type="button"
        onClick={() => unavailable.forEach((u) => remove(u.id))}
        className="mt-1 min-h-9 font-bold underline underline-offset-2"
      >
        حذف از سبد
      </button>
    </div>
  );
}
