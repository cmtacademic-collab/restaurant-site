"use client";

// تنظیمات فروشگاه را از سرور می‌گیرد و وضعیت «باز / بسته» را در مرورگر (به وقت تهران) حساب می‌کند.
// تا وقتی صفحه در مرورگر بالا نیامده، state برابر null است (تا ساعت سرور و مرورگر ناهمخوان نشوند).

import {
  createContext,
  use,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { computeStoreState, type StoreSettings, type StoreState } from "./store-hours";

const SettingsContext = createContext<StoreSettings | null>(null);

export function StoreProvider({
  settingsPromise,
  children,
}: {
  settingsPromise: Promise<StoreSettings>;
  children: ReactNode;
}) {
  const settings = use(settingsPromise);
  return <SettingsContext value={settings}>{children}</SettingsContext>;
}

export function useStoreSettings(): StoreSettings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useStoreSettings must be used inside StoreProvider");
  return ctx;
}

// هر دقیقه یک بار عدد «دقیقهٔ فعلی» عوض می‌شود تا وضعیت باز/بسته تازه شود
function subscribe(cb: () => void) {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
}
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

export function useStoreState(): StoreState | null {
  const settings = useStoreSettings();
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  return useMemo(
    () => (minute === null ? null : computeStoreState(settings, new Date(minute * 60_000))),
    [settings, minute],
  );
}
