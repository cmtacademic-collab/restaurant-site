"use client";

import { usePathname } from "next/navigation";
import { formatNumber, formatPrice } from "@/lib/format";
import { useCart, useCartDrawer } from "@/lib/use-cart";

// نوار پایین صفحه وقتی سبد خالی نیست.
// در صفحه‌هایی که خودشان دکمه ادامه دارند (سبد، ثبت سفارش، پیگیری) نمایش داده نمی‌شود.
const HIDDEN_ON = ["/cart", "/checkout", "/order"];

export default function MobileCartBar() {
  const { count, subtotal } = useCart();
  const { setOpen } = useCartDrawer();
  const pathname = usePathname();

  if (count === 0) return null;
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      <div className="app-fixed pointer-events-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-between rounded-full bg-brand px-5 py-3.5 text-on-brand shadow-lg"
        >
          <span className="font-bold">
            مشاهده سبد خرید ({formatNumber(count)})
          </span>
          <span className="font-bold">{formatPrice(subtotal)}</span>
        </button>
      </div>
    </div>
  );
}
