"use client";

import type { MenuItem } from "@/lib/menu-types";
import { useCart } from "@/lib/use-cart";
import QtyStepper from "./QtyStepper";

export default function AddToCart({ item }: { item: MenuItem }) {
  const { getQty, add, setQty } = useCart();

  if (item.available === false) {
    return (
      <span className="rounded-full bg-surface px-3 py-1.5 text-xs text-muted">
        ناموجود
      </span>
    );
  }

  const qty = getQty(item.id);

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => add(item.id)}
        className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-on-brand transition hover:bg-brand-dark active:scale-95"
      >
        افزودن
      </button>
    );
  }

  return (
    <QtyStepper
      qty={qty}
      label={item.name}
      onChange={(q) => setQty(item.id, q)}
    />
  );
}
