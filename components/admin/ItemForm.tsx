"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveItemAction, type ItemFormState } from "@/app/admin/(panel)/menu/actions";

const inputClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export type ItemFormValues = {
  id: string;
  name: string;
  description: string;
  price: string;
  emoji: string;
  image: string;
  categoryId: string;
  popular: boolean;
  available: boolean;
};

export default function ItemForm({
  values,
  categories,
}: {
  values: ItemFormValues;
  categories: { id: string; title: string }[];
}) {
  const [state, action, pending] = useActionState<ItemFormState, FormData>(saveItemAction, null);
  const e = state?.errors ?? {};

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-border bg-white p-4">
      <input type="hidden" name="id" value={values.id} />

      <Field label="نام غذا" error={e.name}>
        <input name="name" defaultValue={values.name} className={inputClass} />
      </Field>

      <Field label="توضیحات (مواد و همراهی‌ها)" error={e.description}>
        <textarea name="description" defaultValue={values.description} rows={2} className={inputClass} />
      </Field>

      <Field label="قیمت (تومان)" error={e.price}>
        <input
          name="price"
          defaultValue={values.price}
          inputMode="numeric"
          dir="ltr"
          placeholder="285000"
          className={`${inputClass} text-right`}
        />
      </Field>

      <Field label="دسته" error={e.category}>
        <select name="category" defaultValue={values.categoryId} className={inputClass}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </Field>

      <Field label="ایموجی (تا وقتی عکس نیست نمایش داده می‌شود)" error={e.emoji}>
        <input name="emoji" defaultValue={values.emoji} className={inputClass} />
      </Field>

      <Field label="مسیر عکس (اختیاری، مثل /menu/koobideh.jpg)" error={e.image}>
        <input name="image" defaultValue={values.image} dir="ltr" className={`${inputClass} text-right`} />
      </Field>

      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input type="checkbox" name="available" defaultChecked={values.available} className="h-5 w-5 accent-[var(--brand)]" />
        موجود است (قابل سفارش)
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input type="checkbox" name="popular" defaultChecked={values.popular} className="h-5 w-5 accent-[var(--brand)]" />
        برچسب «پرطرفدار» داشته باشد
      </label>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 flex-1 rounded-full bg-brand text-base font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-50"
        >
          {pending ? "در حال ذخیره..." : "ذخیره"}
        </button>
        <Link
          href="/admin/menu"
          className="grid min-h-12 place-items-center rounded-full border border-border px-5 text-sm font-semibold"
        >
          انصراف
        </Link>
      </div>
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
