"use client";

import Link from "next/link";
import { useEffect } from "react";

// دکمه‌های بالای فیش (هنگام چاپ پنهان می‌شوند). با auto=1 صفحهٔ چاپ خودکار باز می‌شود.
export default function PrintControls({
  id,
  kind,
  auto,
}: {
  id: number;
  kind: "kitchen" | "full";
  auto: boolean;
}) {
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [auto]);

  const tab = (k: "kitchen" | "full", label: string) => (
    <Link
      href={`/admin/print/${id}?kind=${k}`}
      replace
      className={`flex min-h-11 flex-1 items-center justify-center rounded-full text-sm font-bold ${
        kind === k ? "bg-brand text-on-brand" : "bg-surface text-foreground"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="print:hidden space-y-3 p-4">
      <div className="flex gap-2">
        {tab("kitchen", "🍳 آشپزخانه")}
        {tab("full", "🧾 پیک / صندوق")}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-12 flex-1 rounded-full bg-brand px-4 text-base font-bold text-on-brand"
        >
          🖨️ چاپ
        </button>
        <Link
          href={`/admin/orders/${id}`}
          className="flex min-h-12 items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-bold"
        >
          بازگشت
        </Link>
      </div>
    </div>
  );
}
