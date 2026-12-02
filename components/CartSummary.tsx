"use client";

import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/use-cart";

export default function CartSummary() {
  const {
    mode,
    subtotal,
    delivery,
    total,
    meetsMinOrder,
    amountToFreeDelivery,
  } = useCart();
  const progress = Math.min(100, (subtotal / siteConfig.freeDeliveryOver) * 100);

  return (
    <div className="space-y-2 text-sm">
      <Row label="جمع سفارش" value={formatPrice(subtotal)} />
      <Row
        label="هزینه ارسال"
        value={
          mode === "pickup"
            ? "ندارد (تحویل حضوری)"
            : delivery === 0
              ? "رایگان"
              : formatPrice(delivery)
        }
      />
      <div className="flex items-center justify-between border-t border-border pt-3 text-base font-extrabold">
        <span>مبلغ قابل پرداخت</span>
        <span>{formatPrice(total)}</span>
      </div>

      {mode === "delivery" && subtotal > 0 && amountToFreeDelivery > 0 && (
        <div className="rounded-xl bg-brand-soft px-3 py-2 text-xs leading-6 text-brand">
          <p>
            🎁 با {formatPrice(amountToFreeDelivery)} خرید بیشتر، ارسال رایگان می‌شود.
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      {mode === "delivery" && subtotal > 0 && amountToFreeDelivery === 0 && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs leading-6 text-emerald-700">
          🎉 ارسال این سفارش رایگان است.
        </p>
      )}
      {!meetsMinOrder && (
        <p className="rounded-xl bg-surface px-3 py-2 text-xs leading-6 text-muted">
          حداقل مبلغ سفارش {formatPrice(siteConfig.minOrder)} است.
        </p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
