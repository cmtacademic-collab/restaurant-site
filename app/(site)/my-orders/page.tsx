"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, useState } from "react";
import OrderActions from "@/components/OrderActions";
import OrderIssueReport from "@/components/OrderIssueReport";
import OrderReview from "@/components/OrderReview";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS } from "@/lib/order-meta";
import { lastOrderStore } from "@/lib/last-order-store";

type OrderSummary = {
  token: string;
  code: string;
  status: string;
  createdAt: string;
  total: number;
  type: "delivery" | "pickup";
  items: { itemId: string; name: string; qty: number }[];
  review: { rating: number; message: string; createdAt: string } | null;
};

export default function MyOrdersPage() {
  const tokens = useSyncExternalStore(
    lastOrderStore.subscribe,
    lastOrderStore.getOrdersSnapshot,
    lastOrderStore.getOrdersServerSnapshot,
  );
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const tokenKey = tokens.join(",");

  useEffect(() => {
    if (!tokenKey) {
      setOrders([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(false);
      try {
        const params = new URLSearchParams();
        tokenKey.split(",").forEach((token) => params.append("token", token));
        const response = await fetch(`/api/my-orders?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load orders");
        const data = await response.json() as { orders: OrderSummary[] };
        setOrders(data.orders);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [tokenKey]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 pt-6">
      <div className="mb-5">
        <p className="text-sm font-semibold text-brand">پیگیری و سوابق</p>
        <h1 className="mt-1 text-2xl font-extrabold">سفارش‌های من</h1>
        <p className="mt-2 text-sm leading-7 text-muted">سفارش‌هایی که با همین مرورگر ثبت یا پیگیری کرده‌اید در این فهرست نمایش داده می‌شوند.</p>
      </div>

      {loading && <div className="rounded-2xl border border-border bg-white p-5 text-center text-sm text-muted" aria-live="polite">در حال دریافت فهرست سفارش‌ها…</div>}
      {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">دریافت سفارش‌ها با مشکل روبه‌رو شد. لطفاً صفحه را تازه‌سازی کنید.</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="rounded-2xl border border-border bg-white p-6 text-center">
          <div className="text-4xl" aria-hidden>🧾</div>
          <h2 className="mt-3 font-bold">هنوز سفارشی در این مرورگر ذخیره نشده است</h2>
          <p className="mt-2 text-sm leading-7 text-muted">بعد از ثبت سفارش یا باز کردن لینک پیگیری آن، سفارش در این فهرست قرار می‌گیرد.</p>
          <Link href="/" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-bold text-on-brand">رفتن به منو</Link>
        </div>
      )}

      <div className="space-y-3">
        {orders.map((order) => {
          const date = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" }).format(new Date(order.createdAt));
          return (
            <article key={order.token} className="rounded-2xl border border-border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-extrabold">کد سفارش {order.code}</span>
                <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-bold">{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
              </div>
              <p className="mt-1.5 text-xs text-muted">{date}</p>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
                <span className="text-muted">{ORDER_TYPE_LABELS[order.type] ?? order.type}</span>
                <span className="font-extrabold">{formatPrice(order.total)}</span>
              </div>
              {order.items.length > 0 && (
                <p className="mt-2 text-xs leading-6 text-muted">
                  {order.items.map((item) => `${item.name} × ${item.qty}`).join("، ")}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <OrderActions items={order.items.map((item) => ({ id: item.itemId, qty: item.qty }))} type={order.type} />
                <Link href={`/order/${order.token}`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 text-sm font-bold text-brand">
                  جزئیات سفارش
                </Link>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {order.status !== "cancelled" && (
                  <details className="min-w-0 flex-1 rounded-xl border border-amber-200 bg-amber-50">
                    <summary className="cursor-pointer list-none px-3 py-2.5 text-center text-sm font-bold text-amber-900">
                      گزارش مشکل سفارش
                    </summary>
                    <div className="border-t border-amber-200 p-2">
                      <OrderIssueReport token={order.token} />
                    </div>
                  </details>
                )}
                {order.status === "done" && (
                  <details className="min-w-0 flex-1 rounded-xl border border-border bg-surface">
                    <summary className="cursor-pointer list-none px-3 py-2.5 text-center text-sm font-bold">
                      {order.review ? "ویرایش نظر" : "ثبت امتیاز و نظر"}
                    </summary>
                    <div className="border-t border-border p-2">
                      <OrderReview token={order.token} review={order.review} />
                    </div>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-5 text-center text-xs leading-6 text-muted">این فهرست فعلاً مخصوص همین مرورگر است. برای دیدن سفارش‌ها در دستگاه‌های دیگر، بعداً ورود امن با شماره موبایل را فعال می‌کنیم.</p>
    </div>
  );
}
