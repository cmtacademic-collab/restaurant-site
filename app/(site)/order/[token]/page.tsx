import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AutoRefresh from "@/components/admin/AutoRefresh";
import CheckoutSteps from "@/components/CheckoutSteps";
import ClearCartOnMount from "@/components/ClearCartOnMount";
import CopyCode from "@/components/CopyCode";
import DeliveryConfirm from "@/components/DeliveryConfirm";
import OrderTimeline from "@/components/OrderTimeline";
import OrderIssueReport from "@/components/OrderIssueReport";\nimport OrderActions from "@/components/OrderActions";\nimport OrderReview from "@/components/OrderReview";
import RememberOrder from "@/components/RememberOrder";
import { siteConfig } from "@/config/site";
import { formatNumber, formatPrice } from "@/lib/format";
import {
  ACTIVE_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
} from "@/lib/order-meta";
import { getOrderByToken } from "@/lib/orders";
import { getSettings } from "@/lib/store-settings";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  robots: { index: false },
};

export default function OrderPage({
  params,
  searchParams,
}: PageProps<"/order/[token]">) {
  return (
    <div className="w-full px-4 pb-8 pt-5">
      <CheckoutSteps current={3} />
      <div className="mt-5" />
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-surface" aria-busy />
        }
      >
        <OrderDetails params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function OrderDetails({
  params,
  searchParams,
}: Pick<PageProps<"/order/[token]">, "params" | "searchParams">) {
  const { token } = await params;
  const sp = await searchParams;
  const [order, settings] = await Promise.all([getOrderByToken(token), getSettings()]);
  if (!order) notFound();

  const justPlaced = sp.placed === "1";
  const cancelled = order.status === "cancelled";
  const isActive = (ACTIVE_STATUSES as readonly string[]).includes(order.status);
  // ساعت رسیدن سفارش به هر مرحله (اولین باری که به آن وضعیت رسیده)
  const timeFmt = new Intl.DateTimeFormat("fa-IR", {
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  });
  const times: Record<string, string> = {};
  for (const e of order.events) {
    if (!(e.status in times)) times[e.status] = timeFmt.format(new Date(e.at));
  }
  const phoneMasked = `${order.customerPhone.slice(0, 4)}•••${order.customerPhone.slice(-4)}`;
  const showConfirm =
    order.type === "delivery" &&
    order.confirmMinutes !== null &&
    order.confirmStartedAt !== null &&
    !cancelled &&
    (isActive || order.status === "done" || order.notReceivedAt !== null);
  const date = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(order.createdAt));

  return (
    <>
      {justPlaced && <ClearCartOnMount />}

      <RememberOrder token={token} />\n      <OrderActions items={order.items.map((item) => ({ id: item.itemId, qty: item.qty }))} type={order.type as "delivery" | "pickup"} />
      {isActive && <AutoRefresh seconds={20} />}

      <div className="rounded-2xl border border-border bg-white p-5 text-center">
        <div className="text-5xl" aria-hidden>
          {cancelled ? "🚫" : justPlaced ? "✅" : "🧾"}
        </div>
        <h1 className="mt-3 text-xl font-extrabold">
          {cancelled
            ? "این سفارش لغو شد"
            : justPlaced
              ? "سفارش شما ثبت شد"
              : "وضعیت سفارش"}
        </h1>
        <p className="mt-2 text-sm text-muted">کد پیگیری سفارش</p>
        <CopyCode code={order.code} />
        {cancelled ? (
          <p className="mt-3 inline-block rounded-full bg-surface px-4 py-1.5 text-sm font-semibold text-muted">
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </p>
        ) : (
          <>
            {isActive && order.status === "new" && (
              <p className="mt-3 text-[13px] leading-6 text-muted">
                سفارش شما در انتظار تأیید رستوران است؛ زمان تخمینی پس از تأیید اعلام می‌شود.
              </p>
            )}
            {isActive && order.status !== "new" && (
              <p className="mt-3 text-[13px] leading-6 text-muted">
                {order.estimatedMinutes !== null && order.estimatedStartedAt ? (
                  <>
                    {order.type === "pickup" ? "زمان تخمینی آماده‌شدن" : "زمان تخمینی تحویل"}:{" "}
                    <span className="font-semibold text-foreground">
                      {formatNumber(order.estimatedMinutes)} دقیقه از زمان تأیید
                    </span>
                    {" · حدود ساعت "}
                    <span className="font-semibold text-foreground" dir="ltr">
                      {new Intl.DateTimeFormat("fa-IR", {
                        timeStyle: "short",
                        timeZone: "Asia/Tehran",
                      }).format(
                        new Date(
                          new Date(order.estimatedStartedAt).getTime() +
                            order.estimatedMinutes * 60000,
                        ),
                      )}
                    </span>
                  </>
                ) : (
                  <>
                    {order.type === "pickup" ? "آماده‌سازی" : "زمان تقریبی تحویل"}:{" "}
                    <span className="font-semibold text-foreground">
                      {order.type === "pickup" ? settings.pickupTime : settings.deliveryTime}
                    </span>
                  </>
                )}
              </p>
            )}
            <div className="mt-5 border-t border-border pt-5">
              <OrderTimeline status={order.status} type={order.type} times={times} />
            </div>
          </>
        )}
        {!cancelled && <OrderIssueReport token={token} />}\n        {order.status === "done" && <OrderReview token={token} review={order.review} />}
        {order.reports.length > 0 && (
          <div className="mt-4 rounded-xl border border-border p-3 text-right">
            <h2 className="font-bold">گزارش‌های ثبت‌شدهٔ شما</h2>
            <ul className="mt-2 space-y-2 text-xs">
              {order.reports.map((report) => (
                <li key={report.id} className="border-t border-border pt-2">
                  <p className="font-semibold">{report.type === "not_received" ? "سفارش به دستم نرسیده" : report.type === "late" ? "تأخیر در سفارش" : report.type === "missing_item" ? "کمبود آیتم" : report.type === "wrong_item" ? "سفارش اشتباه" : report.type === "damaged" ? "آسیب‌دیدگی" : report.type === "quality" ? "کیفیت سفارش" : report.type === "payment" ? "مشکل پرداخت" : "سایر موارد"}</p>
                  <p className="mt-1 leading-6 text-muted">{report.message}</p>
                  <p className="mt-1 text-muted">{report.resolvedAt ? "بررسی‌شده توسط رستوران" : "در انتظار بررسی رستوران"}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        {showConfirm && order.confirmMinutes !== null && order.confirmStartedAt !== null && (
          <div className="mt-5 border-t border-border pt-5">
            <DeliveryConfirm
              token={token}
              orderId={order.id}
              startedAt={order.confirmStartedAt}
              minutes={order.confirmMinutes}
              extendCount={order.extendCount}
              notReceived={order.notReceivedAt !== null}
              confirmed={order.confirmedAt !== null}
              orderDone={order.status === "done"}
            />
          </div>
        )}
        {justPlaced && !cancelled && (
          <p className="mt-4 rounded-xl bg-surface px-3 py-2.5 text-[13px] leading-7 text-muted">
            این صفحه خودش به‌روز می‌شود. لینک آن را نگه دارید تا بعداً هم وضعیت سفارش را ببینید.
          </p>
        )}
        <a
          href={`tel:${toLatinDigits(siteConfig.phone)}`}
          className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full border border-border text-sm font-bold"
        >
          <span aria-hidden>📞</span>
          تماس با رستوران
          <span className="text-muted" dir="ltr">
            {siteConfig.phone}
          </span>
        </a>
      </div>

      <section className="mt-5 space-y-3 rounded-2xl border border-border bg-white p-5 text-sm">
        <Info label="زمان ثبت" value={date} />
        <Info label="نحوه دریافت" value={ORDER_TYPE_LABELS[order.type] ?? order.type} />
        <Info label="نام" value={order.customerName} />
        <Info label="موبایل" value={phoneMasked} ltr />
        {order.address && <Info label="آدرس" value={order.address} />}
        {order.note && <Info label="توضیحات" value={order.note} />}
        <Info
          label="روش پرداخت"
          value={PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
        />
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-white p-5">
        <h2 className="mb-3 font-extrabold">آیتم‌های سفارش</h2>
        <ul className="divide-y divide-border text-sm">
          {order.items.map((i) => (
            <li key={i.itemId} className="flex justify-between gap-3 py-2.5">
              <span>
                {i.name}{" "}
                <span className="text-muted">× {formatNumber(i.qty)}</span>
              </span>
              <span className="shrink-0 font-semibold">
                {formatPrice(i.price * i.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
          <Info label="جمع سفارش" value={formatPrice(order.subtotal)} />
          <Info
            label="هزینه ارسال"
            value={order.deliveryFee === 0 ? "رایگان" : formatPrice(order.deliveryFee)}
          />
          <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold">
            <span>مبلغ قابل پرداخت</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>

      <div className="mt-6 text-center">
        <Link href="/" prefetch={false} className="text-sm font-semibold text-brand">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </>
  );
}

function toLatinDigits(s: string): string {
  return s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}

function Info({
  label,
  value,
  ltr,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="shrink-0 text-muted">{label}</span>
      <span className="text-left font-semibold" dir={ltr ? "ltr" : undefined}>
        {value}
      </span>
    </div>
  );
}
