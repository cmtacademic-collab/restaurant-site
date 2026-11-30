"use client";

import { formatNumber } from "@/lib/format";
import { useCart, useCartDrawer } from "@/lib/use-cart";

export default function CartButton() {
  const { count } = useCart();
  const { setOpen } = useCartDrawer();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="relative flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold transition hover:border-brand hover:text-brand"
      aria-label="باز کردن سبد خرید"
    >
      <span aria-hidden>🛒</span>
      <span>سبد خرید</span>
      {count > 0 && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-on-brand">
          {formatNumber(count)}
        </span>
      )}
    </button>
  );
}
