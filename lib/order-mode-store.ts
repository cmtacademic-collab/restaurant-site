// نحوهٔ دریافت سفارش (ارسال با پیک / تحویل حضوری). در مرورگر ذخیره می‌شود و بین صفحه اصلی، سبد و ثبت سفارش مشترک است.
// فقط در کامپوننت‌های کلاینت استفاده شود. سرور هنگام ثبت سفارش خودش دوباره قیمت را حساب می‌کند.

export type OrderMode = "delivery" | "pickup";

const STORAGE_KEY = "restaurant-order-mode-v1";

let mode: OrderMode = "delivery";
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "delivery" || raw === "pickup") mode = raw;
  } catch {
    // اگر ذخیره‌سازی در دسترس نبود، فقط در حافظه می‌ماند
  }
}

export const orderModeStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        loaded = false;
        load();
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): OrderMode {
    load();
    return mode;
  },
  getServerSnapshot(): OrderMode {
    return "delivery";
  },
  set(next: OrderMode) {
    load();
    mode = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    listeners.forEach((l) => l());
  },
};
