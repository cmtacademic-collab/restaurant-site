"use client";

import { siteConfig } from "@/config/site";
import { useStoreSettings } from "@/lib/store-context";
import { formatPrice } from "@/lib/format";
import { ORDER_TYPE_LABELS } from "@/lib/order-meta";
import { useOrderMode } from "@/lib/use-cart";
import type { OrderMode } from "@/lib/order-mode-store";

const OPTIONS: { value: OrderMode; icon: string }[] = [
  { value: "delivery", icon: "🛵" },
  { value: "pickup", icon: "🏪" },
];

// انتخاب «ارسال با پیک رستوران» یا «تحویل حضوری»، همراه با زمان و هزینه
export default function DeliveryModeToggle() {
  const { mode, setMode } = useOrderMode();
  const { deliveryTime, pickupTime } = useStoreSettings();

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="نحوه دریافت سفارش"
        className="grid grid-cols-2 gap-1 rounded-full bg-surface p-1"
      >
        {OPTIONS.map((o) => {
          const on = mode === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setMode(o.value)}
              className={`rounded-full px-3 py-2.5 text-sm font-bold transition ${
                on ? "bg-brand text-on-brand shadow-sm" : "text-muted"
              }`}
            >
              <span aria-hidden>{o.icon}</span> {ORDER_TYPE_LABELS[o.value]}
            </button>
          );
        })}
      </div>

      <ul className="mt-3 space-y-1.5 text-[13px] leading-6">
        {mode === "delivery" ? (
          <>
            <Info icon="🕒" label="زمان تحویل" value={deliveryTime} />
            <Info
              icon="🛵"
              label="هزینه ارسال"
              value={formatPrice(siteConfig.deliveryFee)}
            />
            <Info
              icon="🎁"
              label="ارسال رایگان"
              value={`برای سفارش بالای ${formatPrice(siteConfig.freeDeliveryOver)}`}
            />
          </>
        ) : (
          <>
            <Info icon="🕒" label="زمان آماده‌سازی" value={pickupTime} />
            <Info icon="💸" label="هزینه ارسال" value="ندارد" />
            <Info icon="📍" label="آدرس رستوران" value={siteConfig.address} />
          </>
        )}
      </ul>
    </div>
  );
}

function Info({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <li className="flex items-start gap-2">
      <span aria-hidden>{icon}</span>
      <span className="text-muted">{label}:</span>
      <span className="font-semibold">{value}</span>
    </li>
  );
}
