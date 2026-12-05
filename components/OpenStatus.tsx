"use client";

import { useStoreState } from "@/lib/store-context";

// نشان «باز / بسته» از تنظیمات پنل ادمین (به وقت تهران).
// تا وقتی صفحه در مرورگر بالا نیامده چیزی نشان نمی‌دهد (برای جلوگیری از ناهمخوانی ساعت سرور و مرورگر).
export default function OpenStatus() {
  const state = useStoreState();
  if (state === null) return <span className="inline-block h-7" aria-hidden />;
  const open = state.open;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
        open ? "bg-white/95 text-emerald-700" : "bg-black/25 text-white"
      }`}
    >
      <span
        aria-hidden
        className={`h-2 w-2 rounded-full ${open ? "bg-emerald-500" : "bg-white/70"}`}
      />
      {open ? "الان باز هستیم" : "الان سفارش نمی‌گیریم"}
    </span>
  );
}
