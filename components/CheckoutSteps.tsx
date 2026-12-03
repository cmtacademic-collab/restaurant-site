// نوار مرحله‌ها بالای صفحه‌های سبد، ثبت سفارش و پیگیری: ۱ سبد، ۲ ثبت سفارش، ۳ تأیید
const STEPS = ["سبد خرید", "ثبت سفارش", "تأیید"];

export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="flex items-center" aria-label="مرحله‌های سفارش">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const on = n === current;
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                aria-current={on ? "step" : undefined}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  done || on
                    ? "bg-brand text-on-brand"
                    : "bg-surface text-muted"
                }`}
              >
                {done ? "✓" : n.toLocaleString("fa-IR")}
              </span>
              <span
                className={`text-xs font-bold ${on ? "text-foreground" : "text-muted"}`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className={`mx-2 h-0.5 flex-1 rounded ${done ? "bg-brand" : "bg-border"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
