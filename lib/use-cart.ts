import { useMemo, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { findItem } from "@/data/menu";
import { cartStore, drawerStore } from "./cart-store";

export function useCart() {
  const lines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );

  const summary = useMemo(() => {
    const items = lines.flatMap((l) => {
      const item = findItem(l.id);
      return item && item.available !== false ? [{ ...item, qty: l.qty }] : [];
    });
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
    const delivery =
      subtotal === 0 || subtotal >= siteConfig.freeDeliveryOver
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
  }, [lines]);

  return {
    ...summary,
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
