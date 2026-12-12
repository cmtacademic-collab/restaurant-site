"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cartStore } from "@/lib/cart-store";
import { orderModeStore } from "@/lib/order-mode-store";

type Props = { items: { id: string; qty: number }[]; type: "delivery" | "pickup" };

export default function OrderActions({ items, type }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  function reorder() {
    if (!items.length || busy) return;
    setBusy(true);
    cartStore.clear();
    for (const item of items) {
      cartStore.add(item.id);
      if (item.qty > 1) cartStore.setQty(item.id, item.qty);
    }
    orderModeStore.set(type);
    router.push("/cart");
  }
  return (
    <button type="button" onClick={reorder} disabled={busy || items.length === 0}
      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand px-5 text-sm font-extrabold text-on-brand disabled:opacity-60">
      {busy ? "در حال آماده‌سازی سبد…" : "سفارش مجدد"}
    </button>
  );
}
