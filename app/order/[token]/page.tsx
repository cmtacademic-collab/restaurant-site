import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ClearCartOnMount from "@/components/ClearCartOnMount";
import { siteConfig } from "@/config/site";
import { formatNumber, formatPrice } from "@/lib/format";
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
} from "@/lib/order-meta";
import { getOrderByToken } from "@/lib/orders";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  robots: { index: false },
};

export default function OrderPage({
  params,
  searchParams,
}: PageProps<"/order/[token]">) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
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
  const order = await getOrderByToken(token);
  if (!order) notFound();

  const justPlaced = sp.placed === "1";
  const phoneMasked = `${order.customerPhone.slice(0, 4)}•••${order.customerPhone.slice(-4)}`;
  const date = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(order.createdAt));

  return (
    <>
      {justPlaced && <ClearCartOnMount />}

      <div className="rounded-2xl border border-border bg-white p-6 text-center">
        <div className="text-5xl" aria-hidden>
          {justPlaced ? "✅" : "🧾"}
        </div>
        <h1 className="mt-3 text-xl font-extrabold">
          {justPlaced ? "سفارش شما ثبت شد" : "وضعیت سفارش"}
        </h1>
        <p className="mt-2 text-sm text-muted">کد پیگیری سفارش</p>
        <p className="mt-1 text-3xl font-extrabold tracking-wider text-brand" dir="ltr">
          {order.code}
        </p>
        <p className="mt-3 inline-block rounded-full bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand">
          {ORDER_STATUS_LABELS[order.status] ?? order.status}
        </p>
        {justPlaced && (
          <p className="mt-4 text-sm leading-7 text-muted">
            رستوران به‌زودی سفارش را تأیید می‌کند. برای هرگونه سؤال با شماره{" "}
            <span className="font-semibold text-foreground">{siteConfig.phone}</span>{" "}
            تماس بگیرید و کد پیگیری را اعلام کنید.
          </p>
        )}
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
        <Link href="/" className="text-sm font-semibold text-brand">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </>
  );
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
