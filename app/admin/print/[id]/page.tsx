import { notFound } from "next/navigation";
import { Suspense } from "react";
import PrintControls from "@/components/admin/PrintControls";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/order-meta";
import { getAdminOrder } from "@/lib/orders";

// فیش چاپی سفارش، مناسب پرینتر حرارتی ۸۰ میلی‌متری و پرینتر معمولی.
// kind=kitchen: فقط آنچه آشپزخانه لازم دارد (بدون قیمت و بدون اطلاعات مشتری)
// kind=full: برای پیک و صندوق (آدرس، تلفن، قیمت‌ها)
export default function PrintPage(props: PageProps<"/admin/print/[id]">) {
  // خواندن کوکی و پارامترها باید داخل Suspense باشد (مثل بقیهٔ صفحه‌های پنل)
  return (
    <Suspense fallback={<div className="h-dvh animate-pulse bg-surface" aria-busy />}>
      <Ticket {...props} />
    </Suspense>
  );
}

async function Ticket({ params, searchParams }: PageProps<"/admin/print/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const kind = (Array.isArray(sp.kind) ? sp.kind[0] : sp.kind) === "full" ? "full" : "kitchen";
  const auto = (Array.isArray(sp.auto) ? sp.auto[0] : sp.auto) === "1";
  const order = await getAdminOrder(Number(id));
  if (!order) notFound();

  const isPickup = order.type === "pickup";
  const full = kind === "full";

  return (
    <div className="min-h-dvh bg-surface print:bg-white">
      <style>{`@page { size: 80mm auto; margin: 0; }
@media print { html, body { background: #fff !important; } }`}</style>
      <PrintControls id={order.id} kind={kind} auto={auto} />

      <article
        className="mx-auto w-[80mm] max-w-full bg-white px-[5mm] py-[5mm] text-black print:w-full print:max-w-none"
        aria-label="فیش سفارش"
      >
        <header className="border-b-2 border-dashed border-black pb-3 text-center">
          <p className="text-sm font-bold">{siteConfig.name}</p>
          <p className="mt-1 text-4xl font-extrabold tracking-widest" dir="ltr">
            {order.code}
          </p>
          <p className="mt-1 text-xs">{formatDateTime(order.createdAt)}</p>
          <p className="mx-auto mt-2 w-fit rounded border-2 border-black px-3 py-0.5 text-lg font-extrabold">
            {isPickup ? "🏪 تحویل حضوری" : "🛵 ارسال با پیک"}
          </p>
        </header>

        <ul className="divide-y divide-dashed divide-black/50 py-1">
          {order.items.map((i) => (
            <li key={i.itemId} className="flex items-baseline gap-3 py-2">
              <span className="min-w-[2.2ch] text-2xl font-extrabold">{formatNumber(i.qty)}×</span>
              <span className="flex-1 text-lg font-bold leading-7">{i.name}</span>
              {full && <span className="shrink-0 text-sm">{formatPrice(i.price * i.qty)}</span>}
            </li>
          ))}
        </ul>

        {order.note && (
          <div className="mt-2 border-2 border-black p-2">
            <p className="text-xs font-bold">توضیحات مشتری:</p>
            <p className="text-lg font-extrabold leading-7">{order.note}</p>
          </div>
        )}

        {full && (
          <>
            <div className="mt-3 space-y-1 border-t-2 border-dashed border-black pt-3 text-sm">
              <p>
                <span className="font-bold">نام:</span> {order.customerName}
              </p>
              <p dir="rtl">
                <span className="font-bold">موبایل:</span>{" "}
                <span dir="ltr" className="text-lg font-extrabold">
                  {order.customerPhone}
                </span>
              </p>
              {!isPickup && order.address && (
                <p className="leading-7">
                  <span className="font-bold">آدرس:</span> {order.address}
                </p>
              )}
            </div>
            <div className="mt-3 space-y-1 border-t-2 border-dashed border-black pt-3 text-sm">
              <p className="flex justify-between">
                <span>جمع سفارش</span>
                <span>{formatPrice(order.subtotal)}</span>
              </p>
              <p className="flex justify-between">
                <span>هزینه ارسال</span>
                <span>{order.deliveryFee === 0 ? "رایگان" : formatPrice(order.deliveryFee)}</span>
              </p>
              <p className="flex justify-between text-lg font-extrabold">
                <span>مبلغ قابل پرداخت</span>
                <span>{formatPrice(order.total)}</span>
              </p>
              <p className="text-center text-xs">
                {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
              </p>
            </div>
          </>
        )}

        <p className="mt-4 text-center text-[11px]">— {siteConfig.name} —</p>
      </article>
    </div>
  );
}
