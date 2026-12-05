import Link from "next/link";
import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import NewOrderAlert from "@/components/admin/NewOrderAlert";
import SubmitButton from "@/components/admin/SubmitButton";
import { requireAdmin } from "@/lib/admin-auth";
import { logoutAction } from "../actions";
import { siteConfig } from "@/config/site";
import { computeStoreState } from "@/lib/store-hours";
import { getSettingsFresh } from "@/lib/store-settings";

// همهٔ صفحه‌های پنل: اگر وارد نشده باشی به صفحهٔ ورود می‌روی.
// (خواندن کوکی باید داخل Suspense باشد؛ تا بقیهٔ صفحه سریع بالا بیاید.)
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="h-dvh animate-pulse bg-surface" aria-busy />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const store = computeStoreState(await getSettingsFresh());
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-white px-4 pb-3 pt-3">
        <div className="mb-3 flex items-center justify-between">
          <Link href="/admin" className="text-base font-extrabold">
            پنل {siteConfig.name}
          </Link>
          <div className="flex items-center gap-2">
            <NewOrderAlert />
            <Link href="/" prefetch={false} target="_blank" className="text-xs font-semibold text-muted hover:text-brand">
              مشاهدهٔ سایت
            </Link>
            <form action={logoutAction}>
              <SubmitButton className="!min-h-9 border border-border bg-white text-xs text-muted">
                خروج
              </SubmitButton>
            </form>
          </div>
        </div>
        <AdminNav />
        {!store.open && (
          <Link
            href="/admin/settings"
            className="mt-3 block rounded-xl bg-brand-soft px-3 py-2 text-center text-xs font-bold text-brand"
          >
            🔒 سایت الان سفارش نمی‌گیرد ({store.reason === "manual" ? "بسته با کلید دستی" : "خارج از ساعت کاری"}) — تنظیمات
          </Link>
        )}
      </header>
      <div className="px-4 py-4 pb-28">{children}</div>
    </>
  );
}
