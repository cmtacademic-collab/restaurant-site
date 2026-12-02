"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/(site)/checkout/actions";
import { siteConfig } from "@/config/site";
import { formatNumber, formatPrice } from "@/lib/format";
import { ORDER_TYPE_LABELS } from "@/lib/order-meta";
import { computeOrder } from "@/lib/pricing";
import { useMenu } from "@/lib/menu-context";
import { useCart, useOrderMode } from "@/lib/use-cart";

const inputClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function CheckoutForm() {
  const { items: cartItems } = useCart();
  const { findItem } = useMenu();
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
    <form action={formAction} className="grid gap-6">
      <div className="space-y-5 rounded-2xl border border-border bg-white p-5">
        <h2 className="font-extrabold">اطلاعات سفارش</h2>

        <input type="hidden" name="cart" value={JSON.stringify(lines)} />
        {/* مبلغی که مشتری دیده؛ اگر قیمت‌ها وسط کار عوض شده باشند، سرور متوجه می‌شود */}
        <input type="hidden" name="expected" value={order.total} />
        {/* فیلد مخفی ضد ربات */}
        <div aria-hidden className="hidden">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">نحوه دریافت</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["delivery", "pickup"] as const).map((t) => (
              <label
                key={t}
                className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold transition ${
                  type === t
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border hover:border-brand"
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
          {type === "pickup" && (
            <p className="mt-2 text-xs leading-6 text-muted">
              آدرس رستوران: {siteConfig.address}
            </p>
          )}
        </fieldset>

        <Field label="نام و نام خانوادگی" error={errors.name}>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className={inputClass}
          />
        </Field>

        <Field label="شماره موبایل" error={errors.phone}>
          <input
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="09123456789"
            className={`${inputClass} text-right`}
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
              className={inputClass}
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
            className={inputClass}
          />
        </Field>

        <div className="rounded-xl bg-surface px-4 py-3 text-sm">
          <span className="font-semibold">روش پرداخت:</span> پرداخت در محل
          (هنگام تحویل)
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-border bg-white p-5">
        <h2 className="font-extrabold">خلاصه سفارش</h2>
        <ul className="space-y-2 text-sm">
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
        <div className="space-y-2 border-t border-border pt-3 text-sm">
          <Row label="جمع سفارش" value={formatPrice(order.subtotal)} />
          <Row
            label="هزینه ارسال"
            value={order.deliveryFee === 0 ? "رایگان" : formatPrice(order.deliveryFee)}
          />
          <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold">
            <span>مبلغ قابل پرداخت</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        {state?.message && (
          <p
            role="alert"
            className="rounded-xl bg-brand-soft px-3 py-2 text-sm leading-6 text-brand"
          >
            {state.message}
          </p>
        )}
        {!order.meetsMinOrder && (
          <p className="rounded-xl bg-surface px-3 py-2 text-xs leading-6 text-muted">
            حداقل مبلغ سفارش {formatPrice(siteConfig.minOrder)} است.
          </p>
        )}

        <button
          type="submit"
          disabled={pending || !order.meetsMinOrder}
          className="w-full rounded-full bg-brand py-3 text-base font-bold text-on-brand transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
        </button>
        <Link
          href="/cart"
          className="block text-center text-sm text-muted hover:text-brand"
        >
          بازگشت به سبد خرید
        </Link>
      </aside>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-brand">{error}</span>}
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
