import { Suspense } from "react";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import BottomTabBar from "@/components/BottomTabBar";
import { MenuProvider } from "@/lib/menu-context";
import { getMenu } from "@/lib/menu-db";
import { StoreProvider } from "@/lib/store-context";
import { getSettings } from "@/lib/store-settings";

// بخش مشتری: هدر، منو، سبد خرید و فوتر.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  // منو (از دیتابیس، کش‌شده؛ با هر تغییر در پنل ادمین تازه می‌شود) به‌صورت promise به provider داده می‌شود.
  // خواندن منو داخل Suspense است تا بخشی از صفحه که به منو وابسته است، بقیهٔ صفحه را بلاک نکند.
  return (
    <Suspense fallback={<div className="h-16 border-b border-border" aria-busy />}>
      <MenuProvider menuPromise={getMenu()}>
        <StoreProvider settingsPromise={getSettings()}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <Suspense fallback={null}>
            <BottomTabBar />
          </Suspense>
        </StoreProvider>
      </MenuProvider>
    </Suspense>
  );
}
