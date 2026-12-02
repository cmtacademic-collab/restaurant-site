"use client";

// منو را از سرور می‌گیرد و در اختیار کامپوننت‌های کلاینت (سبد، تسویه حساب) می‌گذارد.
// به‌جای فایل ثابت data/menu.ts، منوی زندهٔ دیتابیس (با قیمت‌ها و موجودی‌های فعلی) استفاده می‌شود.

import { createContext, use, useContext, useMemo, type ReactNode } from "react";
import type { MenuCategory, MenuItem } from "./menu-types";

type MenuContextValue = {
  categories: MenuCategory[];
  findItem: (id: string) => MenuItem | undefined;
};

const MenuContext = createContext<MenuContextValue | null>(null);

// menuPromise را سرور می‌دهد و اینجا با use() باز می‌شود؛ تا layout منتظر منو نماند و بالای صفحه بلاک نشود.
export function MenuProvider({
  menuPromise,
  children,
}: {
  menuPromise: Promise<MenuCategory[]>;
  children: ReactNode;
}) {
  const categories = use(menuPromise);
  const value = useMemo<MenuContextValue>(() => {
    const map = new Map(categories.flatMap((c) => c.items).map((i) => [i.id, i]));
    return { categories, findItem: (id) => map.get(id) };
  }, [categories]);
  return <MenuContext value={value}>{children}</MenuContext>;
}

export function useMenu(): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside MenuProvider");
  return ctx;
}
