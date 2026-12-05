"use client";

import Link from "next/link";
import { useStoreState } from "@/lib/store-context";
import { useCart } from "@/lib/use-cart";
import StoreClosedNotice from "./StoreClosedNotice";
import CartLines from "./CartLines";
import CartSuggestions from "./CartSuggestions";
import DeliveryModeToggle from "./DeliveryModeToggle";
import CartSummary from "./CartSummary";
import UnavailableNotice from "./UnavailableNotice";

export default function CartPageContent() {
  const { count, clear, meetsMinOrder } = useCart();
  const storeState = useStoreState();
  const closed = storeState !== null && !storeState.open;

  if (count === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white px-6 py-16 text-center">
        <div className="text-6xl" aria-hidden>
          🍽️
        </div>
        <p className="mt-4 text-lg font-bold">سبد خرید شما خالی است</p>
        <p className="mt-1 text-sm text-muted">
          از منو غذای مورد علاقه‌تان را انتخاب کنید.
        </p>
        <div className="text-start">
          <UnavailableNotice />
        </div>
        <Link
          href="/#menu"
          prefetch={false}
          className="mt-6 inline-block rounded-full bg-brand px-7 py-3 text-sm font-bold text-on-brand hover:bg-brand-dark"
        >
          مشاهده منو
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <section className="rounded-2xl border border-border bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold">آیتم‌های سفارش</h2>
          <button
            type="button"
            onClick={clear}
            className="text-xs text-muted hover:text-brand"
          >
            خالی کردن سبد
          </button>
        </div>
        <CartLines />
        <Link
          href="/#menu"
          prefetch={false}
          className="mt-2 inline-block text-sm font-semibold text-brand"
        >
          + افزودن غذای بیشتر
        </Link>
      </section>

      <CartSuggestions />

      <aside className="h-fit space-y-4 rounded-2xl border border-border bg-white p-4">
        <h2 className="font-extrabold">نحوه دریافت</h2>
        <DeliveryModeToggle />
        <h2 className="border-t border-border pt-4 font-extrabold">خلاصه سفارش</h2>
        <CartSummary />
        <StoreClosedNotice />
        {meetsMinOrder && !closed ? (
          <Link
            href="/checkout"
            className="block rounded-full bg-brand py-3 text-center text-base font-bold text-on-brand transition hover:bg-brand-dark"
          >
            ادامه و ثبت سفارش
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full bg-brand/40 py-3 text-base font-bold text-on-brand"
          >
            {closed ? "الان سفارش نمی‌گیریم" : "ادامه و ثبت سفارش"}
          </button>
        )}
        <p className="text-center text-xs text-muted">
          پرداخت به‌صورت نقدی یا کارت‌خوان هنگام تحویل انجام می‌شود.
        </p>
      </aside>
    </div>
  );
}
