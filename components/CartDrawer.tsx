"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart, useCartDrawer } from "@/lib/use-cart";
import CartLines from "./CartLines";
import CartSummary from "./CartSummary";
import UnavailableNotice from "./UnavailableNotice";

// سبد خرید به‌شکل «شیت» از پایین صفحه باز می‌شود (مثل اپ‌های موبایل)
export default function CartDrawer() {
  const { open, setOpen } = useCartDrawer();
  const { count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, setOpen]);

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50">
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="سبد خرید"
          aria-hidden={!open}
          inert={!open}
          className={`app-fixed pointer-events-auto flex max-h-[88dvh] flex-col rounded-t-3xl bg-white transition-transform duration-300 ${
            open ? "translate-y-0 shadow-2xl" : "translate-y-full"
          }`}
        >
          <div className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-border" aria-hidden />
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
            <h2 className="text-lg font-extrabold">سبد خرید</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-surface"
              aria-label="بستن سبد خرید"
            >
              ×
            </button>
          </div>

          {count === 0 ? (
            <div className="grid flex-1 place-items-center px-6 py-12 text-center">
              <div>
                <div className="text-5xl" aria-hidden>
                  🍽️
                </div>
                <p className="mt-3 font-bold">سبد خرید شما خالی است</p>
                <p className="mt-1 text-sm text-muted">
                  از منو غذای مورد علاقه‌تان را اضافه کنید.
                </p>
                <div className="text-start">
                  <UnavailableNotice />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-on-brand hover:bg-brand-dark"
                >
                  بازگشت به منو
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto px-4">
                <CartLines />
              </div>
              <div className="shrink-0 space-y-4 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <CartSummary />
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="block rounded-full bg-brand py-3 text-center text-base font-bold text-on-brand transition hover:bg-brand-dark"
                >
                  مشاهده سبد و ادامه سفارش
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
