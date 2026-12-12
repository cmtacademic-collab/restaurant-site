"use client";

import { useActionState } from "react";
import { submitOrderReviewAction } from "@/app/(site)/order/[token]/actions";

type Review = { rating: number; message: string; createdAt: string } | null;
type State = { message: string } | null;

async function submitReview(_state: State, formData: FormData): Promise<State> {
  await submitOrderReviewAction(formData);
  return { message: "نظر شما ثبت شد." };
}

export default function OrderReview({ token, review }: { token: string; review: Review }) {
  const [state, action, pending] = useActionState(submitReview, null);
  return (
    <section className="mt-5 rounded-2xl border border-border bg-white p-4 text-right">
      <h2 className="font-extrabold">امتیاز و نظر شما</h2>
      {review && <p className="mt-2 text-sm text-muted">امتیاز ثبت‌شده: {"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}{review.message ? ` · ${review.message}` : ""}</p>}
      <form action={action} className="mt-3 space-y-3">
        <input type="hidden" name="token" value={token} />
        <label className="block text-sm font-semibold">امتیاز شما
          <select name="rating" defaultValue={String(review?.rating ?? 5)} className="mt-1 min-h-11 w-full rounded-xl border border-border bg-white px-3">
            {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} از ۵</option>)}
          </select>
        </label>
        <textarea name="message" rows={3} maxLength={1000} defaultValue={review?.message ?? ""} placeholder="نظر یا پیشنهادتان درباره سفارش (اختیاری)" className="w-full rounded-xl border border-border p-3 text-sm" />
        <button disabled={pending} className="min-h-11 w-full rounded-full bg-brand px-4 text-sm font-bold text-on-brand disabled:opacity-60">
          {pending ? "در حال ثبت…" : review ? "ویرایش امتیاز و نظر" : "ثبت امتیاز و نظر"}
        </button>
        {state?.message && <p role="status" className="text-sm text-emerald-700">{state.message}</p>}
      </form>
    </section>
  );
}
