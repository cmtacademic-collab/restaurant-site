"use client";

import { useEffect, useState } from "react";
import { formatNumber } from "@/lib/format";
import SubmitButton from "@/components/admin/SubmitButton";
import { CONFIRM_RECEIVED_LABEL, NOT_RECEIVED_LABEL } from "@/lib/order-meta";
import { confirmReceivedAction, notReceivedAction } from "@/app/(site)/order/[token]/actions";

// شمارندهٔ معکوس پنجرهٔ تأیید تحویل + دکمه‌های «تحویل گرفتم / تحویل نگرفتم».
// سرور فقط پس از پایان واقعی پنجره «تحویل نگرفتم» را می‌پذیرد (دکمه هم فقط بعد از صفر فعال می‌شود).
export default function DeliveryConfirm({
  token,
  orderId,
  startedAt,
  minutes,
  extendCount,
  notReceived,
  confirmed,
  orderDone,
}: {
  token: string;
  orderId: number;
  startedAt: string;
  minutes: number;
  extendCount: number;
  notReceived: boolean;
  confirmed: boolean;
  orderDone: boolean;
}) {
  const deadline = computeDeadline(startedAt, minutes);
  const [remaining, setRemaining] = useState(() => secondsLeft(deadline));

  useEffect(() => {
    const id = setInterval(() => setRemaining(secondsLeft(computeDeadline(startedAt, minutes))), 1000);
    return () => clearInterval(id);
  }, [startedAt, minutes]);

  if (confirmed || (orderDone && !notReceived)) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
        <p className="text-sm font-extrabold text-emerald-800">✅ تحویل تأیید شد. نوش جان!</p>
      </div>
    );
  }

  const expired = remaining <= 0;

  return (
    <div
      className={`rounded-2xl border p-4 text-center ${
        notReceived ? "border-red-300 bg-red-50" : "border-border bg-white"
      }`}
    >
      <p className="text-xs text-muted">
        {notReceived ? "اعلام شما برای رستوران ثبت شد" : "زمان باقی‌مانده تا رسیدن پیک"}
      </p>

      {!notReceived && (
        <div
          className={`mt-2 font-extrabold tabular-nums ${expired ? "text-red-600" : "text-foreground"}`}
          style={{ fontSize: "2.25rem", lineHeight: 1.2 }}
          dir="ltr"
          aria-live="off"
        >
          {formatTimer(Math.max(0, remaining))}
        </div>
      )}

      {notReceived && (
        <p className="mt-2 text-sm font-bold leading-7 text-red-700">
          رستوران مطلع شد. به‌زودی با شما تماس می‌گیریم؛ اگر مشکل حل شد، زمان جدید در همین صفحه
          نشان داده می‌شود.
        </p>
      )}

      {expired && !notReceived && (
        <p className="mt-2 text-xs leading-6 text-muted">
          زمان تمام شد؟ اگر سفارش به دستتان نرسیده، اعلام کنید تا رستوران بررسی کند.
        </p>
      )}

      {!notReceived && !expired && (
        <p className="mt-2 text-xs leading-6 text-muted">
          وقتی سفارش به دستتان رسید، دکمهٔ زیر را بزنید.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <form action={confirmReceivedAction}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton
            className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
            confirm={
              expired || notReceived ? undefined : "هنوز زمان باقی مانده. سفارش را دریافت کردید؟"
            }
          >
            ✅ {CONFIRM_RECEIVED_LABEL}
          </SubmitButton>
        </form>

        {expired && !notReceived && (
          <form action={notReceivedAction}>
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="id" value={orderId} />
            <SubmitButton
              className="w-full border border-red-300 bg-white text-red-700 hover:bg-red-50"
              confirm="مطمئنید سفارش تحویل نشده است؟ این اعلام برای رستوران ارسال می‌شود."
            >
              ⚠️ {NOT_RECEIVED_LABEL}
            </SubmitButton>
          </form>
        )}
      </div>

      {extendCount > 0 && (
        <p className="mt-3 text-xs text-muted">
          زمان {formatNumber(extendCount)} بار تمدید شده است.
        </p>
      )}
    </div>
  );
}

function computeDeadline(startedAt: string, minutes: number): number {
  return new Date(startedAt).getTime() + minutes * 60_000;
}

function secondsLeft(deadline: number): number {
  return Math.round((deadline - Date.now()) / 1000);
}

function formatTimer(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
