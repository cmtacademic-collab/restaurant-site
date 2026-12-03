"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { formatNumber } from "@/lib/format";
import { lastOrderStore } from "@/lib/last-order-store";
import { useCart, useCartDrawer } from "@/lib/use-cart";

// نوار تب پایین (مثل اپ): خانه، سبد، سفارش من، تماس.
// در صفحهٔ ثبت سفارش نمایش داده نمی‌شود (آنجا نوار ثابت خودش را دارد).
const HIDDEN_ON = ["/checkout"];

function toLatinDigits(s: string): string {
  return s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}

export default function BottomTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, subtotal } = useCart();
  const { setOpen } = useCartDrawer();
  const lastOrder = useSyncExternalStore(
    lastOrderStore.subscribe,
    lastOrderStore.getSnapshot,
    lastOrderStore.getServerSnapshot,
  );
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(false), 2200);
    return () => clearTimeout(id);
  }, [hint]);

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  const onHome = pathname === "/";
  const onCart = pathname === "/cart";
  const onOrder = pathname.startsWith("/order/");

  const tab =
    "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold";
  const on = "text-brand";
  const off = "text-muted";

  return (
    <nav
      aria-label="منوی اصلی"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30"
    >
      <div className="app-fixed pointer-events-auto relative border-t border-border bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.06)]">
        {hint && (
          <p
            role="status"
            className="absolute inset-x-4 -top-12 rounded-xl bg-foreground px-4 py-2.5 text-center text-xs leading-6 text-white"
          >
            هنوز سفارشی از این دستگاه ثبت نشده است.
          </p>
        )}
        <div className="flex items-stretch">
          <Link
            href="/"
            prefetch={false}
            aria-current={onHome ? "page" : undefined}
            className={`${tab} ${onHome ? on : off}`}
          >
            <Icon name="home" />
            خانه
          </Link>

          <button
            type="button"
            onClick={() =>
              count > 0 && !onCart ? setOpen(true) : router.push("/cart")
            }
            aria-current={onCart ? "page" : undefined}
            className={`${tab} ${onCart ? on : off}`}
          >
            <span className="relative">
              <Icon name="cart" />
              {count > 0 && (
                <span className="absolute -end-2.5 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] leading-none text-on-brand">
                  {formatNumber(count)}
                </span>
              )}
            </span>
            {count > 0 ? (
              <span className="text-brand">{formatNumber(subtotal)}</span>
            ) : (
              "سبد خرید"
            )}
          </button>

          {lastOrder ? (
            <Link
              href={`/order/${lastOrder}`}
              aria-current={onOrder ? "page" : undefined}
              className={`${tab} ${onOrder ? on : off}`}
            >
              <Icon name="receipt" />
              سفارش من
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setHint(true)}
              className={`${tab} ${off}`}
            >
              <Icon name="receipt" />
              سفارش من
            </button>
          )}

          <a href={`tel:${toLatinDigits(siteConfig.phone)}`} className={`${tab} ${off}`}>
            <Icon name="phone" />
            تماس
          </a>
        </div>
      </div>
    </nav>
  );
}

function Icon({ name }: { name: "home" | "cart" | "receipt" | "phone" }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "home")
    return (
      <svg {...common}>
        <path d="M3 11.5 12 4l9 7.5" />
        <path d="M5.5 10v9.5h13V10" />
      </svg>
    );
  if (name === "cart")
    return (
      <svg {...common}>
        <path d="M3 4h2.5l2 11h10l2-8H7" />
        <circle cx="9" cy="19.5" r="1.2" />
        <circle cx="17" cy="19.5" r="1.2" />
      </svg>
    );
  if (name === "receipt")
    return (
      <svg {...common}>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
        <path d="M9 8h6M9 12h6" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  );
}
