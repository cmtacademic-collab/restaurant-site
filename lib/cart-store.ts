// فروشگاه ساده سبد خرید (در مرورگر ذخیره می‌شود). فقط در کامپوننت‌های کلاینت استفاده شود.
// فقط شناسه و تعداد ذخیره می‌شود؛ قیمت‌ها همیشه از منوی دیتابیس خوانده می‌شوند.

export type CartLine = { id: string; qty: number };

const STORAGE_KEY = "restaurant-cart-v1";
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        lines = parsed.filter(
          (l): l is CartLine =>
            l && typeof l.id === "string" && Number.isInteger(l.qty) && l.qty > 0,
        );
      }
    }
  } catch {
    // اگر ذخیره‌سازی در دسترس نبود، سبد فقط در حافظه می‌ماند
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      loaded = false;
      lines = EMPTY;
      load();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export const cartStore = {
  subscribe,
  getSnapshot(): CartLine[] {
    load();
    return lines;
  },
  getServerSnapshot(): CartLine[] {
    return EMPTY;
  },
  add(id: string) {
    load();
    const exists = lines.some((l) => l.id === id);
    commit(
      exists
        ? lines.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...lines, { id, qty: 1 }],
    );
  },
  setQty(id: string, qty: number) {
    load();
    if (qty <= 0) {
      commit(lines.filter((l) => l.id !== id));
    } else {
      commit(lines.map((l) => (l.id === id ? { ...l, qty } : l)));
    }
  },
  remove(id: string) {
    load();
    commit(lines.filter((l) => l.id !== id));
  },
  clear() {
    commit(EMPTY);
  },
};

// ---------- باز و بسته بودن کشوی سبد ----------

let drawerOpen = false;
const drawerListeners = new Set<() => void>();

export const drawerStore = {
  subscribe(cb: () => void) {
    drawerListeners.add(cb);
    return () => {
      drawerListeners.delete(cb);
    };
  },
  getSnapshot() {
    return drawerOpen;
  },
  getServerSnapshot() {
    return false;
  },
  set(open: boolean) {
    drawerOpen = open;
    drawerListeners.forEach((l) => l());
  },
};
