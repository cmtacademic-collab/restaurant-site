"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

// نشان «باز / بسته» بر اساس ساعت کاری (وقت تهران).
// تا وقتی صفحه در مرورگر بالا نیامده چیزی نشان نمی‌دهد (برای جلوگیری از ناهمخوانی ساعت سرور و مرورگر).
function tehranMinutes(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tehran",
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export default function OpenStatus() {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const check = () => {
      const now = tehranMinutes();
      setOpen(now >= siteConfig.openMinutes && now < siteConfig.closeMinutes);
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);

  if (open === null) return <span className="h-7" aria-hidden />;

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
      {open ? "الان باز هستیم" : "الان بسته است"}
    </span>
  );
}
