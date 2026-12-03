import { CUSTOMER_STATUS_LABELS } from "@/lib/order-meta";

// مراحل سفارش برای مشتری. حضوری مرحلهٔ «پیک در راه» ندارد.
const DELIVERY_STEPS = [
  { key: "new", label: "ثبت شد" },
  { key: "preparing", label: "در حال آماده‌سازی" },
  { key: "on_the_way", label: "پیک در راه است" },
  { key: "done", label: "تحویل داده شد" },
];
const PICKUP_STEPS = [
  { key: "new", label: "ثبت شد" },
  { key: "preparing", label: "در حال آماده‌سازی" },
  { key: "done", label: "تحویل داده شد" },
];

export default function OrderTimeline({
  status,
  type,
  times = {},
}: {
  status: string;
  type: string;
  times?: Record<string, string>;
}) {
  const steps = type === "pickup" ? PICKUP_STEPS : DELIVERY_STEPS;
  const current = steps.findIndex((s) => s.key === status);

  return (
    <ol className="text-start" aria-label="مراحل سفارش">
      {steps.map((s, i) => {
        const reached = i <= current;
        const isCurrent = i === current;
        const last = i === steps.length - 1;
        return (
          <li key={s.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  reached ? "bg-brand text-on-brand" : "bg-surface text-muted"
                } ${isCurrent && status !== "done" ? "ring-4 ring-brand-soft" : ""}`}
              >
                {reached ? "✓" : (i + 1).toLocaleString("fa-IR")}
              </span>
              {!last && (
                <span
                  aria-hidden
                  className={`my-1 w-0.5 flex-1 rounded ${i < current ? "bg-brand" : "bg-border"}`}
                  style={{ minHeight: 18 }}
                />
              )}
            </div>
            <div className={`pb-4 ${last ? "pb-0" : ""}`}>
              <p
                className={`text-sm leading-7 ${
                  isCurrent ? "font-extrabold" : reached ? "font-semibold" : "text-muted"
                }`}
              >
                {s.label}
                {reached && times[s.key] && (
                  <span className="ms-2 text-xs font-normal text-muted">{times[s.key]}</span>
                )}
              </p>
              {isCurrent && (
                <p className="text-xs leading-6 text-muted">
                  {CUSTOMER_STATUS_LABELS[s.key]}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
