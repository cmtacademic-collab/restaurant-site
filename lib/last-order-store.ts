// فهرست سفارش‌هایی که در همین مرورگر ثبت یا پیگیری شده‌اند.
// فقط توکن‌های اختصاصی سفارش در localStorage ذخیره می‌شوند.

const STORAGE_KEY = "restaurant-orders-v1";
const LEGACY_KEY = "restaurant-last-order-v1";
const EMPTY_ORDERS: string[] = [];
let orders: string[] = EMPTY_ORDERS;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const saved = Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string" && /^[a-f0-9]{32}$/.test(value))
      : [];
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy && /^[a-f0-9]{32}$/.test(legacy)) saved.unshift(legacy);
    orders = Array.from(new Set(saved)).slice(0, 30);
  } catch {
    orders = EMPTY_ORDERS;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export const lastOrderStore = {
  subscribe(callback: () => void) {
    listeners.add(callback);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === LEGACY_KEY) {
        loaded = false;
        load();
        notify();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): string | null {
    load();
    return orders[0] ?? null;
  },
  getOrdersSnapshot(): string[] {
    load();
    return orders;
  },
  getServerSnapshot(): string | null {
    return null;
  },
  getOrdersServerSnapshot(): string[] {
    return EMPTY_ORDERS;
  },
  set(next: string) {
    if (!/^[a-f0-9]{32}$/.test(next)) return;
    load();
    orders = [next, ...orders.filter((token) => token !== next)].slice(0, 30);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      window.localStorage.setItem(LEGACY_KEY, next);
    } catch {}
    notify();
  },
};
