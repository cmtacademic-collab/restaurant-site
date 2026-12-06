"use client";

import { submitOrderReportAction } from "@/app/(site)/order/[token]/actions";

const choices = [
  ["not_received", "سفارشم به دستم نرسیده"],
  ["late", "سفارشم با تأخیر رسیده یا در راه است"],
  ["missing_item", "یک یا چند قلم از سفارش کم است"],
  ["wrong_item", "غذای اشتباه دریافت کردم"],
  ["damaged", "سفارش آسیب‌دیده یا ریخته است"],
  ["quality", "مشکل کیفیت یا آماده‌سازی غذا"],
  ["payment", "مشکل مبلغ یا پرداخت"],
  ["other", "موضوع دیگری درباره سفارش دارم"],
];

export default function OrderIssueReport({ token }: { token: string }) {
  return (
    <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-right">
      <h2 className="font-extrabold text-amber-900">مشکل یا عدم دریافت سفارش؟</h2>
      <p className="mt-1 text-xs leading-6 text-amber-900/80">
        موضوع را انتخاب و توضیح دهید تا گزارش برای رستوران ثبت شود. این گزارش به‌تنهایی سفارش را تحویل‌شده اعلام نمی‌کند.
      </p>
      <form action={submitOrderReportAction} className="mt-3 space-y-3">
        <input type="hidden" name="token" value={token} />
        <select name="type" required defaultValue="not_received" className="min-h-11 w-full rounded-xl border border-amber-200 bg-white px-3 text-sm">
          {choices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <textarea name="message" required minLength={3} maxLength={1000} rows={3} placeholder="توضیحات تکمیلی (مثلاً کدام آیتم مشکل دارد؟)" className="w-full rounded-xl border border-amber-200 bg-white p-3 text-sm" />
        <button type="submit" className="min-h-11 w-full rounded-full bg-amber-700 px-4 text-sm font-bold text-white">
          ثبت گزارش برای رستوران
        </button>
      </form>
    </section>
  );
}
