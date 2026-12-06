import Link from "next/link";
import { notFound } from "next/navigation";
import { changeStatusAction, resolveOrderReportAction, updateOrderEstimateAction } from "../actions";
import DeliveryConfirmAdmin from "@/components/admin/DeliveryConfirmAdmin";
import AutoRefresh from "@/components/admin/AutoRefresh";
import OrderActions from "@/components/admin/OrderActions";
import SubmitButton from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import {
  ADMIN_STATUS_LABELS,
  ORDER_STATUSES,
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
  STATUS_COLORS,
} from "@/lib/order-meta";
import { ESTIMATED_TIME_CHOICES, getAdminOrder } from "@/lib/orders";

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const order = await getAdminOrder(Number(id));
  if (!order) notFound();

  return (
    <div className="space-y-4">
      <AutoRefresh seconds={30} />
      <Link href="/admin" className="inline-block text-sm font-semibold text-brand">
        ← بازگشت به سفارش‌ها
      </Link>

      <section className="rounded-2xl border border-border bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold tracking-wide" dir="ltr">
              {order.code}
            </div>
            <div className="mt-0.5 text-xs text-muted">{formatDateTime(order.createdAt)}</div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[order.status] ?? "bg-surface"}`}
          >
            {ADMIN_STATUS_LABELS[order.status] ?? order.status}
          </span>
        </div>
        <div className="mt-4">
          <OrderActions id={order.id} status={order.status} type={order.type} />
        </div>
        {order.estimatedMinutes !== null && order.estimatedStartedAt && (
          <form action={updateOrderEstimateAction} className="mt-3 rounded-xl border border-border p-3">
            <input type="hidden" name="id" value={order.id} />
            <p className="mb-2 text-sm font-bold">زمان تخمینی اعلام‌شده: {order.estimatedMinutes} دقیقه</p>
            <div className="flex gap-2">
              <select
                name="minutes"
                defaultValue={order.estimatedMinutes}
                aria-label="اصلاح زمان تخمینی"
                className="min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm"
              >
                {ESTIMATED_TIME_CHOICES.map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {minutes} دقیقه
                  </option>
                ))}
              </select>
              <SubmitButton className="border border-border bg-white px-4 text-sm font-bold">
                اصلاح زمان
              </SubmitButton>
            </div>
          </form>
        )}
        {order.type === "delivery" &&
          (order.status === "on_the_way" || order.status === "done") && (
            <div className="mt-3 rounded-2xl border border-border p-4">
              <h3 className="mb-3 font-extrabold">تأیید تحویل</h3>
              <DeliveryConfirmAdmin
                id={order.id}
                startedAt={order.confirmStartedAt}
                minutes={order.confirmMinutes}
                extendCount={order.extendCount}
                notReceived={order.notReceivedAt !== null}
                confirmed={order.confirmedAt !== null}
                orderDone={order.status === "done"}
              />
            </div>
          )}
        <div className="mt-3 flex gap-2 border-t border-border pt-3">
          <Link
            href={`/admin/print/${order.id}?kind=kitchen&auto=1`}
            target="_blank"
            className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-border bg-white text-sm font-bold hover:bg-surface"
          >
            🍳 چاپ فیش آشپزخانه
          </Link>
          <Link
            href={`/admin/print/${order.id}?kind=full&auto=1`}
            target="_blank"
            className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-border bg-white text-sm font-bold hover:bg-surface"
          >
            🧾 فیش پیک / صندوق
          </Link>
        </div>
      </section>

      {order.reports.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="mb-3 font-extrabold text-amber-900">گزارش‌های مشتری</h2>
          <ul className="space-y-3">
            {order.reports.map((report) => (
              <li key={report.id} className="rounded-xl border border-amber-200 bg-white p-3 text-sm">
                <p className="font-bold">{report.type === "not_received" ? "سفارش به دستم نرسیده" : report.type === "late" ? "تأخیر در سفارش" : report.type === "missing_item" ? "کمبود آیتم" : report.type === "wrong_item" ? "سفارش اشتباه" : report.type === "damaged" ? "آسیب‌دیدگی سفارش" : report.type === "quality" ? "مشکل کیفیت" : report.type === "payment" ? "مشکل پرداخت" : "سایر موارد"}</p>
                <p className="mt-1 leading-6">{report.message}</p>
                <p className="mt-2 text-xs text-muted">{formatDateTime(report.createdAt)} · {report.resolvedAt ? "بررسی‌شده" : "در انتظار بررسی"}</p>
                {!report.resolvedAt && (
                  <form action={resolveOrderReportAction} className="mt-3">
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="reportId" value={report.id} />
                    <SubmitButton className="border border-emerald-300 bg-emerald-50 px-4 text-xs font-bold text-emerald-800">علامت‌گذاری به‌عنوان بررسی‌شده</SubmitButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3 rounded-2xl border border-border bg-white p-4 text-sm">
        <Row label="نام" value={order.customerName} />
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted">موبایل</span>
          <a href={`tel:${order.customerPhone}`} dir="ltr" className="font-semibold text-brand">
            {order.customerPhone}
          </a>
        </div>
        <Row label="نحوه دریافت" value={ORDER_TYPE_LABELS[order.type] ?? order.type} />
        {order.address && <Row label="آدرس" value={order.address} />}
        {order.note && <Row label="توضیحات" value={order.note} />}
        <Row label="روش پرداخت" value={PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod} />
      </section>

      <section className="rounded-2xl border border-border bg-white p-4">
        <h2 className="mb-2 font-extrabold">آیتم‌ها</h2>
        <ul className="divide-y divide-border text-sm">
          {order.items.map((i) => (
            <li key={i.itemId} className="flex justify-between gap-3 py-2.5">
              <span>
                {i.name} <span className="text-muted">× {formatNumber(i.qty)}</span>
              </span>
              <span className="shrink-0 font-semibold">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-2 border-t border-border pt-3 text-sm">
          <Row label="جمع سفارش" value={formatPrice(order.subtotal)} />
          <Row
            label="هزینه ارسال"
            value={order.deliveryFee === 0 ? "رایگان" : formatPrice(order.deliveryFee)}
          />
          <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold">
            <span>مبلغ کل</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-white p-4">
        <h2 className="mb-3 font-extrabold">تاریخچهٔ وضعیت</h2>
        {order.events.length === 0 ? (
          <p className="text-xs leading-6 text-muted">
            برای این سفارش تاریخچه‌ای ثبت نشده (قبل از اضافه‌شدن این بخش ثبت شده است).
          </p>
        ) : (
          <ol className="space-y-2 text-sm">
            {order.events.map((e, i) => {
              const prev = i > 0 ? order.events[i - 1] : null;
              const mins = prev
                ? Math.max(0, Math.round((new Date(e.at).getTime() - new Date(prev.at).getTime()) / 60000))
                : null;
              return (
                <li key={`${e.status}-${e.at}`} className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{ADMIN_STATUS_LABELS[e.status] ?? e.status}</span>
                  <span className="text-xs text-muted">
                    {formatDateTime(e.at)}
                    {mins !== null && ` · ${formatNumber(mins)} دقیقه بعد`}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-white p-4">
        <h2 className="mb-1 font-extrabold">اصلاح وضعیت</h2>
        <p className="mb-3 text-xs leading-6 text-muted">
          اگر وضعیتی را اشتباه زده‌ای، اینجا مستقیم وضعیت درست را انتخاب کن.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {ORDER_STATUSES.map((s) => (
            <form key={s} action={changeStatusAction}>
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value={s} />
              <SubmitButton
                className={`w-full border ${
                  order.status === s
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border bg-white text-foreground"
                }`}
                confirm={s === "cancelled" && order.status !== s ? "این سفارش لغو شود؟" : undefined}
              >
                {ADMIN_STATUS_LABELS[s]}
              </SubmitButton>
            </form>
          ))}
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="shrink-0 text-muted">{label}</span>
      <span className="text-left font-semibold">{value}</span>
    </div>
  );
}
