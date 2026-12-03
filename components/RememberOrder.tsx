"use client";

import { useEffect } from "react";
import { lastOrderStore } from "@/lib/last-order-store";

// در صفحهٔ پیگیری، توکن سفارش را برای تب «سفارش من» به خاطر می‌سپارد
export default function RememberOrder({ token }: { token: string }) {
  useEffect(() => {
    lastOrderStore.set(token);
  }, [token]);
  return null;
}
