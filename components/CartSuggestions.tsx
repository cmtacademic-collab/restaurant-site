"use client";

import Image from "next/image";
import { formatNumber } from "@/lib/format";
import { useMenu } from "@/lib/menu-context";
import { useCart } from "@/lib/use-cart";

// قبل از نهایی کردن سفارش: غذاهای پرطرفدار (موجود و غیرتکراری در سبد) برای افزودن سریع.
// فعلاً بر اساس علامت «پرطرفدار» منو است؛ بعداً می‌شود از پرفروش‌ترین‌های واقعی سفارش‌ها خواند.
export default function CartSuggestions() {
  const { categories } = useMenu();
  const { items, add } = useCart();
  const inCart = new Set(items.map((i) => i.id));

  const picks = categories
    .flatMap((c) => c.items)
    .filter((i) => i.popular && i.available !== false && !inCart.has(i.id))
    .slice(0, 6);

  if (picks.length === 0) return null;

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-white p-4">
      <h2 className="font-extrabold">🔥 پرطرفدارها</h2>
      <p className="mt-0.5 text-xs text-muted">
        شاید این‌ها را هم دوست داشته باشید.
      </p>
      <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
        {picks.map((item) => (
          <div
            key={item.id}
            className="w-36 shrink-0 rounded-xl border border-border bg-white p-2"
          >
            <div className="relative grid h-24 place-items-center overflow-hidden rounded-lg bg-linear-to-br from-brand-soft to-white text-4xl">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  unoptimized={item.image.startsWith("/uploads/")}
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              ) : (
                <span aria-hidden>{item.emoji}</span>
              )}
            </div>
            <div className="mt-2 line-clamp-1 text-sm font-bold">{item.name}</div>
            <div className="mt-0.5 text-xs text-muted">
              {formatNumber(item.price)} تومان
            </div>
            <button
              type="button"
              onClick={() => add(item.id)}
              className="mt-2 w-full rounded-full bg-brand py-1.5 text-xs font-bold text-on-brand transition active:scale-95"
            >
              + افزودن
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
