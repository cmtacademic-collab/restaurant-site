import { useMemo, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { useMenu } from "./menu-context";
import { cartStore, drawerStore } from "./cart-store";
import { orderModeStore } from "./order-mode-store";

export function useOrderMode() {
  const mode = useSyncExternalStore(
    orderModeStore.subscribe,
    orderModeStore.getSnapshot,
    orderModeStore.getServerSnapshot,
  );
  return { mode, setMode: orderModeStore.set };
}

export function useCart() {
  const { findItem } = useMenu();
  const { mode } = useOrderMode();
  const lines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );

  // غذاهایی که در سبد مانده‌اند ولی ناموجود یا از منو حذف شده‌اند
  const unavailable = useMemo(
    () =>
      lines.flatMap((l) => {
        const item = findItem(l.id);
        return !item || item.available === false ? [{ id: l.id, name: item?.name }] : [];
      }),
    [lines, findItem],
  );

  const summary = useMemo(() => {
    const items = lines.flatMap((l) => {
      const item = findItem(l.id);
      return item && item.available !== false ? [{ ...item, qty: l.qty }] : [];
    });
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
    const delivery =
      mode === "pickup" || subtotal === 0 || subtotal >= siteConfig.freeDeliveryOver
        ? 0
        : siteConfig.deliveryFee;
    return {
      items,
      count,
      subtotal,
      delivery,
      total: subtotal + delivery,
      meetsMinOrder: subtotal >= siteConfig.minOrder,
      amountToFreeDelivery: Math.max(0, siteConfig.freeDeliveryOver - subtotal),
    };
  }, [lines, findItem, mode]);

  return {
    ...summary,
    mode,
    unavailable,
    add: cartStore.add,
    setQty: cartStore.setQty,
    remove: cartStore.remove,
    clear: cartStore.clear,
    getQty: (id: string) => lines.find((l) => l.id === id)?.qty ?? 0,
  };
}

export function useCartDrawer() {
  const open = useSyncExternalStore(
    drawerStore.subscribe,
    drawerStore.getSnapshot,
    drawerStore.getServerSnapshot,
  );
  return { open, setOpen: drawerStore.set };
}
