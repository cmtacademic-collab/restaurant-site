"use client";

import { formatNumber } from "@/lib/format";

type Props = {
  qty: number;
  onChange: (qty: number) => void;
  label?: string;
};

export default function QtyStepper({ qty, onChange, label = "" }: Props) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-border bg-white"
      role="group"
      aria-label={`تعداد ${label}`}
    >
      <button
        type="button"
        onClick={() => onChange(qty - 1)}
        className="grid h-10 w-10 place-items-center rounded-full text-lg text-brand transition hover:bg-brand-soft"
        aria-label={`کم کردن ${label}`}
      >
        −
      </button>
      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
        {formatNumber(qty)}
      </span>
      <button
        type="button"
        onClick={() => onChange(qty + 1)}
        className="grid h-10 w-10 place-items-center rounded-full text-lg text-brand transition hover:bg-brand-soft"
        aria-label={`اضافه کردن ${label}`}
      >
        +
      </button>
    </div>
  );
}
