// برچسب‌های وضعیت و نوع سفارش (بدون وابستگی به دیتابیس، قابل استفاده در همه‌جا)

export const ORDER_STATUS_LABELS: Record<string, string> = {
  new: "ثبت شد",
  preparing: "در حال آماده‌سازی",
  on_the_way: "پیک در مسیر است",
  done: "تحویل داده شد",
  cancelled: "لغو شد",
};

// سفارش‌هایی که هنوز تمام نشده‌اند (صفحهٔ پیگیری مشتری فقط برای این‌ها خودکار تازه می‌شود)
export const ACTIVE_STATUSES = ["new", "preparing", "on_the_way"] as const;

// توضیح وضعیت برای خود مشتری (زیر مرحلهٔ فعلی در صفحهٔ پیگیری)
export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  new: "در انتظار تأیید رستوران",
  preparing: "غذای شما در حال آماده شدن است",
  on_the_way: "پیک سفارش شما را آورده و در مسیر است",
  done: "نوش جان!",
  cancelled: "این سفارش لغو شد",
};

export const ORDER_TYPE_LABELS: Record<string, string> = {
  delivery: "ارسال با پیک",
  pickup: "تحویل حضوری",
};

export const PAYMENT_LABELS: Record<string, string> = {
  cod: "پرداخت در محل",
};

// ---------- پنل ادمین ----------

export const ORDER_STATUSES = ["new", "preparing", "on_the_way", "done", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(v: string): v is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(v);
}

// برچسب‌ها برای رستوران (کوتاه‌تر و روشن‌تر از متن مشتری)
export const ADMIN_STATUS_LABELS: Record<string, string> = {
  new: "جدید",
  preparing: "در حال آماده‌سازی",
  on_the_way: "در مسیر",
  done: "تحویل شد",
  cancelled: "لغو شد",
};

export const STATUS_COLORS: Record<string, string> = {
  new: "bg-brand-soft text-brand",
  preparing: "bg-amber-100 text-amber-800",
  on_the_way: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-surface text-muted",
};

// برچسب دکمهٔ مشتری برای «تحویل نگرفتم» (فقط بعد از پایان پنجره فعال می‌شود)
export const NOT_RECEIVED_LABEL = "تحویل نگرفتم";
export const CONFIRM_RECEIVED_LABEL = "تحویل گرفتم";

// قدم بعدیِ سفارش و متن دکمه‌اش. تحویل حضوری مرحلهٔ «در مسیر» ندارد.
export function nextStep(
  status: string,
  type: string,
): { status: OrderStatus; label: string } | null {
  if (status === "new") return { status: "preparing", label: "تأیید و شروع آماده‌سازی" };
  if (status === "preparing") {
    return type === "pickup"
      ? { status: "done", label: "تحویل به مشتری شد" }
      : { status: "on_the_way", label: "تحویل به پیک شد" };
  }
  if (status === "on_the_way") return { status: "done", label: "به مشتری رسید" };
  return null;
}
