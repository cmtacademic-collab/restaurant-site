// برچسب‌های وضعیت و نوع سفارش (بدون وابستگی به دیتابیس، قابل استفاده در همه‌جا)

export const ORDER_STATUS_LABELS: Record<string, string> = {
  new: "ثبت شد",
  preparing: "در حال آماده‌سازی",
  on_the_way: "پیک در مسیر است",
  done: "تحویل داده شد",
  cancelled: "لغو شد",
};

export const ORDER_TYPE_LABELS: Record<string, string> = {
  delivery: "ارسال با پیک",
  pickup: "تحویل حضوری",
};

export const PAYMENT_LABELS: Record<string, string> = {
  cod: "پرداخت در محل",
};
