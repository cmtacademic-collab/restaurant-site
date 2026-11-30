"use client";

import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/use-cart";

export default function CartSummary() {
  const {
    subtotal,
    delivery,
    total,
    meetsMinOrder,
    amountToFreeDelivery,
  } = useCart();

  return (
    <div className="space-y-2 text-sm">
      <Row label="جمع سفارش" value={formatPrice(subtotal)} />
      <Row
        label="هزینه ارسال"
        value={delivery === 0 ? "رایگان" : formatPrice(delivery)}
      />
      <div className="flex items-center justify-between border-t border-border pt-3 text-base font-extrabold">
        <span>مبلغ قابل پرداخت</span>
        <span>{formatPrice(total)}</span>
      </div>

      {amountToFreeDelivery > 0 && (
        <p className="rounded-xl bg-brand-soft px-3 py-2 text-xs leading-6 text-brand">
          با {formatPrice(amountToFreeDelivery)} خرید بیشتر، ارسال رایگان می‌شود.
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
