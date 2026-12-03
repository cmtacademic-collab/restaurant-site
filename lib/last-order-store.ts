// آخرین سفارشی که مشتری در این مرورگر ثبت کرده یا دیده (برای تب «سفارش من»).
// فقط توکن ذخیره می‌شود. فقط در کامپوننت‌های کلاینت استفاده شود.

const STORAGE_KEY = "restaurant-last-order-v1";

let token: string | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && /^[a-f0-9]{32}$/.test(raw)) token = raw;
  } catch {
    // اگر ذخیره‌سازی در دسترس نبود، فقط در حافظه می‌ماند
  }
}

export const lastOrderStore = {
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
  getSnapshot(): string | null {
    load();
    return token;
  },
  getServerSnapshot(): string | null {
    return null;
  },
  set(next: string) {
    load();
    if (token === next) return;
    token = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    listeners.forEach((l) => l());
  },
};
