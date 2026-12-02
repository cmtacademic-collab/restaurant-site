import type { Metadata, Viewport } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "@fontsource/noto-nastaliq-urdu/arabic-700.css";
import "./globals.css";
import { siteConfig } from "@/config/site";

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
// هدر و فوتر سایت در app/(site)/layout.tsx و پنل ادمین در app/admin/layout.tsx است.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">
        <div className="app-shell mx-auto flex min-h-dvh w-full flex-col bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}
