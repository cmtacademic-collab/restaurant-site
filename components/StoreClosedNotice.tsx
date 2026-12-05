"use client";

import { useStoreState } from "@/lib/store-context";

// پیام «الان سفارش نمی‌گیریم». اگر باز باشیم چیزی نشان نمی‌دهد.
export default function StoreClosedNotice({ className = "" }: { className?: string }) {
  const state = useStoreState();
  if (!state || state.open) return null;
  return (
    <div
      role="status"
      className={`rounded-2xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm leading-7 text-brand ${className}`}
    >
      <p className="font-extrabold">🔒 الان سفارش نمی‌گیریم</p>
      {state.message && <p className="mt-0.5 text-foreground">{state.message}</p>}
      {state.next && <p className="text-foreground">{state.next}</p>}
      <p className="mt-0.5 text-xs text-muted">می‌توانید منو را ببینید و سبد خود را بچینید.</p>
    </div>
  );
}
