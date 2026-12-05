"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/(site)/checkout/actions";
import { siteConfig } from "@/config/site";
import { formatNumber, formatPrice } from "@/lib/format";
import { ORDER_TYPE_LABELS } from "@/lib/order-meta";
import { computeOrder } from "@/lib/pricing";
import { useMenu } from "@/lib/menu-context";
import { useStoreSettings, useStoreState } from "@/lib/store-context";
import StoreClosedNotice from "./StoreClosedNotice";
import { useCart, useOrderMode } from "@/lib/use-cart";

// متن ۱۶ پیکسل: جلوی بزرگ‌نمایی خودکار صفحه در iPhone هنگام تایپ را می‌گیرد
const inputClass =
  "w-full min-h-12 rounded-xl border bg-white px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function CheckoutForm() {
  const { items: cartItems } = useCart();
  const { findItem } = useMenu();
  const { deliveryTime, pickupTime } = useStoreSettings();
  const storeState = useStoreState();
  const closed = storeState !== null && !storeState.open;
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    placeOrder,
    null,
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // نحوهٔ دریافت از انتخاب صفحهٔ اصلی/سبد می‌آید و همین‌جا هم قابل تغییر است
  const { mode: type, setMode: setType } = useOrderMode();
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const lines = useMemo(
    () => cartItems.map((i) => ({ id: i.id, qty: i.qty })),
    [cartItems],
  );
  const order = useMemo(() => computeOrder(lines, type, findItem), [lines, type, findItem]);

  // بعد از خطای اعتبارسنجی، اولین فیلد اشتباه را نشان بده
  useEffect(() => {
    if (state?.errors && Object.keys(state.errors).length > 0) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (cartItems.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white px-6 py-16 text-center">
        <div className="text-6xl" aria-hidden>
          🍽️
        </div>
        <p className="mt-4 text-lg font-bold">سبد خرید شما خالی است</p>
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

  const errors = state?.errors ?? {};

  return (
    <form
      action={formAction}
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
    >
      <StoreClosedNotice />
      <input type="hidden" name="cart" value={JSON.stringify(lines)} />
      {/* مبلغی که مشتری دیده؛ اگر قیمت‌ها وسط کار عوض شده باشند، سرور متوجه می‌شود */}
      <input type="hidden" name="expected" value={order.total} />
      {/* فیلد مخفی ضد ربات */}
      <div aria-hidden className="hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <Card title="نحوه دریافت" icon="🛵">
        <div
          role="radiogroup"
          aria-label="نحوه دریافت سفارش"
          className="grid grid-cols-2 gap-1 rounded-full bg-surface p-1"
        >
          {(["delivery", "pickup"] as const).map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-full px-3 py-2.5 text-center text-sm font-bold transition ${
                type === t ? "bg-brand text-on-brand shadow-sm" : "text-muted"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                className="sr-only"
              />
              {t === "delivery" ? "🛵 " : "🏪 "}
              {ORDER_TYPE_LABELS[t]}
            </label>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-2 text-[13px] leading-6 text-muted">
          <span aria-hidden>{type === "delivery" ? "🕒" : "📍"}</span>
          {type === "delivery"
            ? `زمان تحویل: ${deliveryTime}`
            : `آماده‌سازی ${pickupTime} · آدرس رستوران: ${siteConfig.address}`}
        </p>
      </Card>

      <Card title="مشخصات شما" icon="👤">
        <div className="space-y-4">
          <Field label="نام و نام خانوادگی" error={errors.name}>
            <input
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              className={`${inputClass} ${errors.name ? "border-brand" : "border-border"}`}
            />
          </Field>

          <Field
            label="شماره موبایل"
            error={errors.phone}
            hint="پیک و رستوران برای هماهنگی با همین شماره تماس می‌گیرند."
          >
            <input
              name="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              aria-invalid={errors.phone ? true : undefined}
              className={`${inputClass} text-right ${errors.phone ? "border-brand" : "border-border"}`}
            />
          </Field>

          {type === "delivery" && (
            <Field label="آدرس کامل" error={errors.address}>
              <textarea
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                autoComplete="street-address"
                placeholder="شهر، خیابان، کوچه، پلاک، واحد"
                aria-invalid={errors.address ? true : undefined}
                className={`${inputClass} ${errors.address ? "border-brand" : "border-border"}`}
              />
            </Field>
          )}

          <Field label="توضیحات (اختیاری)" error={errors.note}>
            <textarea
              name="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="مثلاً: بدون پیاز، زنگ نزنید و ..."
              aria-invalid={errors.note ? true : undefined}
              className={`${inputClass} ${errors.note ? "border-brand" : "border-border"}`}
            />
          </Field>
        </div>
      </Card>

      <Card title="روش پرداخت" icon="💵">
        <div className="flex items-center gap-3 rounded-xl border border-brand bg-brand-soft px-4 py-3">
          <span
            aria-hidden
            className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] text-on-brand"
          >
            ✓
          </span>
          <div className="text-sm leading-6">
            <p className="font-bold">پرداخت در محل</p>
            <p className="text-muted">نقد یا کارت‌خوان، هنگام تحویل</p>
          </div>
        </div>
      </Card>

      <Card title="خلاصه سفارش" icon="🧾">
        <ul className="space-y-2.5 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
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
          <Row label="جمع سفارش" value={formatPrice(order.subtotal)} />
          <Row
            label="هزینه ارسال"
            value={order.deliveryFee === 0 ? "رایگان" : formatPrice(order.deliveryFee)}
          />
        </div>
        <Link
          href="/cart"
          className="mt-3 inline-block text-sm font-semibold text-brand"
        >
          ویرایش سبد خرید
        </Link>
      </Card>

      {state?.message && (
        <p
          role="alert"
          className="rounded-xl bg-brand-soft px-4 py-3 text-sm leading-6 text-brand"
        >
          {state.message}
        </p>
      )}

      {/* نوار ثابت پایین: مبلغ و دکمه ثبت نهایی */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
        <div className="app-fixed pointer-events-auto border-t border-border bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgb(0_0_0/0.06)]">
          {!order.meetsMinOrder && (
            <p className="mb-2 text-center text-xs leading-6 text-muted">
              حداقل مبلغ سفارش {formatPrice(siteConfig.minOrder)} است.
            </p>
          )}
          <div className="flex items-center gap-3">
            <div className="shrink-0 leading-6">
              <p className="text-xs text-muted">مبلغ قابل پرداخت</p>
              <p className="text-base font-extrabold">{formatPrice(order.total)}</p>
            </div>
            <button
              type="submit"
              disabled={pending || !order.meetsMinOrder || closed}
              className="min-h-12 flex-1 rounded-full bg-brand px-4 text-base font-bold text-on-brand transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "در حال ثبت..." : closed ? "الان سفارش نمی‌گیریم" : "ثبت نهایی سفارش"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 font-extrabold">
        <span aria-hidden>{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-brand">{error}</span>
      ) : (
        hint && <span className="mt-1.5 block text-xs leading-6 text-muted">{hint}</span>
      )}
    </label>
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
