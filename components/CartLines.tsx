"use client";

import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/use-cart";
import QtyStepper from "./QtyStepper";
import UnavailableNotice from "./UnavailableNotice";

export default function CartLines() {
  const { items, setQty, remove } = useCart();

  return (
    <>
      <UnavailableNotice />
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-4">
            <div
              aria-hidden
              className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-soft text-3xl"
            >
              {item.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold">{item.name}</div>
              <div className="mt-0.5 text-xs text-muted">
                {formatPrice(item.price)}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <QtyStepper
                  qty={item.qty}
                  label={item.name}
                  onChange={(q) => setQty(item.id, q)}
                />
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="text-xs text-muted underline-offset-2 hover:text-brand hover:underline"
                >
                  حذف
                </button>
              </div>
            </div>
            <div className="shrink-0 text-sm font-bold">
              {formatPrice(item.price * item.qty)}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
