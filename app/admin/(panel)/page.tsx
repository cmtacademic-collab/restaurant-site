import Link from "next/link";
import AutoRefresh from "@/components/admin/AutoRefresh";
import OrderActions from "@/components/admin/OrderActions";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import {
  ADMIN_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  STATUS_COLORS,
} from "@/lib/order-meta";
import { getOrderCounts, listAdminOrders, type OrderFilter } from "@/lib/orders";

const TABS: { key: OrderFilter; label: string }[] = [
  { key: "active", label: "فعال" },
  { key: "done", label: "تحویل‌شده" },
  { key: "cancelled", label: "لغوشده" },
  { key: "all", label: "همه" },
];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await searchParams;
  const raw = Array.isArray(sp.f) ? sp.f[0] : sp.f;
  const filter: OrderFilter = TABS.some((t) => t.key === raw) ? (raw as OrderFilter) : "active";

  const [orders, counts] = await Promise.all([listAdminOrders(filter), getOrderCounts()]);

  return (
    <div className="space-y-4">
      <AutoRefresh />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "active" ? "/admin" : `/admin?f=${t.key}`}
            className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold ${
              filter === t.key
                ? "border-brand bg-brand-soft text-brand"
                : "border-border bg-white text-foreground"
            }`}
          >
            {t.label}
            <span className="text-xs opacity-70">{formatNumber(counts[t.key])}</span>
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white px-6 py-14 text-center">
          <div className="text-5xl" aria-hidden>
            📭
          </div>
          <p className="mt-3 font-bold">
            {filter === "active" ? "سفارش فعالی وجود ندارد" : "سفارشی پیدا نشد"}
          </p>
          <p className="mt-1 text-xs text-muted">این صفحه هر ۲۰ ثانیه خودکار تازه می‌شود.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-border bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="text-lg font-extrabold tracking-wide"
                    dir="ltr"
                  >
                    {o.code}
                  </Link>
                  <div className="mt-0.5 text-xs text-muted">{formatDateTime(o.createdAt)}</div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[o.status] ?? "bg-surface"}`}
                >
                  {ADMIN_STATUS_LABELS[o.status] ?? o.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-bold">{o.customerName}</span>
                <a href={`tel:${o.customerPhone}`} dir="ltr" className="text-brand">
                  {o.customerPhone}
                </a>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs">
                  {o.type === "pickup" ? "🏪 " : "🛵 "}
                  {ORDER_TYPE_LABELS[o.type] ?? o.type}
                </span>
              </div>

              {o.address && <p className="mt-2 text-sm leading-6 text-muted">{o.address}</p>}

              <ul className="mt-3 space-y-0.5 border-t border-border pt-3 text-sm">
                {o.items.map((i) => (
                  <li key={i.itemId} className="flex justify-between gap-2">
                    <span>{i.name}</span>
                    <span className="shrink-0 font-semibold">× {formatNumber(i.qty)}</span>
                  </li>
                ))}
              </ul>
              {o.note && (
                <p className="mt-2 rounded-xl bg-brand-soft px-3 py-2 text-sm leading-6 text-brand">
                  توضیحات: {o.note}
                </p>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="text-muted">مبلغ کل (پرداخت در محل)</span>
                <span className="font-extrabold">{formatPrice(o.total)}</span>
              </div>

              <div className="mt-3 space-y-2">
                <OrderActions id={o.id} status={o.status} type={o.type} />
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="block text-center text-xs font-semibold text-muted hover:text-brand"
                >
                  جزئیات و تغییر وضعیت
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
