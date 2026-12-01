import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MobileCartBar from "@/components/MobileCartBar";

export const metadata: Metadata = {
  title: {
    default: `رستوران ${siteConfig.name} | سفارش آنلاین غذا`,
    template: `%s | رستوران ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// سایت همیشه به‌شکل اپ موبایل نمایش داده می‌شود:
// روی هر دستگاهی یک ستون با حداکثر عرض app-shell در وسط صفحه قرار می‌گیرد.
// برای تغییر عرض، مقدار --app-width را در app/globals.css عوض کنید.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">
        <div className="app-shell mx-auto flex min-h-dvh w-full flex-col bg-white">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <CartDrawer />
        <Suspense fallback={null}>
          <MobileCartBar />
        </Suspense>
      </body>
    </html>
  );
}
