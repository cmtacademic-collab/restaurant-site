"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { formatNumber } from "@/lib/format";
import { lastOrderStore } from "@/lib/last-order-store";
import { useCart, useCartDrawer } from "@/lib/use-cart";

// نوار تب پایین با ظاهر شناور و شیشه‌ای؛ در صفحهٔ ثبت سفارش نمایش داده نمی‌شود.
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
    "group relative flex min-h-[62px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[20px] px-1.5 py-2 text-[10px] font-bold leading-tight transition-all duration-300 ease-out active:scale-[0.94]";
  const activeTab =
    "bg-white/90 text-brand shadow-[0_3px_14px_rgba(30,35,45,0.09),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-white/90";
  const inactiveTab =
    "text-muted hover:bg-white/55 hover:text-foreground";

  return (
    <nav
      aria-label="منوی اصلی"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30"
    >
      <div className="app-fixed pointer-events-auto px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-2">
        {hint && (
          <p
            role="status"
            className="absolute inset-x-7 -top-11 rounded-2xl border border-white/60 bg-foreground/90 px-4 py-2.5 text-center text-xs leading-6 text-white shadow-xl backdrop-blur-xl"
          >
            هنوز سفارشی از این دستگاه ثبت نشده است.
          </p>
        )}
        <div className="relative flex items-stretch gap-1.5 rounded-[28px] border border-white/80 bg-white/75 p-1.5 shadow-[0_12px_36px_rgba(25,30,40,0.14),0_2px_8px_rgba(25,30,40,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-black/[0.035] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/65">
          <Link
            href="/"
            prefetch={false}
            aria-current={onHome ? "page" : undefined}
            className={`${tab} ${onHome ? activeTab : inactiveTab}`}
          >
            <Icon name="home" active={onHome} />
            <span>خانه</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              count > 0 && !onCart ? setOpen(true) : router.push("/cart")
            }
            aria-current={onCart ? "page" : undefined}
            className={`${tab} ${onCart ? activeTab : inactiveTab}`}
          >
            <span className="relative">
              <Icon name="cart" active={onCart} />
              {count > 0 && (
                <span className="absolute -end-3 -top-2 grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-white bg-brand px-1 text-[9px] font-extrabold leading-none text-on-brand shadow-sm">
                  {formatNumber(count)}
                </span>
              )}
            </span>
            {count > 0 ? (
              <span className="max-w-full truncate text-[9px] tabular-nums text-brand">
                {formatNumber(subtotal)}
              </span>
            ) : (
              <span>سبد خرید</span>
            )}
          </button>

          {lastOrder ? (
            <Link
              href={`/order/${lastOrder}`}
              aria-current={onOrder ? "page" : undefined}
              className={`${tab} ${onOrder ? activeTab : inactiveTab}`}
            >
              <Icon name="receipt" active={onOrder} />
              <span>سفارش من</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setHint(true)}
              className={`${tab} ${inactiveTab}`}
            >
              <Icon name="receipt" />
              <span>سفارش من</span>
            </button>
          )}

          <a
            href={`tel:${toLatinDigits(siteConfig.phone)}`}
            className={`${tab} ${inactiveTab}`}
          >
            <Icon name="phone" />
            <span>تماس</span>
          </a>
        </div>
      </div>
    </nav>
  );
}

function Icon({
  name,
  active = false,
}: {
  name: "home" | "cart" | "receipt" | "phone";
  active?: boolean;
}) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: `transition-transform duration-300 ${active ? "-translate-y-0.5 scale-105" : "group-hover:-translate-y-0.5"}`,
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
