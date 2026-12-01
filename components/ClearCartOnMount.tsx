"use client";

import { useEffect } from "react";
import { cartStore } from "@/lib/cart-store";

// بعد از ثبت موفق سفارش، سبد خرید را خالی می‌کند و علامت ?placed=1 را از آدرس برمی‌دارد
// تا با رفرش صفحه، سبد جدید دوباره خالی نشود.
export default function ClearCartOnMount() {
  useEffect(() => {
    cartStore.clear();
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
