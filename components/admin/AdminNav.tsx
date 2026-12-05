"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "سفارش‌ها", match: (p: string) => p === "/admin" || p.startsWith("/admin/orders") },
  { href: "/admin/menu", label: "منو", match: (p: string) => p.startsWith("/admin/menu") },
  { href: "/admin/settings", label: "تنظیمات", match: (p: string) => p.startsWith("/admin/settings") },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2" aria-label="بخش‌های پنل">
      {TABS.map((t) => {
        const active = t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`flex min-h-11 flex-1 items-center justify-center rounded-full text-sm font-bold transition ${
              active ? "bg-brand text-on-brand" : "bg-surface text-foreground hover:bg-brand-soft"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
