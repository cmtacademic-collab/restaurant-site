
"use client";

import { useEffect, useState } from "react";
import {
  extendConfirmAction,
  startConfirmAction,
} from "@/app/admin/(panel)/orders/confirm-actions";
import SubmitButton from "./SubmitButton";
import { formatNumber } from "@/lib/format";

const CHOICES = [15, 30, 45, 60, 75];

function label(min: number): string {
  return `${formatNumber(min)} دقیقه`;
}

export default function DeliveryConfirmAdmin({
  id,
  startedAt,
  minutes,
  extendCount,
  notReceived,
  confirmed,
}: {
  id: number;
  startedAt: string | null;
  minutes: number | null;
  extendCount: number;
  notReceived: boolean;
  confirmed: boolean;
  orderDone: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());

    update();
    const timer = setInterval(update, 1000);

    return () => clearInterval(timer);
  }, []);

  const deadline =
    startedAt !== null && minutes !== null
      ? new Date(startedAt).getTime() + minutes * 60_000
      : null;

  const expired =
    deadline !== null && now !== null && deadline <= now;

  if (confirmed) {
    return (
      <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
        ✅ مشتری تحویل را تأیید کرد.
      </p>
    );
  }

  if (minutes === null || startedAt === null) {
    return (
      <div>
        <p className="mb-2 text-xs leading-6 text-muted">
          بعد از دادن سفارش به پیک، یک زمان برای شمارندهٔ مشتری انتخاب کن. مشتری شمارنده را می‌بیند و
          باید «تحویل گرفتم» بزند.
        </p>

        <div className="grid grid-cols-3 gap-2">
          {CHOICES.map((m) => (
            <form key={m} action={startConfirmAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="minutes" value={m} />
              <SubmitButton className="w-full border border-border bg-white text-foreground hover:border-brand hover:text-brand">
                {label(m)}
              </SubmitButton>
            </form>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className={`rounded-xl px-3 py-2 text-center text-sm font-bold ${
          notReceived
            ? "bg-red-50 text-red-700"
            : expired
              ? "bg-amber-50 text-amber-800"
              : "bg-sky-50 text-sky-800"
        }`}
      >
        {notReceived
          ? "⚠️ مشتری «تحویل نگرفتم» زده است! تماس بگیر و بررسی کن."
          : expired
            ? "زمان تمام شد و مشتری هنوز چیزی نزده است."
            : "شمارندهٔ مشتری در حال شمردن است."}
      </div>

      <p className="mt-2 text-center text-xs text-muted">
        زمان داده‌شده: {label(minutes)}
        {extendCount > 0 &&
          ` · ${formatNumber(extendCount)} بار تمدید شده`}
      </p>

      <div className="mt-3">
        <p className="mb-2 text-xs leading-6 text-muted">
          اگر مشکل حل شد یا خواستی زمان بدهی، زمان جدید انتخاب کن (شمارنده از حالا دوباره شروع
          می‌شود):
        </p>

        <div className="grid grid-cols-3 gap-2">
          {CHOICES.map((m) => (
            <form key={m} action={extendConfirmAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="minutes" value={m} />
              <SubmitButton className="w-full border border-border bg-white text-foreground hover:border-brand hover:text-brand">
                {label(m)}
              </SubmitButton>
            </form>
          ))}
        </div>
      </div>
    </div>
  );
}
