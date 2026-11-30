"use client";

import { formatNumber, formatPrice } from "@/lib/format";
import { useCart, useCartDrawer } from "@/lib/use-cart";

// نوار پایین صفحه در موبایل، وقتی سبد خالی نیست
export default function MobileCartBar() {
  const { count, subtotal } = useCart();
  const { setOpen } = useCartDrawer();

  if (count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:hidden">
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
  );
}
